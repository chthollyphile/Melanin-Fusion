from pathlib import Path
import typst
from pypdf import PdfReader
import re
# Compile the English manuscript and check the embedded text before visual review.
path=Path('output/pdf/Folia-Models.pdf')
path.parent.mkdir(parents=True,exist_ok=True)
try:typst.compile('paper/Folia-Models.typ',output=str(path))
except typst.TypstError as problem:raise SystemExit(problem.diagnostic)
pages=[p.extract_text() for p in PdfReader(path).pages]
print('Pages',len(pages))
for i,page in enumerate(pages):
    print(i+1,len(page),page[:35].replace('\n',' '),page[-50:].replace('\n',' '))
assert len(pages)==10 and not re.search('[一-鿿]',''.join(pages))
figures=Path('output/figures')
figures.mkdir(parents=True,exist_ok=True)
vectors=typst.compile('paper/Folia-Models.typ',format='svg')
for name,index in [('architecture',1),('worked-example',3),('malvi-nano-6',4),('melanin-fusion-5',5)]:
    (figures/(name+'.svg')).write_bytes(vectors[index])
Path('tmp/pdfs').mkdir(exist_ok=True,parents=True)
Path('tmp/pdfs/english.txt').write_text('\n'.join(pages),encoding='utf8')
