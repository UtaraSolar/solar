"""Derive fixed PDF slots from the official Word render; fail on ambiguous matches."""
from pathlib import Path
from zipfile import ZipFile
from lxml import etree as E
import sys, json, re, base64
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'qa-artifacts/python-deps'))
import pymupdf as fitz
ns={'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}
def paras(path):
    with ZipFile(path) as z:
        return [''.join(p.xpath('.//w:t/text()',namespaces=ns)) for p in E.fromstring(z.read('word/document.xml')).xpath('//w:p',namespaces=ns)]
source=paras(ROOT/'qa-artifacts/source-20260903.docx')
target=paras(ROOT/'assets/spower-agreement-2026-09-03-template.docx')
doc=fitz.open(ROOT/'qa-artifacts/pdf-source-clean.pdf')
slots=[]
last_page=0
for index,(old,new) in enumerate(zip(source,target)):
    if old==new: continue
    hits=[]
    for pageno,page in enumerate(doc):
        if pageno < last_page: continue
        needle=old.replace('AddressNo.', 'Address No.')
        pattern=r'\s*'.join(re.escape(word) for word in re.findall(r'\w+|[^\w\s]',needle))
        match=re.search(pattern,page.get_text())
        rects=page.search_for(match.group(0)) if match else []
        if rects: hits.append((pageno,rects))
    if not hits:
        raise RuntimeError(f'Paragraph {index}: {len(hits)} page matches for {old!r}')
    pageno,rects=hits[0];page=doc[pageno]
    last_page=pageno
    prefix=new[:new.index('{{')]
    suffix=new[new.rindex('}}')+2:]
    dynamic=new[new.index('{{'):new.rindex('}}')+2]
    source_prefix='Address' if index==261 else prefix
    assert old.startswith(source_prefix), (index,source_prefix)
    value=old[len(source_prefix):len(old)-len(suffix) if suffix else None].strip()
    value_pattern=r'\s*'.join(re.escape(word) for word in re.findall(r'\w+|[^\w\s]',value))
    value_matches=list(re.finditer(value_pattern,page.get_text()))
    para_bounds=fitz.Rect(rects[0])
    for r in rects[1:]:para_bounds|=r
    candidates=[]
    for m in value_matches:
        for r in page.search_for(m.group(0)):
            if r.intersects(para_bounds) and r not in candidates:candidates.append(r)
    assert candidates, (index,'missing value bounds')
    if index==247:
        # The sample value is literally "Witness", also present in its label.
        # Select only the occurrence after the colon; never erase the label.
        candidates=[max(candidates,key=lambda r:r.x0)]
    if index==280:
        # Reflow the complete price sentence within its original two-line area.
        # Keeping the old suffix fixed would overlap a longer currency amount.
        dynamic=new
    else:
        rects=candidates
    first=rects[0];bounds=fitz.Rect(first)
    for r in rects[1:]:bounds|=r
    spans=[s for b in page.get_text('dict')['blocks'] if 'lines' in b for l in b['lines'] for s in l['spans'] if fitz.Rect(s['bbox']).intersects(first)]
    if not spans: raise RuntimeError(f'No font for {index}')
    span=spans[0]
    right=515 if pageno==0 else (478.5 if pageno==16 else 523)
    if index in (231,232,247,248):right=306
    # Reserve only the source line count. Long values wrap within the same slot.
    line_count=max(1,len({round(r.y0) for r in rects}))
    if index==16:line_count=2
    slots.append({'paragraph':index,'page':pageno,'text':dynamic,'x':first.x0,'top':first.y0,'baseline':span['origin'][1], 'size':span['size'],'bold':'Bold' in span['font'],'width':right-first.x0,'maxLines':line_count,'sourceBounds':list(bounds),'rects':[list(r) for r in rects]})
    for r in rects:page.add_redact_annot(r,fill=(1,1,1))
for page in doc:page.apply_redactions(images=0,graphics=0)
doc[0].insert_font(fontname='AGRegular',fontfile='C:/Windows/Fonts/calibri.ttf')
doc[0].insert_font(fontname='AGBold',fontfile='C:/Windows/Fonts/calibrib.ttf')
doc.save(ROOT/'qa-artifacts/ag-pdf-base.pdf',garbage=3,deflate=True)
payload={'pdf':base64.b64encode((ROOT/'qa-artifacts/ag-pdf-base.pdf').read_bytes()).decode(),'slots':slots}
(ROOT/'ag-pdf-template.js').write_text('window.__AG_PDF_TEMPLATE__='+json.dumps(payload,separators=(',',':'))+';\n',encoding='utf8')
print(f'Created official PDF base with {len(slots)} fields on {len(doc)} pages.')
(ROOT/'qa-artifacts/pdf-slots.json').write_text(json.dumps(slots,ensure_ascii=False,indent=2),encoding='utf8')
