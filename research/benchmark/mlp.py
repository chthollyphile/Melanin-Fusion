"""D4-only two-layer supervised scorer. Leave each training document out of the two term-count features."""
from pool import *
from sklearn.neural_network import MLPClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import make_pipeline
def train():
    idf=read(base/'idf.json') if (base/'idf.json').exists() else make_idf()
    words,refs,_,gaps=labels('train')
    df,hits=Counter(),Counter()
    docs=[]
    for i,(terms,r,g) in enumerate(zip(words,refs,gaps)):
        p,keys,sc,_=candidates(terms,g,group(''.join(terms)),idf)
        df.update(keys)
        hits.update(k for k in keys if k in r)
        docs.append((keys,{k:p[k] for k in keys},{k:sc[k] for k in keys}))
        if i%2000==0:print(i,flush=True)
    x=[];y=[]
    for (keys,p,sc),w,r in zip(docs,words,refs):
        x.extend(features(p,keys,sc,w,df,hits,r));y.extend(k in r for k in keys)
    net=make_pipeline(StandardScaler(),MLPClassifier((48,16),activation='relu',learning_rate_init=.002,random_state=431,batch_size=1024,max_iter=12,early_stopping=False))
    net.fit(np.array(x,dtype='f'),np.array(y))
    print('rows,positives',len(y),sum(y),flush=True)
    (base/'mlp.pkl').write_bytes(pickle.dumps((net,df,hits)))
if __name__=='__main__':train()
