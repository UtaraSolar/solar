"""Inspect actual browser downloads, using fictional QA data only."""
from pathlib import Path
import sys, re, json, hashlib, zipfile, xml.etree.ElementTree as ET
sys.path.insert(0,str(Path(__file__).resolve().parents[2]/'ag-pagination/qa-artifacts/python-deps'))
import pymupdf as fitz
from PIL import Image, ImageDraw
pdf_path=Path(sys.argv[1]); word_path=Path(sys.argv[2]); label=sys.argv[3]
out=Path(__file__).resolve().parents[1]/'qa-artifacts'/('free-pdf-'+label)
out.mkdir(parents=True,exist_ok=True)
doc=fitz.open(pdf_path)
normalize=lambda s: re.sub(r'\s+','',s).replace('\u00ad','')
text='\n'.join(re.sub(r'(?m)^\d+ / \d+\s*$','',p.get_text(sort=True)) for p in doc)
with zipfile.ZipFile(word_path) as z:
    root=ET.fromstring(z.read('word/document.xml'))
ns={'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}
paragraphs=[''.join(t.text or '' for t in p.findall('.//w:t',ns)) for p in root.findall('.//w:p',ns)]
# Some signing-table columns interleave in spatial extraction, so check both orders.
raw_text='\n'.join(re.sub(r'(?m)^\d+ / \d+\s*$','',p.get_text()) for p in doc)
missing=[{'paragraph':i+1,'text':s[:160]} for i,s in enumerate(paragraphs) if normalize(s) and normalize(s) not in normalize(text) and normalize(s) not in normalize(raw_text)]
outside=[]
for i,p in enumerate(doc):
    for b in p.get_text('dict')['blocks']:
        for line in b.get('lines',[]):
            for s in line['spans']:
                x0,y0,x1,y1=s['bbox']
                if s['text'].strip() and (x0<0 or y0<0 or x1>p.rect.width+1 or y1>p.rect.height+1):outside.append([i+1,s['text'][:60]])
    pix=p.get_pixmap(matrix=fitz.Matrix(1.3,1.3),alpha=False)
    pix.save(str(out/f'page-{i+1:02}.png'))
for start in range(0,len(doc),6):
    sheet=Image.new('RGB',(1785,1740),'#ddd')
    for j in range(start,min(start+6,len(doc))):
        im=Image.open(out/f'page-{j+1:02}.png');im.thumbnail((595,842));k=j-start;x=k%3*595;y=k//3*870
        sheet.paste(im,(x,y));ImageDraw.Draw(sheet).text((x+8,y+847),f'{label} page {j+1}',fill='black')
    sheet.save(out/f'sheet-{start//6+1}.png')
report={'pages':len(doc),'missing_paragraphs':missing,'outside_page':outside,'sha256':hashlib.sha256(pdf_path.read_bytes()).hexdigest()}
(out/'report.json').write_text(json.dumps(report,indent=2),encoding='utf8')
print(json.dumps(report))
assert not missing and not outside
