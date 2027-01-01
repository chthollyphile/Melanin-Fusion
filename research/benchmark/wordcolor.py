"""Evaluate the same reference terms, then combine rank and color where both tasks are defined."""
from data import *
from sklearn.feature_extraction.text import HashingVectorizer,TfidfTransformer
from sklearn.pipeline import make_pipeline
from sklearn.linear_model import Ridge
from collections import defaultdict
import pickle
sys.path.insert(0,str(system/'tools'))
from reference import perceptual
def errs(x,y):return np.linalg.norm(x-y,axis=2).mean(1)
def emb(part,terms):
    w={k:i for i,k in enumerate(read(base/(part+'-terms.json')))}
    return np.load(base/(part+'-terms.npy'))[[w[k] for k in terms]]
def run():
    tr=labels('train')[1];ts=labels('test')[1]
    words=[k for r in tr for k in r]
    test=[k for r in ts for k in r]
    def target(d):return perceptual([h for r in d for pair in r.values() for h in pair]).reshape(-1,2,3)
    y=target(tr);truth=target(ts)
    globalmean=y.mean(0)
    seen=defaultdict(list)
    for k,d in zip(words,y):seen[k].append(d)
    avg={k:np.mean(v,axis=0) for k,v in seen.items()}
    p={'mean':np.tile(globalmean,(len(test),1,1)),'lookup':np.stack([avg.get(k,globalmean) for k in test])}
    v=make_pipeline(HashingVectorizer(analyzer='char',ngram_range=(1,3),n_features=16384,alternate_sign=False,norm=None),TfidfTransformer(sublinear_tf=True))
    heads={}
    for key,x,u in [('char',v.fit_transform(words),v.transform(test)),('minilm',emb('train',words),emb('test',test))]:
        model=Ridge(alpha=1.,solver='lsqr',max_iter=80,tol=1e-4).fit(x,y.reshape(-1,6))
        p[key]=model.predict(u).reshape(-1,2,3)
        heads[key]=model
    (base/'color-heads.pkl').write_bytes(pickle.dumps((heads,v)))
    c=node('colors.mjs',dict(lists=[list(r) for r in ts],contextual=False))
    p['nano']=perceptual([h for r in c for pair in r for h in pair]).reshape(-1,2,3)
    checked=node('project.mjs',{'word':{k:x.tolist() for k,x in p.items()}})
    selections=read(base/'d4-selection.json')
    known=np.array([k in seen for k in test])
    data={'terms':len(test),'unseen':int((~known).sum()),'methods':{}}
    for k,row in checked.items():
        y0=perceptual(row['raw']).reshape(-1,2,3)
        if k=='nano':assert np.allclose(p[k],y0)
        e=errs(y0,truth)
        safe=errs(perceptual(row['safe']).reshape(-1,2,3),truth)
        a={'error':e.mean(),'known':e[known].mean(),'unseen':e[~known].mean(),'within10':(e<=10).mean(),'readable':row['pass']/(2*len(e)),'post':row['corrected']/(2*len(e)),'safeError':safe.mean()}
        for name in ['tf','yake','mlp','bert','nano']:
            selected=np.array([k in q for q,doc in zip(selections[name],ts,strict=True) for k in doc])
            a[name+'Joint']=2*((e<=10)&selected).sum()/(len(test)+sum(map(len,selections[name])))
        data['methods'][k]=a
        print(k,a['error'],a['unseen'],a['mlpJoint'],a['readable'],a['post'],flush=True)
    native=read(root/'research/results/malvi6/test.json')['models']['nano6']
    assert abs(data['methods']['nano']['error']-native['given_d4']['uniform'])<1e-5
    data['nativeNanoJoint']=native['full']['joint_f1']
    save(out/'word.json',data)
if __name__=='__main__':run()
