from pathlib import Path, PurePosixPath
from zipfile import ZipFile
from hashlib import sha256
from tempfile import TemporaryDirectory
from pypdf import PdfReader
import re, subprocess, sys, json, io, os
# Test package boundaries without loading private training material or contacting the Hub.
os.environ['HF_HUB_OFFLINE']='1'
from huggingface_hub import ModelCard,SpaceCard
def check(data):
    return sha256(data).hexdigest()
def verify(path):
    with ZipFile(path) as z:
        assert z.testzip() is None
        assert len(set(z.namelist()))==len(z.namelist())
        for name in z.namelist():
            p=PurePosixPath(name)
            assert not p.is_absolute() and '..' not in p.parts and ':' not in name
            assert not any(s in p.parts for s in ['.git','.env','tmp','node_modules','.cache','private','__pycache__'])
            assert p.suffix.lower() not in ['.db','.sqlite','.jsonl','.log','.pem','.pyc','.npz','.pt','.csv','.lrc','.key','.xlsx']
            b=z.read(name)
            if name.endswith('.zip'):verify(io.BytesIO(b))
            if p.suffix in ['.ts','.py','.mjs','.md','.json','.html','.typ','.yml','.txt']:
                assert not re.search(rb'(?i)[cde]:[\\/](users|ml[\\/]|coding[\\/])|hf_[a-zA-Z0-9]{28,}|ghp_[A-Za-z0-9]{26,}|BEGIN (RSA )?PRIVATE KEY',b),name
        if 'SHA256SUMS' in z.namelist():
            index={s[66:]:s[:64] for s in z.read('SHA256SUMS').decode().splitlines()}
            assert set(index)==set(z.namelist())-{'SHA256SUMS'}
            for n,h in index.items():assert check(z.read(n))==h,n
        assert {'OFFICIAL-GRANT.md','NOTICE.md','LICENSE.md','licenses/AGPL-3.0.txt','licenses/CC-BY-NC-SA-4.0.txt','licenses/CC-BY-NC-ND-4.0.txt','licenses/MIT.txt','licenses/FOLIA-COMPONENTS.md'}<=set(z.namelist())
        assert z.read('licenses/MIT.txt')==Path('licenses/MIT.txt').read_bytes()
        assert b'MIT OR AGPL-3.0-only' in z.read('licenses/FOLIA-COMPONENTS.md')
        assert check(z.read('licenses/CC-BY-NC-ND-4.0.txt'))=='38762e3777f4ec00a6f769062a7c3f704fb78ce08303ecff88558da4c49cf9ea'
        assert b'CC BY-NC-ND 4.0' in z.read('NOTICE.md') and b'CC BY-NC-ND 4.0' in z.read('OFFICIAL-GRANT.md')
        notice=z.read('NOTICE.md').decode()
        assert 'furry-maimai-fork' in notice and 'Folia Cloud Cache' in notice
def run(args,folder):
    subprocess.run(args,cwd=folder,check=True,stdout=subprocess.DEVNULL)
root=Path('release')
for line in (root/'SHA256SUMS').read_text().splitlines():
    target=root/line[66:]
    assert check(target.read_bytes())==line[:64],target
    verify(target)
    print('archive',target.name,'OK')
inputs=json.loads(Path('tmp/rebuilt/components.json').read_bytes())
rows=re.findall(r'^\| ((?:utils|services)/[^ ]+[.]ts) \| ([^|]+) \|',Path('licenses/FOLIA-COMPONENTS.md').read_text(encoding='utf8'),re.M)
documented={'source/folia/src/'+p:role for p,role in rows}
assert sorted(documented)==inputs['sources']
assert sorted(p for p,v in documented.items() if v=='Both SDKs')==inputs['malvi']
assert sorted(p for p,v in documented.items() if 'eliminated' not in v)==inputs['fusion']
for demo in ['demo/index.html','demo/trace.html','demo/context.html']:
    assert Path('licenses/MIT.txt').read_bytes() in Path(demo).read_bytes()
