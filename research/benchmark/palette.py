"""D4 baselines for song-level palettes. Theme references never enter the query text or the retrieval index."""
from data import *
from sklearn.feature_extraction.text import HashingVectorizer,TfidfTransformer
from sklearn.linear_model import Ridge
from sklearn.neural_network import MLPRegressor
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import make_pipeline
from contextlib import closing,chdir
import sqlite3,time,pickle
sys.path.insert(0,str(system/'tools'))
from reference import colors,held,load_pair
from measure import palette_score,paired_interval,name_score
def run():
    with chdir(carmi),closing(sqlite3.connect('file:data/clean.db?mode=ro',uri=True)) as db:
        train=[load_pair(db,r)[1] for r in split('train')]
    tst,targets,perms=held('test')
    assert tuple(texts('test'))==tuple(tst)
    assert len(perms)==2000
    y=colors(train).reshape(-1,24)
    t=colors(targets).astype(float)
    names={}
    palettes={'mean':np.tile(y.mean(0),(len(tst),1))}
    x=np.load(base/'train.npy');z=np.load(base/'test.npy')
    v=make_pipeline(HashingVectorizer(analyzer='char',ngram_range=(2,4),n_features=8192,alternate_sign=False,norm=None),TfidfTransformer(sublinear_tf=True))
    a=v.fit_transform(texts('train'));b=v.transform(tst)
    models={}
    for k,u,h in [('char',a,b),('minilm',x,z)]:
        predictor=Ridge(alpha=1.,solver='lsqr',tol=.0001,max_iter=60).fit(u,y)
        palettes[k]=predictor.predict(h)
        models[k]=predictor
    models['charFeat']=v
    for k,ids in [('random',np.random.default_rng(431).integers(len(y),size=len(tst))),('nearest',(z@x.T).argmax(1))]:
        palettes[k]=y[ids]
        names[k]=[train[i] for i in ids]
    transform=StandardScaler()
    net=make_pipeline(StandardScaler(),MLPRegressor(hidden_layer_sizes=(128,),batch_size=128,learning_rate_init=.001,max_iter=32,early_stopping=False,random_state=431))
    net.fit(x,transform.fit_transform(y))
    palettes['dense']=transform.inverse_transform(net.predict(z))
    models['dense']=(net,transform)
    (base/'palette.pkl').write_bytes(pickle.dumps(models))
    answers=node('project.mjs',dict(texts=tst,palettes={k:v.reshape(-1,8,3).tolist() for k,v in palettes.items()}))
    names['fusion']=answers['fusion']
    outdata={};by_song={}
    for k,r in answers.items():
        p=colors(r).astype(float)
        summary,detail=palette_score(p,t,perms)
        if k in names:summary['naming']=name_score(names[k],targets,perms)
        outdata[k]=summary
        by_song[k]=detail
        print(k,*(round(summary[u],5) for u in ['error','gain','near2']),flush=True)
    original=read(root/'research/results/fusion5/test-scores.json')['text']['F5']
    for k in ['error','gain','near2']:assert abs(outdata['fusion'][k]-original['palette'][k])<1e-6
    for k,row in outdata.items():
        row['fusionMinusModel']={a:paired_interval(by_song[k][a],by_song['fusion'][a]) for a in ['error','gain']}
    save(out/'palette.json',outdata)
if __name__=='__main__':run()
