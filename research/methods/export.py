from corpus import *
# Use 16-bit per-output scaling for the semantic map. Fold training-only propensity into the existing pair bias.
assert not Path('freeze.json').exists()
state=dict(np.load(R/'chosen.npz'))
bank=read(BANK)
bias,literal,bi,word,span,pivot,strength=read(Path('naming.json'))['weights']
penalty=np.log1p(np.load(R/'counts.npy')/pivot).sum(1)
bank['b']=enc(bias*decode(bank['b'])-strength*penalty)
save(R/'bank.json',bank)
cfg=dict(literal=literal,bi=bi,word=word,span=span,semantic=.72,mix=read(Path('palette.json'))['mix'],power=.75,fg=.35,w=.15)
if Path('word-choice.json').exists():cfg.update(read(Path('word-choice.json')))
else:cfg.update(cut=.25,rerank=0,tone=0)
mat=state.pop('wt').T
scale=abs(mat).max(1)/32767
q=np.rint(mat/scale[:,None]).astype('<i2')
d={k:enc(v.T if k=='wp' else v) for k,v in state.items()}
d.update(scale=enc(scale),qt=enc(q,'<i2'))
save(R/'weights.json',dict(weights=d,config=cfg,words=W['words'],gate=W['gate']))
save(Path('selected.json'),cfg)
