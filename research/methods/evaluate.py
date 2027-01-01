import subprocess
from joint import *
from scipy.sparse import csr_matrix
# Exact validation of the deployed color projection and accelerated evaluation of 8,263 paired titles.
def merged(mode,seed=None):
    items=[dict(np.load(R/f'{mode}{s}.npz')) for s in ([seed] if seed else [431,712,907])]
    return {k:np.mean([d[k] for d in items],axis=0) for k in items[0]}
def apply(model,x,a):
    net=Fusion(read(R/'start.json'))
    net.load_state_dict({k:tensor(model[k]) for k in net.state_dict()})
    with torch.no_grad():
        z,score,tint=net(tensor(x))
    z=((z.numpy().astype(float)-model['mu'])/model['sd']).clip(-6,6)
    u=np.column_stack([inputs(a,W['gate'],'tone'),z])
    v=np.column_stack([title_inputs(a,W['gate'],'adaptive'),z])
    return u@model['wp']+model['bp'],v@model['wt']+model['bt'],score.numpy(),tint.numpy(),z
def clamp(a,out,mix):
    base=a[:,608:632].reshape(-1,8,3)
    d=out.reshape(-1,8,3)-base
    lim=np.array([3.6,7.7,7.6,10.2,4.6,5.4,7,12])
    cap=np.minimum(mix,lim[None,:]/np.maximum(1e-9,np.linalg.norm(d,axis=2)))
    return base+d*cap[:,:,None]*((a[:,632]-3)/21).clip(0,1)[:,None,None]
def project(v):
    b=subprocess.check_output(['node','project.mjs'],input=np.ascontiguousarray(v,dtype='<f8').tobytes())
    return perceptual(['#'+b[i:i+3].hex() for i in range(0,len(b),3)]).reshape(-1,500,8,3).astype(float)
class Titles:
    def __init__(self,texts,gold,perm):
        bank=read(BANK)
        ids=decode(bank['pairs'],'<u2').reshape(-1,8)
        self.q=(decode(bank['q'],'i1').reshape(-1,64)*decode(bank['scale'])[:,None]).astype('f')
        self.bias=decode(bank['b'])
        self.chars=chars=list(bank['alphabet'])
        self.vocab={c:i for i,c in enumerate(chars)}
        self.ids=ids
        targets=[set(t['light']['name']+t['dark']['name']) for t in gold]
        pairs=np.array([''.join(chars[j] for j in v) for v in ids])
        w=csr_matrix((np.ones(ids.size,'f'),(np.repeat(np.arange(len(ids)),8),ids.ravel())),shape=(len(ids),len(chars)))
        w.data[:]=1;self.w=w
        letters=np.array([[c in keys for c in chars] for keys in targets],dtype='f')
        self.ref=(w@letters.T*2/(w.sum(1).A+np.array(list(map(len,targets)))[None,:])).T
        hist=np.zeros((500,500))
        np.add.at(hist,(np.tile(np.arange(500),len(perm)),perm.ravel()),1/len(perm))
        self.prior=hist.T@self.ref
        self.codes=np.unique(np.column_stack([[s[:4] for s in pairs],[s[4:] for s in pairs]]),return_inverse=True)[1].reshape(-1,2)
        evidence=np.zeros((500,len(chars)),dtype='f')
        ids2=ids.reshape(len(ids),4,2)
        bi=np.unique(ids2[:,:,0].astype(int)*len(chars)+ids2[:,:,1],return_inverse=True)
        gram={chars[i//len(chars)]+chars[i%len(chars)]:j for j,i in enumerate(bi[0])}
        double=np.zeros((500,len(gram)),dtype='f')
        for i,text in enumerate(texts):
            for c in set(text):
                if c in self.vocab:evidence[i,self.vocab[c]]=1
            for j in range(len(text)-1):
                g=text[j:j+2]
                if g in gram:double[i,gram[g]]=1
        w2=csr_matrix((np.ones(ids.size//2,'f'),(np.repeat(np.arange(len(ids)),4),bi[1].ravel())),shape=(len(ids),len(gram)))
        w2.data[:]=1
        self.hits=(w@evidence.T).T.copy()
        self.two=(w2@double.T).T.copy()
        self.gram=gram
        self.w2=w2
        self.literal=self.hits*1.3+5*self.two
    def score(self,v):
        best=v.argmax(1)
        it=np.arange(len(best))
        f=self.ref[it,best].mean()
        freq=np.bincount(self.codes[best].ravel())
        return dict(f1=float(f),gain=float(f-self.prior[it,best].mean()),unique=int((freq>0).sum()),top=int(freq.max()),top10=int(np.sort(freq)[-10:].sum()))
def scan(part):
    x,a=features(part)
    texts,gold,perm=held(part)
    y=colors(gold).astype(float)
    bank=Titles(texts,gold,perm)
    p=predict(inputs(a,W['gate'],'tone'),W['paint'])
    t=predict(title_inputs(a,W['gate'],'adaptive'),W['title'])
    pool={'F4':(p,t)}
    for mode in ['fixed','noName','soft','joint','wide','project','distinct','strong','align']:
        for seed in [None,431,712,907] if part=='validation' else [None]:
            state=merged(mode,seed)
            pool[mode+(str(seed) if seed else '')]=apply(state,x,a)[:2]
    ps={};titles={}
    for key,(p,t) in pool.items():
        for m in ([1,1.04,1.08,1.10,1.12,1.16] if not key[-1].isdigit() and part=='validation' else [1.04]):
            ps[f'{key}_{m}']=clamp(a,p,m)
        v=t.astype('f')@bank.q.T
        titles[key]={str(s):bank.score(bank.literal+bank.bias+s*v) for s in [.62,.72,.85,1.]}
    z=project(list(ps.values()))
    scores={k:palette_score(b,y,perm)[0] for k,b in zip(ps,z)}
    for k in pool:
        s=scores[k+'_1.04'];v=titles[k]['0.72']
        print(k,*[round(s[d],5) for d in ['error','gain','near2','spread']],*[round(v[d],5) for d in ['f1','gain','unique','top']])
    save(Path(part+'-joint.json'),dict(palettes=scores,titles=titles))
if __name__=='__main__':scan(sys.argv[1])
