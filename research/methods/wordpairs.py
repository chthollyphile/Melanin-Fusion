from corpus import *
# Paired bootstrap of word metrics under changing shortlist sizes.
def observed(rows,labels):
    metrics=[]
    errors=[]
    for g,label in zip(rows,labels,strict=True):
        w=g['light']['wordColors']
        err={}
        for a,b in zip(w,g['dark']['wordColors'],strict=True):
            k=a['word'].casefold()
            if k in label:err[k]=float(distance(perceptual([a['color'],b['color']]),label[k].reshape(2,3)))
        errors.append(err)
        metrics.append([len(w),len(label),len(err),sum(v<=10 for v in err.values()),sum(err.values()),min(len(w),5),sum(t['word'].casefold() in label for t in w[:5])])
    return np.array(metrics),errors
def pair(left,right,labels):
    x,before=observed(left,labels)
    y,after=observed(right,labels)
    both=[]
    for a,b in zip(before,after,strict=True):
        same=sorted(a.keys() & b.keys())
        both.append([len(same),sum(a[k] for k in same),sum(b[k] for k in same)])
    n=len(left)
    draws=np.random.default_rng(5071).integers(n,size=(4000,n))
    weights=np.array([np.bincount(row,minlength=n) for row in draws],dtype=float)
    def stats(data):
        a,b,c,d,e,f,g=np.vstack([data.sum(0),weights@data]).T
        return dict(f1=2*c/(a+b),joint=2*d/(a+b),precision=c/a,recall=c/b,top5=g/f,error=e/c)
    def interval(v):
        return dict(delta=v[0],ci95=np.quantile(v[1:],[.025,.975]).tolist())
    v0,v1=stats(x),stats(y)
    test={k:interval(v1[k]-v0[k]) for k in v0}
    basis=np.array(both)
    m,l,r=np.vstack([basis.sum(0),weights@basis]).T
    test['common']=dict(n=int(m[0]),old=l[0]/m[0],new=r[0]/m[0],**interval((r-l)/m))
    test['churn']=dict(added=int(y[:,2].sum()-m[0]),lost=int(x[:,2].sum()-m[0]),
        win=int((y[:,2]>x[:,2]).sum()),loss=int((y[:,2]<x[:,2]).sum()),tie=int((y[:,2]==x[:,2]).sum()))
    return test
