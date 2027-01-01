"""Construct the fixed legal transfer set and run both SDK probes. No new labels are harvested."""
from data import *
from collections import defaultdict
import pyarrow.parquet as pq
langs=('en','de','es','fr','it','el')
parquet=root/'tmp/europa/data/test-00000-of-00010.parquet'
def europa():
    q=pq.ParquetFile(parquet)
    keys=defaultdict(set)
    for row in q.read(columns=['lang','celex_id']).to_pylist():
        keys[row['celex_id']].add(row['lang'])
    eligible=sorted([x for x in keys if set(langs)<=keys[x]],key=lambda k:hashlib.sha256(k.encode()).hexdigest())
    selected=eligible[:100]
    raw={}
    for batch in q.iter_batches(batch_size=200):
        for r in batch.to_pylist():
            if r['celex_id'] in selected and r['lang'] in langs:
                raw[(r['celex_id'],r['lang'])]=(r['input_text'],r['keyphrases'])
    order=[(x,l) for x in selected for l in langs]
    assert len(raw)==len(order)==600
    rows=[raw[k] for k in order]
    output=node('raw.mjs',{'texts':[x[0] for x in rows],'bound':512})
    save(base/'legal.json',[[*rec,ref,lang] for rec,(_,ref),(_,lang) in zip(output,rows,order,strict=True)])
    save(out/'europa-source.json',dict(dataset='NCube/europa',revision='a97ec22d37a176f35884b6899d1568c1c39fab87',shard=parquet.name,sha256=digest(parquet),eligible=len(eligible),n=len(selected),languages=langs,selection='First 100 common CELEX IDs ordered by SHA256 UTF-8 digest, 512 ICU word prefix per document. No stemming.'))
    print('europa',len(output),flush=True)
if __name__=='__main__':
    if not (base/'d4.json').exists():
        docs=node('raw.mjs',{'texts':texts('test')})
        refs=labels('test')[1]
        save(base/'d4.json',[[*doc,list(ref),''] for doc,ref in zip(docs,refs,strict=True)])
        print('d4',len(docs),flush=True)
    if not (base/'legal.json').exists():europa()
    from minilm import Mini
    if not (base/'legal.npy').exists():
        np.save(base/'legal.npy',Mini(3).encode([d[0] for d in read(base/'legal.json')],True))
