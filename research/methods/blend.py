from shape import *
# Parameter averaging across nearby training settings costs only one shared encoder at inference.
def blend(family,u):
    left=merged('align');right=merged(family)
    return {k:(1-u)*left[k]+u*right[k] for k in left}
def select():
    x,a=features('validation')
    _,gold,perm=held('validation');y=colors(gold).astype(float)
    options=[];preds=[]
    for family in ['strong','distinct','project']:
        for u in [.25,.5,.75,1]:
            state=blend(family,u)
            p=apply(state,x,a)[0]
            for mix in [1.04,1.06,1.08,1.1]:
                options.append(dict(family=family,fraction=u,mix=mix))
                preds.append(clamp(a,p,mix))
    for cfg,p in zip(options,project(preds)):
        scores=palette_score(p,y,perm)[0]
        cfg.update(**scores,cost=cost(scores))
    options.sort(key=lambda t:t['cost'])
    save(Path('blend-grid.json'),options)
    eligible=[t for t in options if t['error']<=5.076 and t['near2']<=.142]
    for t in eligible[:4]:print(t)
    chosen=eligible[0]
    model=blend(chosen['family'],chosen['fraction'])
    np.savez(R/'chosen.npz',**model)
    save(Path('palette.json'),chosen)
if __name__=='__main__':select()
