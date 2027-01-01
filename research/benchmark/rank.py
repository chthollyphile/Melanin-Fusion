"""Frozen comparison at a maximum of sixteen unique, non-overlapping term types."""
from pool import *
import yake,time
from scipy.sparse import csr_matrix
from scipy.special import expit

def lexical(ws,gaps,lang,pool):
    stop=stops(lang)
    runs=[];run=[]
    for i,w in enumerate(ws):
        if gaps[i]=='|' or w in stop or not w.isalpha():
            if run:runs.append(run);run=[]
        if w not in stop and w.isalpha():run.append(i)
    if run:runs.append(run)
    edges=Counter();rt=Counter();freq=Counter()
    maximal=set()
    valid={w:i for i,w in enumerate(dict.fromkeys(ws))}
    for r in runs:
        for i in r:rt[ws[i]]+=len(r);freq[ws[i]]+=1
        if len(r)<=4:maximal.add(''.join((' ' if ix and gaps[i]==' ' else '')+ws[i] for ix,i in enumerate(r)))
    for i,w in enumerate(ws):
        if w in stop:continue
        for j in range(i+1,min(len(ws),i+4)):
            if ws[j] not in stop and ws[j]!=w:
                edges[(valid[w],valid[ws[j]])]+=1;edges[(valid[ws[j]],valid[w])]+=1
    n=len(valid)
    if edges:
        x,y=zip(*edges)
        A=csr_matrix((list(edges.values()),(x,y)),shape=(n,n),dtype=float)
        s=np.asarray(A.sum(1)).ravel()
        v=np.ones(n)/n
        for _ in range(30):v=(.15+.85*v[s==0].sum())/n+.85*(A@(v/np.maximum(s,1)))
    else:v=np.ones(n)/max(n,1)
    tr={};ra={}
    for k,places in pool.items():
        i,j=places[0]
        pieces=ws[i:j]
        if k in stop or not any(c.isalpha() for c in k):continue
        tr[k]=sum(v[valid[w]] for w in pieces)/(j-i)**.6
        ra[k]=sum(rt[w]/max(1,freq[w]) for w in pieces)
    return tr,ra,maximal
def yake_native(doc,pool):
    text,terms,gaps,_,_,_,lang=doc
    code=lang or group(text)
    # A separate ICU token on each side of a space, with original hard boundaries restored.
    seq=''.join(('. ' if i and gaps[i]=='|' else ' ')+w for i,w in enumerate(terms)).strip()
    y=yake.KeywordExtractor(lan=code,n=4,top=64,stopwords=stops(code),dedupLim=1)
    scores=dict((k.casefold(),-v) for v,k in y.extract_keywords(seq))
    mapping={}
    for k,places in pool.items():
        i,j=places[0]
        aux=' '.join(terms[i:j]).casefold()
        if aux in scores:mapping[k]=scores[aux]
    return mapping
def boot(rows,other=None):
    a=np.asarray(rows,dtype=float)
    r=np.random.default_rng(431).integers(len(a),size=(2000,len(a)))
    def val(z):
        u=z[r].sum(1)
        return 2*u[:,2]/np.maximum(1,u[:,0]+u[:,1])
    return np.quantile(val(a) if other is None else val(a)-val(np.asarray(other,dtype=float)),[.025,.975]).tolist()
def score(rows):
    n,g,h,p5,p10,np1,ng,nh=np.array(rows).sum(0)
    return dict(documents=len(rows),predicted=n,reference=g,hits=h,precision=h/max(n,1),recall=h/max(g,1),f1=2*h/max(n+g,1),ci=boot(rows),p5=p5/(5*len(rows)),p10=p10/(10*len(rows)),phraseF1=2*nh/max(1,np1+ng),phrasePred=np1,phraseGold=ng,phraseHits=nh)
