import time
import torch
import torch.nn as nn
import torch.nn.functional as F
from corpus import *
from calibrate import fit,power
from refine import loss as paintloss
# Jointly optimize the post-attention block over the reranked shortlist. The large search over all spans stays frozen.
torch.set_num_threads(2)
torch.use_deterministic_algorithms(True)
def tensor(x):return torch.as_tensor(x,dtype=torch.float32)
class Fusion(nn.Module):
    def __init__(self,params):
        super().__init__()
        self.context=nn.Linear(80,24)
        self.rank=nn.Linear(24,1)
        self.span=nn.Linear(8,1,bias=False)
        self.tint=nn.Linear(24,6)
        self.pool=nn.Linear(24,1,bias=False)
        self.adapt=nn.Linear(32,24,bias=False)
        with torch.no_grad():
            for name,layer in [('0',self.context),('3',self.rank)]:
                for k in ['weight','bias']:
                    v=getattr(layer,k)
                    v.copy_(tensor(params['a.out.'+name+'.'+k]).view_as(v))
            for layer in [self.span,self.pool,self.adapt,self.tint]:
                layer.weight.zero_()
            self.tint.bias.zero_()
    def forward(self,x):
        s=x[:,:,182:]
        valid=s[:,:,9]
        geo=torch.stack([s[:,:,2],s[:,:,3],s[:,:,4],s[:,:,5],s[:,:,6],s[:,:,7],s[:,:,0],s[:,:,8]],2)
        # The final Nano 6 attention result and eight-neighbor semantic channels reach both tasks through this layer.
        z=F.silu(self.context(x[:,:,:80])+self.adapt(x[:,:,144:176]))
        native=torch.logit(s[:,:,0].clamp(.00001,.99999))
        logit=torch.where(s[:,:,8]>0,s[:,:,1]+self.rank(z).squeeze(2)+self.span(geo).squeeze(2),native)
        logits=self.pool(z).squeeze(2).clamp(-1.5,1.5)
        att=logit.sigmoid()*logits.exp()*valid
        att=att/att.sum(1,keepdim=True).clamp(min=1e-6)
        lab=x[:,:,176:182]
        u=torch.cat((x[:,:,80:176],z,x[:,:,64:80],lab/10,(lab/10).square(),geo),2)
        v=torch.bmm(att.unsqueeze(1),u).squeeze(1)
        return v,logit,self.tint(z)
def summaries(model,x):
    with torch.no_grad():return torch.cat([model(q)[0] for q in x.split(512)]).numpy().astype(float)
def settings(mode):
    return {'joint':(.014,.27,.24,1.,1.18,.60),'wide':(.029,.46,.31,1.,1.18,.60),'fixed':(.014,.27,.24,0.,1.18,.60),'noName':(.014,.27,.24,1.,1.18,.60),'soft':(.008,.16,.16,1.,1.04,.45),'project':(.014,.27,.24,1.,1.18,.60),'distinct':(.019,.31,.25,1.,1.52,.49),'strong':(.023,.45,.32,1.,1.32,.66),'align':(.016,.27,.24,1.,1.14,.8)}[mode]
def setup(mode,x,a,sup,v):
    ps,ts,frac,shared,repel,align=settings(mode)
    # Normalize only using the training split, then fuse whitening into the exported matrices.
    mu=v.mean(0);sd=v.std(0).clip(.005)
    z=(v-mu)/sd
    p=inputs(a,W['gate'],'tone')
    t=title_inputs(a,W['gate'],'adaptive')
    p=np.column_stack((p,z))
    scale=np.r_[np.ones(96),np.full(64,.3),np.full(12,.12),np.full(z.shape[1],ps)]
    y=sup['palette'].astype(float);ym=y.mean(0)
    mean=p.mean(0);xc=(p-mean)*scale
    inv=power(xc.T@xc/len(xc),-.5,.0006)
    ols,full=fit(xc,y-ym,.0006)
    start=np.linalg.solve(inv,ols*.45+full*.55)
    transform=scale[:,None]*inv
    c=sup['c']*(1-frac)+sup['d']*frac
    tx=np.column_stack([t,z])
    tm=tx.mean(0);tscale=np.r_[np.ones(t.shape[1]),np.full(z.shape[1],ts)]/tx.std(0).clip(.03)
    xt=(tx-tm)*tscale
    tw=np.linalg.solve(xt.T@xt+180*np.eye(xt.shape[1]),xt.T@(c-c.mean(0)))
    return dict(mu=mu,sd=sd,p=tensor(p[:,:172]),t=tensor(t),c=tensor(c),y=tensor(y),tm=tm,tscale=tscale,tw=tw,tb=c.mean(0),transform=transform,mean=mean,pw=start,pb=ym,
                word=tensor(sup['word']),base=tensor(a[:,608:632]))
