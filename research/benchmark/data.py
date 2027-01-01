"""Input adapters. D4 records and feature caches always stay outside the release."""
from pathlib import Path
import os, sys, hashlib, json, gzip
import numpy as np

root=Path(__file__).resolve().parents[2]
base=root/'tmp/bench'
out=root/'research/results/comparisons'
for p in (base,out): p.mkdir(parents=True,exist_ok=True)
carmi=Path(os.environ.get('FOLIA_CARMI',root.parent/'folia-theme-model'))
nano=Path(os.environ.get('FOLIA_NANO',root.parent/'croc-nano'))
system=Path(os.environ.get('FOLIA_SYSTEM',root.parent/'folia-theme-system'))
sys.path.extend([str(nano/'training'),str(system/'tools')])
def read(p):return json.loads(p.read_bytes())
def digest(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def save(path,data):
    path.write_bytes((json.dumps(data,ensure_ascii=False,indent=2,allow_nan=False,default=lambda v:v.item())+'\n').encode())
def split(part):
    assert part in ('train','validation','test')
    source=carmi/'data/D4/snapshot-17328'/(part+'.jsonl')
    assert digest(source)==read(root/'research/results/fusion5/inputs.json')['audit'][part]['sha']
    return [json.loads(r) for r in source.read_bytes().splitlines()]
def texts(part):
    ans=[]
    for r in split(part):
        t=read(carmi/'data'/r['lyrics_ref'])['text']
        assert hashlib.sha256(t.encode()).hexdigest()==r['text_sha256']
        ans.append(t)
    return ans
def labels(part):
    path=nano/'artifacts/malvi5'/(part+'.json.gz')
    meta=read(nano/'reports/malvi5'/(part+'.json'))
    assert digest(path)==meta['cache'] and meta['source']==read(root/'research/results/fusion5/inputs.json')['audit'][part]['sha']
    return json.loads(gzip.decompress(path.read_bytes()))
def norm(x):return x/np.maximum(np.linalg.norm(x,axis=1,keepdims=True),1e-9)
def node(file,records):
    import subprocess
    r=subprocess.run(['node',str(Path(__file__).parent/file)],input=json.dumps(records,ensure_ascii=False).encode(),stdout=subprocess.PIPE,check=True,cwd=root)
    return json.loads(r.stdout)
