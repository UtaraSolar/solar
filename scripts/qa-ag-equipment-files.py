"""Read-only checks of fictitious model-selection exports and Word rendering."""
from pathlib import Path
from zipfile import ZipFile
import sys
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT.parent / 'ag-pagination/qa-artifacts/python-deps'))
import pymupdf as fitz
from PIL import Image, ImageDraw

out = ROOT / 'qa-artifacts'
with ZipFile(out/'standalone-models-1440.docx') as desktop, ZipFile(out/'standalone-models-390.docx') as mobile, ZipFile(out/'standalone-1440.docx') as standard:
    assert desktop.namelist() == mobile.namelist() == standard.namelist()
    for name in desktop.namelist():
        assert desktop.read(name) == mobile.read(name), f'Device drift: {name}'
        if name.startswith('word/') and name.endswith('.xml'):
            # Only text values may differ. Compare every structural/style node.
            a, b = ET.fromstring(desktop.read(name)), ET.fromstring(standard.read(name))
            for root in (a,b):
                for node in root.iter('{http://schemas.openxmlformats.org/wordprocessingml/2006/main}t'):
                    node.text = ''
            assert ET.tostring(a) == ET.tostring(b), f'Changed formatting: {name}'
        else:
            assert desktop.read(name) == standard.read(name), f'Changed package part: {name}'

doc = fitz.open(out/'standalone-models-word.pdf')
assert len(doc) == 18, f'Unexpected normal-case pages: {len(doc)}'
text = '\n'.join(page.get_text() for page in doc)
assert '2 UNIT' in text, 'Battery UNIT missing from rendered Word'
for width in (1440,390):
    exported=fitz.open(out/f'standalone-models-{width}.pdf')
    assert len(exported)==18
    assert '2 UNIT' in '\n'.join(p.get_text() for p in exported), 'Battery UNIT missing from PDF'
for model in ('Trina TSM-NEG21C.20', 'DEYE SUN-125K-SG02HP3-EU-GM10', 'PowerBrick Plus'):
    assert model in text, f'Missing rendered model: {model}'
folder = out/'inspect-models';folder.mkdir(exist_ok=True)
for i,page in enumerate(doc):
    assert page.get_text().strip(), f'Blank page: {i+1}'
    page.get_pixmap(matrix=fitz.Matrix(1.5,1.5)).save(folder/f'page-{i+1:02}.png')
for group in range(3):
    sheet = Image.new('RGB',(1785,1740),'#ccc')
    for k in range(6):
        i=group*6+k
        im=Image.open(folder/f'page-{i+1:02}.png');im.thumbnail((595,842))
        x=k%3*595;y=k//3*870;sheet.paste(im,(x,y))
        ImageDraw.Draw(sheet).text((x+8,y+846),f'Word / selected models / page {i+1}',fill='black')
    sheet.save(out/f'models-all-{group+1}.png')
print('PASS: chosen models rendered by Word; 18 pages; all DOCX formatting nodes unchanged; desktop/mobile packages identical.')
