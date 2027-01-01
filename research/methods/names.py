from evaluate import *
from collections import Counter
# Validation-only tuning of paired names. Both titles always come from the same training pair.
def evidence(b,keys,prob):
    a=np.zeros((len(keys),len(b.chars)),'f')
    h=np.zeros((len(keys),len(b.gram)),'f')
    for i,words in enumerate(keys):
        for word,p in zip(words,prob[i]):
            if p<.25:continue
            for ch in word:
                if ch in b.vocab:
                    k=b.vocab[ch]
                    a[i,k]=max(a[i,k],p)
            if word in b.gram:
                k=b.gram[word]
                h[i,k]=max(h[i,k],p)
    return (b.w@a.T).T.copy(),(b.w2@h.T).T.copy()
def utility(s):
    return s['gain']+.55*s['f1']+.00005*s['unique']-.0003*s['top']-.00007*s['top10']
def screen():
    x,a=features('validation')
    texts,gold,perm=held('validation')
    b=Titles(texts,gold,perm)
    keys=list(map(json.loads,(R/'validation.jsonl').read_bytes().splitlines()))
    state=merged('align')
    p,t,s,_,z=apply(state,x,a)
    prob=1/(1+np.exp(-s))
    char,gram=evidence(b,keys,prob)
    sem=t.astype('f')@b.q.T
    trials=[]
    def run(config):
        bias,literal,bigram,word,span=config
        v=bias*b.bias+literal*b.hits+bigram*b.two+word*char+span*gram+.72*sem
        score=b.score(v)
        trials.append(dict(config=config,**score,utility=utility(score)))
    for bias in [.75,1,1.25,1.5]:
        for literal in [1.0,1.3,1.7,2.1]:
            for bi in [3,5,7,9]:
                run((bias,literal,bi,0,0))
    for c in sorted(trials,key=lambda s:-s['utility'])[:5]:
        for word in [-.6,0,.5,1]:
            for span in [-1,0,1,2,4]:run((*c['config'][:3],word,span))
    trials.sort(key=lambda s:-s['utility'])
    for s in trials[:5]:print(s)
    save(Path('title-grid.json'),trials)
if __name__=='__main__':screen()
