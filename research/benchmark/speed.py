"""Warm CPU latency. Do not count interpreter startup, reading the input set or browser drawing."""
from data import *
import time,psutil,pickle,subprocess
def worker(mode):
    docs=read(base/'d4.json')[::5]
    inputs=[x[0] for x in docs]
    assert len(inputs)==100
    if mode in ('nano','fusion'):
        d=node('bench.mjs',dict(kind=mode,texts=inputs))
        spec=read(root/'research/artifacts.json')
        files=spec['Malvi-Nano-6' if mode=='nano' else 'Melanin-Fusion-5']['files']
        d['bytes']=sum(v['bytes'] for k,v in files.items() if k in ('malvi6.mjs','foliaTheme.mjs','weights.mjs','weights.bin'))
        return d
    start=time.perf_counter()
    if mode in ('ridge','nearest','cosine'):
        from minilm import Mini
        m=Mini(5);size=m.size
        if mode=='ridge':
            head=pickle.loads((base/'palette.pkl').read_bytes())['minilm']
            size+=head.coef_.nbytes+head.intercept_.nbytes
            def call(i):return head.predict(m.encode([inputs[i]]))
        if mode=='nearest':
            index=np.load(base/'train.npy');size+=index.nbytes+len(index)*24
            def call(i):return int(np.argmax(index@m.encode([inputs[i]])[0]))
    if mode in ('tf','mlp','cosine'):
        from pool import group,candidates,features,decode
        idf=read(base/'idf.json')
        size=(size if mode=='cosine' else 0)+(base/'idf.json').stat().st_size
        if mode=='mlp':
            net,df,hits=pickle.loads((base/'mlp.pkl').read_bytes())
            size+=(base/'mlp.pkl').stat().st_size
        def call(i):
            t,ws,g,*_=docs[i]
            p,keys,sc,_=candidates(ws,g,group(t),idf)
            if mode=='cosine':
                q=m.encode([t])[0]
                sc=dict(zip(keys,m.encode(keys)@q))
            if mode=='mlp' and keys:sc=dict(zip(keys,net.predict_proba(features(p,keys,sc,ws,df,hits))[:,1]))
            return decode(sorted(keys,key=sc.get,reverse=True),p)
    call(0);cold=(time.perf_counter()-start)*1000
    for i in range(20):call(i)
    times=[]
    for i in range(len(inputs)):
        a=time.perf_counter();call(i);times.append((time.perf_counter()-a)*1000)
    v=sorted(times)
    return dict(cold=cold,p50=v[49],p95=v[94],bytes=size,rss=psutil.Process().memory_info().rss)
if __name__=='__main__':
    if len(sys.argv)>1:print(json.dumps(worker(sys.argv[1])))
    else:
        result={}
        for m in ('nano','fusion','tf','mlp','cosine','ridge','nearest'):
            x=json.loads(subprocess.check_output([sys.executable,'-B',__file__,m]))
            print(m,x,flush=True);result[m]=x
        d=read(base/'d4.json')[::5]
        save(out/'cpu.json',dict(node=subprocess.check_output(['node','-v']).decode().strip(),python=sys.version.split()[0],n=len(d),tokens=np.median([len(x[1]) for x in d]),methods=result))
