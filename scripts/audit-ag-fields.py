"""Compare every highlighted source paragraph with the shipped AG slot map."""
from pathlib import Path
from zipfile import ZipFile
from lxml import etree as E
import json

ROOT = Path(__file__).resolve().parents[1]
NS = {'w': 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}

def paragraphs(path):
    with ZipFile(path) as z:
        return E.fromstring(z.read('word/document.xml')).xpath('//w:p', namespaces=NS)

source = paragraphs(ROOT / 'qa-artifacts/source-20260903.docx')
template = paragraphs(ROOT / 'assets/spower-agreement-2026-09-03-template.docx')
assert len(source) == len(template)
report = []
for index, (a, b) in enumerate(zip(source, template)):
    text = ''.join(a.xpath('.//w:t/text()', namespaces=NS))
    target = ''.join(b.xpath('.//w:t/text()', namespaces=NS))
    highlights = [''.join(r.xpath('.//w:t/text()', namespaces=NS)) for r in a.xpath('.//w:r[w:rPr/w:highlight]', namespaces=NS)]
    if any(x.strip() for x in highlights):
        assert '{{' in target, f'Unmapped yellow field at paragraph {index}'
    if text != target:
        assert '{{' in target, f'Unexpected text edit at paragraph {index}'
        report.append({'paragraph': index, 'source': text, 'template': target, 'yellow': any(x.strip() for x in highlights)})
print(json.dumps(report, ensure_ascii=True, indent=2))
print(f'PASS: {len(report)} mapped paragraphs; all yellow text has an input mapping.')
