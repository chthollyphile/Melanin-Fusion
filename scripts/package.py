from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
from hashlib import sha256
import io, json, os
# Explicit allowlists keep research caches, credentials and local development paths out of release archives.
F='Melanin-Fusion-5'
M='Malvi-Nano-6'
S='Folia-Color-Lab'
out=Path('release')
hub=out/'huggingface'
def raw(p):return Path(p).read_bytes()
def digest(b):return sha256(b).hexdigest()
def material(names):return {n:raw(n) for n in names}
def tree(p):
    return {f.as_posix():f.read_bytes() for f in sorted(Path(p).rglob('*')) if f.is_file() and '__pycache__' not in f.parts and f.suffix not in ('.pyc','.log')}
def put(p,data):
    p=Path(p)
    p.parent.mkdir(parents=True,exist_ok=True)
    p.write_bytes(data)
def checks(items):
    return ''.join(digest(b)+'  '+f+'\n' for f,b in sorted(items.items()) if f!='SHA256SUMS').encode()
def archive(items):
    data=io.BytesIO()
    with ZipFile(data,'w') as z:
        for name,b in sorted(items.items()):
            assert not Path(name).is_absolute() and '..' not in Path(name).parts
            info=ZipInfo(name,(2027,1,1,0,0,0))
            info.create_system=3
            info.external_attr=0o100644<<16
            z.writestr(info,b,compress_type=ZIP_DEFLATED,compresslevel=9)
    return data.getvalue()
docs=material(['LICENSE.md','OFFICIAL-GRANT.md','NOTICE.md','CITATION.cff','licenses/CC-BY-NC-SA-4.0.txt','licenses/CC-BY-NC-ND-4.0.txt','licenses/AGPL-3.0.txt','licenses/MIT.txt','licenses/FOLIA-COMPONENTS.md'])
paper={'Folia-Models.pdf':raw('output/pdf/Folia-Models.pdf'),'citation.bib':raw('paper/citation.bib')}
artifacts=json.loads(raw('research/artifacts.json'))
def sdk(name):
    dat={}
    for filename,info in artifacts[name]['files'].items():
        p='models/'+name+'/'+filename
        b=raw(p)
        assert digest(b)==info['sha256'] and len(b)==info['bytes'],p
        dat[p]=b
    return dat
def published_system():
    # The 1.1 SDK and demo source archives must rebuild from the released modules even
    # when the development checkout includes an unpromoted full-song implementation.
    import re
    prefix='source/system/'
    paths=['src/cover.mjs','src/palette.mjs','src/generate.mjs']
    for number,parts in [(2,'post.mjs runs/bank.json runs/table.json'),(3,'heads.mjs'),
        (4,'guide.mjs heads.mjs summary.mjs runs/char.json runs/song.mjs'),
        (5,'sdk.mjs tokens.mjs variants.mjs runs/bank.json runs/nano.mjs runs/shared.mjs runs/weights.json')]:
        paths.extend(f'experiments/Melanin-Fusion-{number}/'+part for part in parts.split())
    items=material([prefix+p for p in paths])|tree(prefix+'compat11')
    for path in paths:
        snapshot=prefix+'compat11/'+Path(path).name
        if snapshot in items:items[prefix+path]=items[snapshot]
    name=prefix+'experiments/Melanin-Fusion-5/runs/nano.mjs'
    code=items[name].split(b'// The full lyrics branch shares')[0]
    code,count=re.subn(rb'function localPaint\([\s\S]*?\n}\n',lambda _:items[prefix+'compat11/localPaint.mjs'],code)
    assert count==1
    items[name]=code.rstrip()+b'\n'
    return items
