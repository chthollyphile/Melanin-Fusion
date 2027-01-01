from names import *
# Fixed-model interventions only, including a permutation of whole contextual shortlists.
assert Path('freeze.json').exists()
def ablate(part):
    x,a=features(part)
    texts,gold,perm=held(part)
    y=colors(gold).astype(float)
    b=Titles(texts,gold,perm)
    weight=read(Path('selected.json'))
    matrix=decode(read(R/'bank.json')['b'])
    keys=list(map(json.loads,(R/(part+'.jsonl')).read_bytes().splitlines()))
    f=dict(np.load(R/'chosen.npz'))
    fixed=merged('fixed')
    candidate=apply(f,x,a)
    result={}
    def names(t,prob,skip):
        char,gram=evidence(b,keys,prob)
        sem=t.astype('f')@b.q.T
        s=weight['semantic']*sem+weight['literal']*b.hits+weight['bi']*b.two
        if 'words' not in skip:s+=weight['word']*char+weight['span']*gram
        s+=b.bias*read(Path('naming.json'))['weights'][0] if 'bias' in skip else matrix
        return b.score(s)
    p,t,r,_,z=candidate
    prob=1/(1+np.exp(-r))
    for label,skip in [('full',[]),('no-keyword-evidence',['words']),('no-reuse-penalty',['bias']),('neither',['bias','words'])]:
        result[label]=dict(names=names(t,prob,skip))
    result['old-title-rule']=dict(names=b.score(.72*t.astype('f')@b.q.T+b.literal+b.bias))
    base=predict(title_inputs(a,W['gate'],'adaptive'),W['title'])
    result['old-embedding-new-rule']=dict(names=names(base,prob,[]))
    # Leave the encoder, shortlist and decoder untouched except for the named intervention.
    predictions={'full':p}
    rng=np.random.default_rng(887)
    for k in ['permuted','uniform','initial','no-span']:
        if k=='permuted':
            alt=apply(f,x[rng.permutation(len(x))],a)
        elif k=='uniform':
            # Uniform weighting, with the same hidden features and downstream coefficients.
            net=Fusion(read(R/'start.json'))
            net.load_state_dict({j:tensor(f[j]) for j in net.state_dict()})
            with torch.no_grad():
                u=tensor(x)
                hid=F.silu(net.context(u[:,:,:80])+net.adapt(u[:,:,144:176]))
                lab=u[:,:,176:182]/10
                geo=u[:,:,[184,185,186,187,188,189,182,190]]
                tokens=torch.cat([u[:,:,80:176],hid,u[:,:,64:80],lab,lab.square(),geo],2)
                valid=u[:,:,191:192]
                summary=((tokens*valid).sum(1)/valid.sum(1).clamp(min=1)).numpy()
            pooled=((summary-f['mu'])/f['sd']).clip(-6,6)
            alt=(np.column_stack([inputs(a,W['gate'],'tone'),pooled])@f['wp']+f['bp'],
                 np.column_stack([title_inputs(a,W['gate'],'adaptive'),pooled])@f['wt']+f['bt'])
        elif k=='initial':
            alt=apply(f|{j:fixed[j] for j in ['context.weight','context.bias','adapt.weight','pool.weight','span.weight','rank.weight','rank.bias']},x,a)
        else:
            compact=x.copy();compact[:,:,191]*=(compact[:,:,185]==0)
            alt=apply(f,compact,a)
        predictions[k]=alt[0]
        result[k]=dict(names=names(alt[1],prob,[]))
    labs=project([clamp(a,v,weight['mix']) for v in predictions.values()])
    for key,u in zip(predictions,labs):result[key]['palette']=palette_score(u,y,perm)[0]
    save(Path(part+'-controls.json'),result)
    for k,v in result.items():
        print(part,k,*(round(v['names'][s],5) for s in ['f1','gain','unique','top']),*[round(v['palette'][s],5) for s in ['error','gain','near2'] if 'palette' in v])
for p in ['validation','test']:ablate(p)
