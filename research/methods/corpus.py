import sys
from pathlib import Path
sys.path.insert(0,str(Path('../Melanin-Fusion-4').resolve()))
from data import *
from measure import label_data,keyword_score,name_score,palette_score,paired_interval,distance
# Share the exact train targets and checks from Fusion-4. Test extraction requires the frozen decision.
F4=Path('../Melanin-Fusion-4')
REL=Path('../Melanin-Fusion-4-Nano6-release')
BANK=Path('../Melanin-Fusion-2/runs/bank.json')
W=read(F4/'runs/weights.json')
def features(part):
    assert part in ('train','validation') or (part=='test' and Path('freeze.json').exists())
    x=np.fromfile(R/(part+'.bin'),'<f4').reshape(-1,16,192)
    a=np.fromfile(F4/'runs'/(part+'.bin'),'<f4').reshape(-1,657).astype(float)
    assert len(a)==len(x)==read(Path('inputs.json'))['audit'][part]['n']
    return x,a
def nametargets(t):
    c=np.fromfile(V/'train.bin','<f4').reshape(len(t),-1)[:,633:697].astype(float)
    bank=read(BANK)
    ids=decode(bank['pairs'],'<u2').reshape(-1,8)
    q=decode(bank['q'],'i1').reshape(-1,64)*decode(bank['scale'])[:,None]
    vocab={ch:i for i,ch in enumerate(bank['alphabet'])}
    vectors=np.zeros((2,len(vocab),64))
    for j in range(2):
        keys=ids[:,4*j:4*j+4].ravel()
        np.add.at(vectors[j],keys,np.repeat(q-q.mean(0),4,axis=0))
        vectors[j]/=(np.bincount(keys,minlength=len(vocab))+6)[:,None]
    y=np.zeros_like(c)
    for i,row in enumerate(t):
        for j,side in enumerate(['light','dark']):
            for ch in sorted(set(row[side]['name'])):
                if ch in vocab:y[i]+=vectors[j,vocab[ch]]
    y=norm(y)*c.std(0)+c.mean(0)
    return c,y
def build():
    train=train_pairs()
    y,labs=label_data(train)
    assert np.allclose(y.reshape(-1,24),np.load(V/'target.npy'))
    names=list(map(json.loads,(R/'train.jsonl').read_bytes().splitlines()))
    z=np.zeros((len(y),16,7),dtype='f')
    for i,(keys,lab) in enumerate(zip(names,labs,strict=True)):
        for j,k in enumerate(keys):
            if k.casefold() in lab:
                z[i,j,0]=1
                z[i,j,1:]=lab[k.casefold()].reshape(6)
    c,d=nametargets(train)
    np.savez(R/'supervision.npz',palette=y.reshape(-1,24),c=c,d=d,word=z)
    print(z[:,:,0].sum(),np.quantile(z[:,:,1:][z[:,:,0]>0],[0,.5,1]))
if __name__=='__main__':build()
