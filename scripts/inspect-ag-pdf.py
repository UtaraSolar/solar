from pathlib import Path
import sys,json
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'qa-artifacts/python-deps'))
import pymupdf as fitz
from PIL import Image,ImageDraw
doc=fitz.open(ROOT/'qa-artifacts/pdf-export-qa.pdf')
out=ROOT/'qa-artifacts/pdf-export-render'
out.mkdir(exist_ok=True)
texts=[]
sheet=Image.new('RGB',(900,6*440),'#aaa')
for i,p in enumerate(doc):
    text=p.get_text();texts.append(text)
    p.get_pixmap(matrix=fitz.Matrix(1.5,1.5)).save(out/f'page-{i+1:02}.png')
    thumb=Image.open(out/f'page-{i+1:02}.png').convert('RGB');thumb.thumbnail((290,410))
    x=(i%3)*300;y=(i//3)*440
    sheet.paste(thumb,(x,y));ImageDraw.Draw(sheet).text((x+5,y+413),f'Page {i+1}',fill='black')
sheet.save(out/'contact.png')
joined='\n'.join(texts)
values=json.loads((ROOT/'qa-artifacts/pdf-export-values.json').read_text())
for key,value in values.items():
    assert ' '.join(value.split()) in ' '.join(joined.split()),f'Missing value: {key}'
for bad in ['Txx Kxx Txx','012835-07-2367','SP2609.000','{{','Dyness 16.076 kWh PowerBrick SC']:
    assert bad not in joined,f'Stale source value: {bad}'
(out/'text.txt').write_text(joined,encoding='utf8')
print('PASS: all input values present; 18 pages rendered; no tested source values remain.')
desktop=fitz.open(ROOT/'qa-artifacts/browser-pdf-1440.pdf')
mobile=fitz.open(ROOT/'qa-artifacts/browser-pdf-390.pdf')
assert len(desktop)==len(mobile)==18
for a,b in zip(desktop,mobile):
    assert a.get_pixmap().samples==b.get_pixmap().samples,f'Desktop/mobile mismatch page {a.number+1}'
print('PASS: desktop and mobile exported PDF pages are pixel-identical.')