cards={}
for repo in sorted((root/'huggingface').iterdir()):
    if not repo.is_dir():continue
    space=repo.name=='Folia-Color-Lab'
    card=(SpaceCard if space else ModelCard).load(repo/'README.md')
    assert card.data.license==('mit' if space else 'cc-by-nc-nd-4.0')
    expected='MIT.txt' if space else 'CC-BY-NC-ND-4.0.txt'
    assert (repo/'LICENSE').read_bytes()==(repo/'licenses'/expected).read_bytes()
    assert all(x in card.text for x in ['furry-maimai-fork','Folia Cloud Cache','chthollyphile','OFFICIAL-GRANT.md'])
    cards[repo.name]=card.data.to_dict()
    with ZipFile(root/(repo.name+'.zip')) as z:
        assert all(z.read(n)==(repo/n).read_bytes() for n in z.namelist())
    with TemporaryDirectory(dir='tmp') as d:
        base=Path(d).resolve()
        with ZipFile(repo/'source.zip') as z:z.extractall(base)
        files=sorted(p.relative_to(base).as_posix() for p in (base/'source/folia/src').rglob('*.ts'))
        assert files==inputs['malvi' if repo.name=='Malvi-Nano-6' else 'sources']
        for step in ['rebuild','malvi','demo','context']:
            if (base/('scripts/'+step+'.mjs')).exists():run(['node','scripts/'+step+'.mjs'],base)
        if space or repo.name=='Malvi-Nano-6':
            assert (base/'demo/context.html').read_bytes()==(repo/'context.html').read_bytes()==Path('demo/context.html').read_bytes()
        if repo.name!='Malvi-Nano-6':
            assert (base/'source/system/experiments/Melanin-Fusion-5/lyrics.mjs').is_file()
            assert not (base/'source/system/compat11').exists()
        if space:
            assert (base/'demo/index.html').read_bytes()==(repo/'index.html').read_bytes()
        if repo.name=='Melanin-Fusion-5':
            sdk=json.loads((repo/'sdk.json').read_bytes())
            assert sdk['version']==json.loads((repo/'results/sdk-1.2.0.json').read_bytes())['version']=='1.2.0'
            assert len(sdk['files'])==5
            for name,entry in sdk['files'].items():
                b=(repo/name).read_bytes()
                assert entry=={'sha256':check(b),'bytes':len(b)}
            assert (base/'tmp/rebuilt/foliaTheme.mjs').read_bytes()==(repo/'foliaTheme.mjs').read_bytes()
    print('offline card and source',repo.name,'OK')
assert len(cards)==3
pdf=PdfReader('output/pdf/Folia-Models.pdf')
text=' '.join(' '.join(page.extract_text() for page in pdf.pages).split())
# The only non-English text in the paper is the original Chinese input to the reversal test.
samples=json.loads(Path('research/results/comparisons/apples.json').read_bytes())['cases']
assert [i for i,p in enumerate(pdf.pages) if re.search('[一-鿿]',p.extract_text())]==[13]
sample=''.join(pdf.pages[13].extract_text().split())
for case in samples[2:]:
    assert case['text'] in sample
    assert all(item[k].upper() in sample for item in case['local'] for k in ('light','dark'))
assert pdf.metadata.title=='Coloring Language in Under Four Megabytes'
assert pdf.metadata.title in ' '.join(pdf.pages[0].extract_text().split())
for name in ['CITATION.cff','paper/citation.bib','README.md','README.zh-CN.md','demo/trace.html','hf/space.md','hf/Malvi-Nano-6.md','hf/Melanin-Fusion-5.md']:
    assert pdf.metadata.title in Path(name).read_text(encoding='utf-8'),name
