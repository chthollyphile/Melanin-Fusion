from pathlib import Path
import typst
from pypdf import PdfReader
import re
# Compile the English manuscript and check the embedded text before visual review.
path=Path('output/pdf/Folia-Models.pdf')
path.parent.mkdir(parents=True,exist_ok=True)
try:typst.compile('paper/Folia-Models.typ',root='.',output=str(path))
except typst.TypstError as problem:raise SystemExit(problem.diagnostic)
pages=[p.extract_text() for p in PdfReader(path).pages]
print('Pages',len(pages))
for i,page in enumerate(pages):
    print(i+1,len(page),page[:35].replace('\n',' '),page[-50:].replace('\n',' '))
assert len(pages)==20
assert [i for i,t in enumerate(pages) if re.search('[一-鿿]',t)]==[13]
assert '绿色苹果和红色苹果' in ''.join(pages[13].split())
figures=Path('output/figures')
figures.mkdir(parents=True,exist_ok=True)
vectors=typst.compile('paper/Folia-Models.typ',root='.',format='svg')
for name,index in [('architecture',1),('worked-example',3),('malvi-nano-6',4),('melanin-fusion-5',5),('training',6),('epochs',7),('multilingual',11),('context',12),('same-word',13),('palettes',14),('intervals',15),('coverage',18)]:
    (figures/(name+'.svg')).write_bytes(vectors[index])
Path('tmp/pdfs').mkdir(exist_ok=True,parents=True)
Path('tmp/pdfs/english.txt').write_text('\n'.join(pages),encoding='utf8')
