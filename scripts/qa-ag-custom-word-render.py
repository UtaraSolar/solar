from pathlib import Path
import sys,json,math
sys.path.insert(0,str(Path(__file__).resolve().parents[2]/'ag-pagination/qa-artifacts/python-deps'))
import pymupdf as fitz
from PIL import Image,ImageDraw
out=Path(__file__).resolve().parents[1]/'qa-artifacts'
base=fitz.open(out/'master-custom-unchanged.pdf');report=[]
for name in ('unchanged','short','long','multiline','deleted','all'):
    doc=fitz.open(out/f'master-custom-{name}.pdf')
    blank=[i+1 for i,p in enumerate(doc) if not p.get_text().strip()]
    assert not blank, f'{name}: blank pages {blank}'
    text=' '.join(' '.join(p.get_text() for p in doc).split())
    if name=='short':assert 'QA review note.' in text
    if name=='long':assert text.count('QA layout verification sentence.')==35 and 'QA table note.' in text
    if name=='multiline':assert 'QA line two & <check>' in text
    same=[i+1 for i,p in enumerate(doc) if i<len(base) and p.get_pixmap().samples==base[i].get_pixmap().samples]
    for group in range(math.ceil(len(doc)/6)):
        sheet=Image.new('RGB',(1785,1740),'#ddd')
        for k in range(6):
            i=group*6+k
            if i>=len(doc):break
            pix=doc[i].get_pixmap(alpha=False);im=Image.frombytes('RGB',(pix.width,pix.height),pix.samples);im.thumbnail((595,842))
            x=k%3*595;y=k//3*870;sheet.paste(im,(x,y));ImageDraw.Draw(sheet).text((x+8,y+847),f'{name} / page {i+1}',fill='black')
        sheet.save(out/f'master-{name}-sheet-{group+1}.png')
    report.append({'fixture':name,'pages':len(doc),'blank':blank,'same_pages':same})
print(json.dumps(report))
