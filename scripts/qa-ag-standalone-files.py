from pathlib import Path
from zipfile import ZipFile
import sys, re, hashlib, json
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT.parent/'ag-pagination/qa-artifacts/python-deps'))
import pymupdf as fitz
from PIL import Image, ImageDraw
out=ROOT/'qa-artifacts'
desktop=fitz.open(out/'standalone-1440.pdf')
mobile=fitz.open(out/'standalone-390.pdf')
word=fitz.open(out/'standalone-word-render.pdf')
assert len(desktop)==len(mobile)==len(word)==18
for i in range(18):
    assert desktop[i].get_pixmap().samples==mobile[i].get_pixmap().samples, f'Mobile drift p{i+1}'
with ZipFile(out/'standalone-1440.docx') as a,ZipFile(out/'standalone-390.docx') as b:
    assert a.namelist()==b.namelist()
    assert all(a.read(n)==b.read(n) for n in a.namelist()),'DOCX differs across devices'
    for n in a.namelist():
        if n.startswith('word/') and n.endswith('.xml'):
            xml=a.read(n).decode()
            assert '{{' not in xml and '<w:highlight' not in xml
    # Original package structures are untouched; only mapped values/highlights change.
    with ZipFile(ROOT/'assets/spower-agreement-2026-09-03-template.docx') as template:
        for n in template.namelist():
            if not n.startswith('word/') or not n.endswith('.xml'):
                assert a.read(n)==template.read(n),f'Unexpected package change {n}'
            elif '{{' not in template.read(n).decode() and '<w:highlight' not in template.read(n).decode():
                assert a.read(n)==template.read(n),f'Unexpected XML change {n}'
for label,doc in [('pdf',desktop),('word',word)]:
    folder=out/('inspect-'+label);folder.mkdir(exist_ok=True)
    for i,p in enumerate(doc):p.get_pixmap(matrix=fitz.Matrix(1,1)).save(folder/f'page-{i+1:02}.png')
    for group in range(3):
        sheet=Image.new('RGB',(3*595,2*870),'#ccc')
        for k in range(6):
            i=group*6+k;im=Image.open(folder/f'page-{i+1:02}.png');im.thumbnail((595,842));x=k%3*595;y=k//3*870;sheet.paste(im,(x,y));ImageDraw.Draw(sheet).text((x+8,y+846),f'{label} page {i+1}',fill='black')
        sheet.save(out/f'{label}-all-{group+1}.png')
print('PASS: Word and PDF 18 pages; desktop/mobile PDF pixels and all Word package parts identical; no placeholders/highlights; original non-field package parts unchanged.')
