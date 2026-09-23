from pathlib import Path
from zipfile import ZipFile
import sys,re
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT.parent/'ag-pagination/qa-artifacts/python-deps'))
import pymupdf as fitz
from PIL import Image,ImageDraw
out=ROOT/'qa-artifacts'
tags=['1440-cn-blank','390-en-blank','1440-en-invoice','390-cn-invoice']
docs=[fitz.open(out/f'browser-pdf-{tag}.pdf') for tag in tags]
assert all(len(d)==18 for d in docs)
for page in range(18):
    assert docs[0][page].get_pixmap().samples==docs[1][page].get_pixmap().samples, f'Language/device changed page {page+1}'
    if page:
        for doc in docs[2:]:assert doc[page].get_pixmap().samples==docs[0][page].get_pixmap().samples, f'Invoice changed unrelated page {page+1}'
for tag in tags:
    with ZipFile(out/f'browser-word-{tag}.docx') as z:xml=z.read('word/document.xml').decode()
    assert '{{' not in xml and '<w:highlight' not in xml
    if 'blank' in tag:assert 'SP2609' not in xml and 'QT2607' not in xml
    else:assert ('SP2609/001' if tag.startswith('1440') else 'SP2609.002') in xml
word=fitz.open(out/'word-blank-render.pdf')
assert len(word)==18
sheet=Image.new('RGB',(900,6*430),'#bbb')
for i,page in enumerate(docs[0]):
    pix=page.get_pixmap(matrix=fitz.Matrix(1,1));p=out/f'blank-page-{i+1:02}.png';pix.save(p)
    im=Image.open(p);im.thumbnail((290,405));x=i%3*300;y=i//3*430;sheet.paste(im,(x,y));ImageDraw.Draw(sheet).text((x+5,y+407),str(i+1),fill='black')
sheet.save(out/'blank-contact.png')
word[0].get_pixmap(matrix=fitz.Matrix(1.4,1.4)).save(out/'word-cover.png')
print('PASS: blank invoice preserved; 18 pages; desktop/mobile identical; other 17 PDF pages unchanged; Word placeholders/highlights absent.')
