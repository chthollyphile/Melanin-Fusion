from evaluate import *
# Restore differences along underrepresented palette directions, using training means and covariance only.
def reshape_matrix(model,x,a):
    vals=[]
    for i in range(0,len(a),500):vals.append(apply(model,x[i:i+500],a[i:i+500])[0])
    values=np.vstack(vals)
    mu=values.mean(0)
    cov=np.cov(values.T)
    d,q=np.linalg.eigh(cov)
    gain=1/(1+d/6)
    return mu,(q*gain)@q.T
def cost(v):return v['error']-1.7*v['gain']+.9*v['near2']+.45*abs(v['spread']-.84)
if __name__=='__main__':
    state=merged('align')
    mu,tr=reshape_matrix(state,*features('train'))
    x,a=features('validation')
    p=apply(state,x,a)[0]
    _,gold,perm=held('validation')
    y=colors(gold).astype(float)
    configs=[(mix,amount) for amount in [0,.035,.065,.1,.125,.15,.3,.45,.60,.85,1.1] for mix in [1,1.02,1.04,1.06,1.08,1.10,1.12]]
    ps=project([clamp(a,p+(p-mu)@tr*v,k) for k,v in configs])
    trials=[]
    for (mix,amount),raw in zip(configs,ps):
        m,_=palette_score(raw,y,perm)
        trials.append(dict(mix=mix,amount=amount,**m,cost=cost(m)))
    trials.sort(key=lambda t:t['cost'])
    save(Path('shape.json'),trials)
    for t in trials[:7]:print(t['amount'],t['mix'],*[round(t[f],5) for f in ['error','gain','near2','spread','cost']])
    eligible=[t for t in trials if t['error']<=5.076 and t['near2']<=.142]
    chosen=eligible[0] if eligible else trials[0]
    # Fold the linear shape calibration into the trained matrix without an additional inference pass.
    v=chosen['amount']
    state['wp']=state['wp']@(np.eye(24)+tr*v)
    state['bp']=state['bp']+(state['bp']-mu)@tr*v
    np.savez(R/'aligned.npz',**state)
    print(chosen)
    save(Path('shape-chosen.json'),chosen)
