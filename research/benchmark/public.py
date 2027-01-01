"""Check Table 4 from the pinned legal shard and Nano-6 alone. No D4 or training environment required."""
from data import *
from corpora import europa,parquet,langs
from collections import defaultdict
def verify():
    info=read(out/'europa-source.json')
    assert digest(parquet)==info['sha256']
    europa()
    tally=defaultdict(lambda:np.zeros(3,dtype=int))
    for text,ws,gaps,_,sel,refs,lang in read(base/'legal.json'):
        spans=set()
        for i,w in enumerate(ws):
            k=''
            for j in range(i,min(i+4,len(ws))):
                if j>i and gaps[j]=='|':break
                k+=(' ' if j>i and gaps[j]==' ' else '')+ws[j].casefold()
                spans.add(k)
        gold={k.casefold() for k in refs}&spans
        pred={k.casefold() for k,*_ in sel}
        for tag in [lang,'all']:tally[tag]+=[len(pred),len(gold),len(gold&pred)]
    saved=read(out/'legal-rank.json')['results']
    for tag in [*langs,'all']:
        p,g,h=tally[tag]
        row=saved[tag]['nano']
        assert (p,g,h)==(row['predicted'],row['reference'],row['hits'])
        print(tag,'hits',h,'reference',g,'F1',round(2*h/(g+p),6))
if __name__=='__main__':verify()