def source(kind):
    items=docs|material(['package.json','package-lock.json','source/README.md','scripts/kernels.mjs','source/kernels/simd.c'])
    if kind==M:
        items.update(material(['source/folia/src/utils/'+n+'.ts' for n in ['oklab','themeColorMath','colorMix','textMeasureCache']]))
    else:
        items.update(tree('source/folia'))
    if kind!=M:
        items.update(sdk(F)|published_system()|tree('source/kernels')|material(['scripts/rebuild.mjs']))
    if kind!=F:
        items.update(sdk(M)|material(['scripts/malvi.mjs','scripts/context.mjs','demo/context.mjs','demo/context.template.html']))
    if kind==S:
        items.update(material(['demo/lab.mjs','demo/shell.html','demo/style.css','scripts/demo.mjs']))
    config=json.loads(items['package.json'])
    cmds=['node scripts/'+n+'.mjs' for n in ['rebuild','malvi','demo','context'] if 'scripts/'+n+'.mjs' in items]
    config['scripts']={'build':' && '.join(cmds),'kernels':'node scripts/kernels.mjs'}
    items['package.json']=(json.dumps(config,indent=2)+'\n').encode()
    items['README.md']=b'# Corresponding source\n\nSee [source/README.md](source/README.md). Run npm ci and npm run build with Node 22+. See [license scope](LICENSE.md) and [credits](NOTICE.md).\n'
    items['SHA256SUMS']=checks(items)
    return archive(items)
def push_local(repo,files):
    # Include the Hub's binary tracking rules before hashing the archive.
    tracked=sorted(name for name in files if name.endswith(('.bin','.pdf','.zip')))
    rules=''.join(f'{name} filter=lfs diff=lfs merge=lfs -text\n' for name in tracked)
    files['.gitattributes']=b'* -text\n*.bin binary\n*.pdf binary\n*.zip binary\n'+rules.encode()
    files['SHA256SUMS']=checks(files)
    target=hub/repo
    for k,b in files.items():put(target/k,b)
    extra=set(tree(target))-{(target/k).as_posix() for k in files}
    assert not extra,('Unlisted files in output',extra)
    payload=archive(files)
    put(out/(repo+'.zip'),payload)
    print(repo,len(payload),digest(payload))
for name,slug in [(F,'fusion5'),(M,'malvi6')]:
    items=docs|paper|{'README.md':raw('hf/'+name+'.md'),'LICENSE':docs['licenses/CC-BY-NC-ND-4.0.txt'],'source.zip':source(name)}
    items.update({Path(k).name:v for k,v in sdk(name).items()})
    items.update({'results/'+Path(k).name:v for k,v in tree('research/results/'+slug).items()})
    if name==M:items['context.html']=raw('demo/context.html')
    push_local(name,items)
code=source(S)
put('demo/source.zip',code)
push_local(S,docs|paper|{'README.md':raw('hf/space.md'),'index.html':raw('demo/index.html'),'context.html':raw('demo/context.html'),'source.zip':code,'LICENSE':docs['licenses/MIT.txt']})
research=docs|paper|tree('research')|tree('paper')|tree('output/figures')|material(['scripts/paper.py','demo/context.html','demo/context.mjs','demo/context.template.html','scripts/context.mjs'])
research['SHA256SUMS']=checks(research)
put(out/'Folia-Research.zip',archive(research))
main=docs|paper|{'README.md':raw('BUNDLE.md')}
for name in [F,M,S,'Folia-Research']:main[name+'.zip']=raw(out/(name+'.zip'))
main['SHA256SUMS']=checks(main)
put(out/'Folia-Models.zip',archive(main))
repo=docs|material(['.gitattributes','.gitignore','README.md','RELEASE.md','BUNDLE.md','requirements-dev.txt','package.json','package-lock.json','output/pdf/Folia-Models.pdf'])
for folder in ['research','hf','paper','models','demo','scripts','source','output/figures']:
    repo.update(tree(folder))
repo['SHA256SUMS']=checks(repo)
put(out/'Folia-Models-GitHub.zip',archive(repo))
put(out/'SHA256SUMS',checks({p.name:p.read_bytes() for p in sorted(out.glob('*.zip'))}))
