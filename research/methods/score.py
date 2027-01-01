from corpus import *
from wordpairs import pair
# Score the actual SDK output, using the original within-script permutations for every model.
def chars(row):return set(row['light']['name']+row['dark']['name'])
def effects(themes,gold,perm):
    target=[chars(r) for r in gold]
    m=np.array([[2*len(a & b)/(len(a)+len(b)) for b in target] for a in map(chars,themes)])
    return dict(title_f1=m.diagonal(),title_gain=m.diagonal()-m[perm,np.arange(len(gold))].mean(0))
def report(part):
    texts,teachers,perm=held(part)
    y,labels=label_data(teachers)
    rows={k:read(R/f'{part}-{k}.json') for k in ['around','release','F5']}
    out={}
    for mode in ['text','cover']:
        scores={};metrics={}
        groups={k:[r[mode] for r in v] for k,v in rows.items()}
        active=[i for i,t in enumerate(rows['F5']) if t['guide']]
        hints=perceptual([rows['F5'][i]['guide'][s] for i in active for s in ['light','dark']]).reshape(-1,2,3)
        for k,t in groups.items():
            assert active==[i for i,r in enumerate(rows[k]) if r['guide']]
            a=colors(t).astype(float)
            p,e=palette_score(a,y,perm)
            e.update(effects(t,teachers,perm))
            e['hint']=distance(a[active][:,[0,4]],hints)
            metrics[k]=e
            w=keyword_score(t,labels,texts);n=name_score(t,teachers,perm)
            scores[k]=dict(palette=p,words=w,names=n,hint=float(e['hint'].mean()))
            print(part,mode,k,*[round(x,5) for x in (p['error'],p['gain'],p['near2'],n['f1'],n['gain'],w['f1'],w['joint_f1'],w['error'],e['hint'].mean())],n['unique'],flush=True)
        for k in ['around','release']:
            scores['versus-'+k]=dict(words=pair(groups[k],groups['F5'],labels),**{j:paired_interval(v,metrics['F5'][j]) for j,v in metrics[k].items() if j!='nearest'})
        out[mode]=scores
    save(Path(part+'-scores.json'),out)
if __name__=='__main__':
    assert Path('freeze.json').exists()
    for k,h in read(Path('freeze.json'))['hashes'].items():assert digest(Path(k))==h
    report('validation');report('test')
