"""An unsupervised candidate pool and a common non-overlap decoder for controlled comparisons."""
from data import *
import stopwordsiso,math,re,functools,pickle
from collections import Counter,defaultdict

def group(s):
    letters=[c for c in s if c.isalpha()]
    n=max(1,len(letters))
    counts=Counter('ja' if '\u3040'<=c<='\u30ff' else 'zh' if '\u3400'<=c<='\u9fff' else 'ko' if '\uac00'<=c<='\ud7af' else 'en' if c.isascii() else 'other' for c in letters)
    if counts['ja']>=.10*n:return 'ja'
    return max(['zh','en','ko','other'],key=lambda k:counts[k]) if max(counts.values(),default=0)>=.65*n else 'mixed'
@functools.lru_cache(None)
def stops(g):
    if g in ('mixed','other'):return stops('zh')|stops('ja')|stops('en')|stops('ko')
    return set(k.casefold() for k in (stopwordsiso.stopwords(g) or set()))
def make(ws,gaps):
    pool={}
    for i,w in enumerate(ws):
        k=''
        for j in range(i,min(i+4,len(ws))):
            if j>i and gaps[j]=='|':break
            k+=(' ' if j>i and gaps[j]==' ' else '')+ws[j]
            pool.setdefault(k,[]).append((i,j+1))
    return pool
def decode(order,pool):
    chosen=[];seen=set()
    for k in order:
        if k not in pool or k in chosen:continue
        ok=False
        for i,j in pool[k]:
            if any(z in seen for z in range(i,j)):continue
            ok=True
            seen.update(range(i,j))
        if ok:chosen.append(k)
        if len(chosen)==16:break
    return chosen
def make_idf():
    docs,refs,_,_=labels('train')
    df=Counter()
    for ws in docs:df.update(set(w.casefold() for w in ws))
    idf={k:1+math.log((1+len(docs))/(1+v)) for k,v in df.items()}
    save(base/'idf.json',idf)
    return idf
def candidates(terms,gaps,lang,idf):
    tokens=[w.casefold() for w in terms]
    pool=make(tokens,gaps)
    stop=stops(lang)
    uni=[];multi=[];scores={}
    for k,ranges in pool.items():
        i,j=ranges[0]
        if k in stop or not any(c.isalpha() for c in k):continue
        if j-i>1 and (tokens[i] in stop or tokens[j-1] in stop):continue
        typ=uni if j-i==1 else multi
        typ.append(k)
        doc=sum(idf.get(w,10.205) for w in tokens[i:j])/(j-i)
        scores[k]=(1+math.log(len(ranges)))*doc
    uni.sort(key=scores.get,reverse=True)
    multi.sort(key=scores.get,reverse=True)
    selected=uni[:40]+multi[:24]
    return pool,selected,scores,uni
def features(pool,selected,sc,words,df=None,hits=None,minus=None):
    x=[]
    for k in selected:
        places=pool[k]
        i,j=places[0]
        n=max(1,len(words))
        a=words[i]
        v=[sc[k]/20,math.log1p(len(places)),i/n,j/n,places[-1][0]/n,math.log(1+len(k)),j-i,
           int(a[:1].isupper()),int(a.isupper()),sum(c.isdigit() for c in k)/len(k),
           int(any('\u3400'<=c<='\u9fff' for c in k)),int(any('\u3040'<=c<='\u30ff' for c in k)),
           int(k.isascii()),math.log(n)/6]
        if df is not None:
            count=df[k]-int(minus is not None)
            hit=hits[k]-int(minus is not None and k in minus)
            v.extend([math.log1p(count),math.log1p(hit),(hit+.5)/(count+2)])
        x.append(v)
    return x
def cache():
    idf=make_idf()
    for dataset in ('d4','legal'):
        docs=read(base/(dataset+'.json'))
        allkeys=set()
        for text,ws,gaps,rank,sel,refs,lang in docs:
            _,keys,_,_=candidates(ws,gaps,lang or group(text),idf)
            allkeys.update(keys)
        keys=sorted(allkeys)
        save(base/(dataset+'-keys.json'),keys)
        from minilm import Mini
        print(dataset,len(keys),flush=True)
        np.save(base/(dataset+'-keys.npy'),Mini(3).encode(keys,True))
if __name__=='__main__':cache()