assert 'MODEL ARCHITECTURE' in pdf.pages[1].extract_text()
assert 'WORKED EXAMPLE' in pdf.pages[3].extract_text()
arch=json.loads(Path('paper/architecture.json').read_bytes())
assert len(pdf.pages)==20
for i,name,labels in [(4,'Malvi-Nano-6',('nanoDense','nanoRank')),(5,'Melanin-Fusion-5',('dense','joint','shared','prior','corrections'))]:
    page=''.join(pdf.pages[i].extract_text().split())
    assert name in page and 'INTERNALARCHITECTURE' in page
    assert all(f"{arch['counts'][key]:,}" in page for key in labels)
    for r in arch['nano' if i==4 else 'joint'].values():
        assert f"{r['count']:,}" in page and '→'.join(map(str,r['widths'])) in page
    assert (Path('output/figures')/(name.lower()+'.svg')).stat().st_size>10000
trace=json.loads(Path('paper/trace.json').read_bytes())
example=''.join(pdf.pages[3].extract_text().split())
assert ''.join(trace['text'].split()) in example
for term in trace['trace']:
    assert ''.join(term['word'].split()) in example
    assert all(f'{term[k]:.3f}' in example for k in ('initial','score'))
    if 'alpha' in term:
        assert f"{100*term['alpha']:.1f}%" in example
        assert all(f'{term[k]:.4f}' in example for k in ('probability','gate','weight'))
assert f"{trace['total']:.4f}" in example
for theme in trace['output'].values():
    assert all(theme[k][0].upper() in example for k in ('plain','guided'))
assert all(x in text for x in ['chthollyphile','Acknowledgments','furry-maimai-fork','Folia Cloud Cache users','References','1.8610','63.20'])
assert all((repo/'Folia-Models.pdf').read_bytes()==Path('output/pdf/Folia-Models.pdf').read_bytes() for repo in (root/'huggingface').iterdir())
m=json.loads(Path('research/results/malvi6/test.json').read_bytes())
for k,z in m['models'].items():
    f=z['full'];assert abs(f['f1']-2*f['matched']/(f['predicted']+f['reference']))<1e-10
p=json.loads(Path('research/results/fusion5/test-scores.json').read_bytes())
for g in ['text','cover']:
    assert p[g]['release']['palette']==p[g]['around']['palette']
    assert p[g]['versus-around']['gain']['ci95'][0]>0
assert p['text']['F5']['names']['unique']==798
print('English paper, aggregates, source archives and checksums OK')

# Agreement checks for tables and the evidence used to draw the new figures.
bench=Path('research/results/comparisons')
a=json.loads((bench/'d4-rank.json').read_bytes())['results']['all']
e=json.loads((bench/'legal-rank.json').read_bytes())['results']
assert a['nano']['f1']==m['models']['nano6']['full']['f1']
assert sum(e[k]['nano']['hits'] for k in ['en','fr','de','es','it','el'])==e['all']['nano']['hits']==56
assert all(abs(r['f1']-2*r['hits']/max(1,r['predicted']+r['reference']))<1e-10 for group in [a,e['all']] for r in group.values())
record=json.loads((bench/'palette.json').read_bytes())['fusion']
assert abs(record['gain']-p['text']['F5']['palette']['gain'])<1e-6
curve=json.loads(Path('paper/training.json').read_bytes())['nano']['validationScore']
assert len(curve)==49 and curve.index(max(curve))+1==25
assert all((Path('output/figures')/(key+'.svg')).is_file() for key in ['training','epochs','context','multilingual','same-word','palettes','intervals','coverage'])
assert all(x in text for x in ('0.175','EUROPA','Figure 9','3,964,177','1.25%','0.1 ms'))
print('Transfer, reversal tests, compression and selected checkpoint OK')

runs=json.loads(Path('research/results/fusion5/extra.json').read_bytes())
traces=[x['loss'] for x in runs if x['mode']=='align']
assert len(traces)==3
for step in range(3):
    for task in [0,1]:
        value=sum(log[step][task] for log in traces)/3
        assert f'{value:.3f}' in pdf.pages[8].extract_text()