def train(mode,seed,x,args,steps=240):
    ps,ts,frac,shared,repel,align=settings(mode)
    torch.manual_seed(seed)
    net=Fusion(read(R/'start.json'))
    anchor=[p.detach().clone() for p in net.parameters()]
    weights=[nn.Parameter(tensor(args[k]).clone()) for k in ['pw','pb','tw','tb']]
    pw,pb,tw,tb=weights
    pm,tr,tm,tsc,mu,sd=[tensor(args[k]) for k in ['mean','transform','tm','tscale','mu','sd']]
    opt=torch.optim.Adam([dict(params=net.parameters(),lr=.0012*shared),dict(params=[pw,pb],lr=.004),dict(params=[tw,tb],lr=.00022 if mode!='noName' else 0)])
    anneal=torch.optim.lr_scheduler.CosineAnnealingLR(opt,steps)
    log=[];neg=0
    for j in range(steps):
        ix=torch.randperm(len(x))[:256]
        token=x[ix]
        v,r,tint=net(token)
        z=((v-mu)/sd).clamp(-6,6)
        p=(torch.cat([args['p'][ix],z],1)-pm)@tr@pw+pb
        t=((torch.cat([args['t'][ix],z],1)-tm)*tsc)@tw+tb
        pl=paintloss(p,args['y'][ix],args['base'][ix],repel,align)
        goal=args['c'][ix]
        tl=F.smooth_l1_loss(t,goal)+.45*(1-F.cosine_similarity(t,goal).mean())
        word=args['word'][ix]
        valid=token[:,:,191]
        loss=F.binary_cross_entropy_with_logits(r,word[:,:,0],reduction='none')
        rl=(loss*valid).sum()/valid.sum()
        cl=(F.smooth_l1_loss((token[:,:,176:182]+tint)/8,word[:,:,1:]/8,reduction='none').mean(2)*word[:,:,0]).sum()/word[:,:,0].sum()
        hold=sum((w-w0).square().mean() for w,w0 in zip(net.parameters(),anchor))
        aux=1.1*rl+.4*cl+(.0 if mode=='noName' else 1.7)*tl
        opt.zero_grad(set_to_none=True)
        if mode=='project':
            params=list(net.parameters())
            def grad(y):
                return [g if g is not None else torch.zeros_like(w) for w,g in zip(params,torch.autograd.grad(y,params,retain_graph=True,allow_unused=True))]
            g=grad(pl);h=grad(aux)
            product=sum((u*v).sum() for u,v in zip(g,h))
            correction=product.clamp(max=0)/(sum(u.square().sum() for u in g)+1e-10)
            neg+=int(product<0)
        (pl+aux+1.8*hold).backward()
        if mode=='project':
            for w,u in zip(params,g):w.grad.sub_(correction*u)
        torch.nn.utils.clip_grad_norm_(net.parameters(),2.)
        opt.step();anneal.step()
        if j in [0,steps//2,steps-1]:
            log.append([float(q.detach()) for q in [pl,tl,rl,cl,hold]])
    def arr(v):return v.detach().numpy().astype(float)
    wp=args['transform']@arr(pw);bp=arr(pb)-args['mean']@wp
    wt=args['tscale'][:,None]*arr(tw);bt=arr(tb)-args['tm']@wt
    state={k:arr(u) for k,u in net.state_dict().items()}
    entry=dict(mode=mode,seed=seed,steps=steps,loss=log,conflicts=neg,contextUpdate=float(np.linalg.norm(state['context.weight']-arr(anchor[0]))))
    np.savez(R/(mode+str(seed)+'.npz'),**state,mu=args['mu'],sd=args['sd'],wp=wp,bp=bp,wt=wt,bt=bt)
    print(mode,seed,entry['contextUpdate'],log[-1],round(time.time()-begin,1),flush=True)
    return entry
if __name__=='__main__':
    begin=time.time()
    a0,a=features('train');x=tensor(a0);sup=dict(np.load(R/'supervision.npz'))
    v=summaries(Fusion(read(R/'start.json')),x)
    logs=[]
    for mode in sys.argv[1:] or ['joint','fixed','noName','wide','soft','project']:
        args=setup(mode,x,a,sup,v)
        for seed in [431,712,907]:
            logs.append(train(mode,seed,x,args))
            save(Path('training.json'),logs)
