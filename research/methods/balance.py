from names import *
# Training-only propensity of each individual name under the frozen pair bank. Penalize its reuse across different pairs.
def propensities(model,b):
    x,a=features('train')
    lines=(V/'training.jsonl').read_bytes().splitlines()
    keys=list(map(json.loads,(R/'train.jsonl').read_bytes().splitlines()))
    prior=np.zeros(b.codes.max()+1)
    for i in range(0,len(lines),256):
        v=slice(i,i+256)
        texts=[json.loads(row)[0] for row in lines[v]]
        _,t,score,_,_=apply(model,x[v],a[v])
        ev=np.zeros((len(texts),len(b.chars)),'f')
        bi=np.zeros((len(texts),len(b.gram)),'f')
        for j,text in enumerate(texts):
            for ch in set(text):
                if ch in b.vocab:ev[j,b.vocab[ch]]=1
            for u in range(len(text)-1):
                k=b.gram.get(text[u:u+2])
                if k is not None:bi[j,k]=1
        c,h=evidence(b,keys[v],1/(1+np.exp(-score)))
        rank=.72*(t.astype('f')@b.q.T)+b.bias+1.3*(b.w@ev.T).T+3*(b.w2@bi.T).T+c-h
        # Smooth counts by including the three highest-ranked pairs with decreasing weight.
        for factor in [1,.45,.2]:
            ix=rank.argmax(1)
            prior+=factor*np.bincount(b.codes[ix].ravel(),minlength=len(prior))
            rank[np.arange(len(ix)),ix]=-np.inf
    return prior[b.codes]
def balance():
    
    state=dict(np.load(R/'chosen.npz'))
    texts,gold,perm=held('validation')
    b=Titles(texts,gold,perm)
    count=propensities(state,b)
    np.save(R/'counts.npy',count)
    x,a=features('validation')
    p,t,score,_,z=apply(state,x,a)
    c,h=evidence(b,list(map(json.loads,(R/'validation.jsonl').read_bytes().splitlines())),1/(1+np.exp(-score)))
    sem=t.astype('f')@b.q.T
    trials=[]
    for bias,literal,bi,word,span in [(1.25,1.3,3,1,-1),(1.,1.3,3,1,-1),(1.,1,3,1,-1),(1.,1.3,5,0,0),(1.2,1.3,4,.7,0),(1.1,1.3,3,.7,0)]:
        for pivot in [12,50]:
            for strength in [0,.25,.5,.8,1.25,1.75]:
                penalty=np.log1p(count/pivot).sum(1)
                v=(bias*b.bias-strength*penalty).astype('f')+literal*b.hits+bi*b.two+word*c+span*h+.72*sem
                s=b.score(v)
                trials.append(dict(weights=[bias,literal,bi,word,span,pivot,strength],**s,utility=utility(s)))
    keep=[s for s in trials if s['top']<=21 and s['unique']>=658 and s['gain']>=.09974 and s['f1']>=.344]
    save(Path('naming.json'),max(keep,key=lambda s:s['utility']))
    print('eligible',len(keep),flush=True)
    trials.sort(key=lambda q:-q['utility'])
    save(Path('balance-grid.json'),trials)
    for s in sorted(keep,key=lambda q:-q['utility'])[:4]+trials[:3]:print(s)
if __name__=='__main__':balance()