def run(dataset):
    docs=read(base/(dataset+'.json'))
    idf=read(base/'idf.json')
    lex={k:i for i,k in enumerate(read(base/(dataset+'-keys.json')))}
    em=np.load(base/(dataset+'-keys.npy'))
    encoded=np.load(base/('test.npy' if dataset=='d4' else 'legal.npy'))
    metrics=defaultdict(lambda:defaultdict(list))
    selection=defaultdict(list)
    counts=Counter()
    mlp,df,hits=pickle.loads((base/'mlp.pkl').read_bytes())
    for z,(doc,context) in enumerate(zip(docs,encoded,strict=True)):
        text,terms,gaps,ranking,sel,refs,lang=doc
        code=lang or group(text)
        ws=[w.casefold() for w in terms]
        pool,keys,tf,uni=candidates(terms,gaps,code,idf)
        phrases={k for k,r in pool.items() if r[0][1]-r[0][0]>1}
        ref=set(k.casefold() for k in refs)
        counts['all_labels']+=len(ref)
        if dataset=='legal':ref.intersection_update(pool)
        counts['extractable']+=len(ref&pool.keys())
        counts['pool']+=len(ref&set(keys))
        counts['nonempty']+=bool(ref)
        counts['reference']+=len(ref)
        counts['terms']+=len(terms)
        tr,ra,maximal=lexical(ws,gaps,code,pool)
        ya=yake_native(doc,pool)
        emb=dict(zip(keys,em[[lex[k] for k in keys]]@context))
        pred=mlp.predict_proba(features(pool,keys,tf,terms,df,hits))[:,1] if keys else []
        net=dict(zip(keys,pred))
        ranked=[k.casefold() for k in ranking]
        native=[v[0].casefold() for v in sel]
        def order(scores,items):return decode(sorted(items,key=lambda k:-scores.get(k,0)),pool)
        opts={'tf1':order(tf,uni),'rake':order(ra,[k for k in pool if k in maximal]),'yake':order(ya,ya),
            'textrank1':order(tr,[k for k in pool if k not in phrases and k in tr]),
            'tf':order(tf,keys),'graph':order(tr,keys),'degree':order(ra,keys),
            'bert':order(emb,keys),'mlp':order(net,keys),'restricted':decode([k for k in ranked if k in set(keys)],pool),
            'nano':native,'nano16':decode(ranked,pool)}
        # Matched-support sensitivity analysis. Ranking from Nano exposes its vocabulary but no label.
        avail=set(ranked)
        same=[k for k in keys if k in avail]
        counts['shared']+=len(same)
        counts['sharedHits']+=len(ref&set(same))
        for name,weights in [('tf_match',tf),('graph_match',tr),('degree_match',ra),('bert_match',emb),('mlp_match',net)]:
            opts[name]=order(weights,same)
        groups=['all',code,'long' if len(terms)>=400 else 'short']
        if ref:groups+=['positive']
        for name,chosen in opts.items():
            assert len(chosen)<=16
            h=ref.intersection(chosen)
            row=[len(chosen),len(ref),len(h),len(ref.intersection(chosen[:5])),len(ref.intersection(chosen[:10])),
                 len(phrases.intersection(chosen)),len(phrases&ref),len(phrases&h)]
            for g in groups:metrics[g][name].append(row)
            selection[name].append(chosen)
        if z%100==0:print(dataset,z,flush=True)
    summary={}
    for g,methods in metrics.items():
        summary[g]={model:{**score(r),'nativeMinusModelCI':boot(methods['nano'],r)} for model,r in methods.items()}
    if dataset=='legal':
        blocks={name:np.array(v).reshape(100,6,-1).sum(1) for name,v in metrics['all'].items()}
        for name,b in blocks.items():
            summary['all'][name].update(ci=boot(b),nativeMinusModelCI=boot(blocks['nano'],b))
    print(dataset,counts,{k:round(v['f1'],4) for k,v in summary['all'].items()},flush=True)
    if dataset=='d4':
        ref=read(root/'research/results/malvi6/test.json')['models']['nano6']['full']
        assert abs(summary['all']['nano']['f1']-ref['f1'])<1e-10
    save(out/(dataset+'-rank.json'),dict(counts=counts,results=summary))
    save(base/(dataset+'-selection.json'),selection)
if __name__=='__main__':
    for dataset in ('d4','legal'):run(dataset)
