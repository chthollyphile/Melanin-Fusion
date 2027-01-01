from evaluate import *
# Validate the numeric port independently of choice of titles and gamut projection.
part=sys.argv[1]
x,a=features(part)
p,t,_,_,z=apply(dict(np.load(R/'chosen.npz')),x,a)
r=np.fromfile(R/(part+'-numeric.bin'),'<f4').reshape(-1,244)
err=[float(np.abs(u-v).max()) for u,v in [(p,r[:,:24]),(t,r[:,24:88]),(z,r[:,88:])]]
print(err)
assert err[0]<.001 and err[1]<.004 and err[2]<.001
texts,teachers,perm=held(part)
labels=label_data(teachers)[1]
actual=read(R/(part+'-probe.json'))
val=dict(error=err,palette=palette_score(colors(actual).astype(float),colors(teachers).astype(float),perm)[0],titles=name_score(actual,teachers,perm),word=keyword_score(actual,labels,texts))
print(val)
save(Path(part+'-parity.json'),val)
if part=='validation' and not Path('freeze.json').exists():
    results=[]
    for i,cfg in enumerate(read(R/'grid.json')):
        group=[dict(light=dict(wordColors=l),dark=dict(wordColors=d)) for l,d in read(R/f'word{i}.json')]
        v=keyword_score(group,labels,texts)
        results.append(dict(cfg=cfg,metrics=v,score=v['joint_f1']+.6*v['f1']-.008*v['error']))
    results.sort(key=lambda v:-v['score'])
    for s in results[:4]: print(s['cfg'],s['score'],s['metrics']['f1'],s['metrics']['joint_f1'])
    save(Path('word-grid.json'),results)
    save(Path('word-choice.json'),results[0]['cfg'])
