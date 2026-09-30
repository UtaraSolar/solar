"""Read-only output inspection and QA renders; does not modify company templates."""
from pathlib import Path
import sys, json
sys.path.insert(0,str(Path(__file__).resolve().parents[2]/'ag-pagination/qa-artifacts/python-deps'))
import fitz
base=Path(__file__).resolve().parents[1]/'qa-artifacts/commercial-ag'
report=[]
for name in ['sample-1440.pdf','sample-390.pdf','full-1440.pdf','full-390.pdf','sample-word.pdf','full-word.pdf']:
    doc=fitz.open(base/name)
    text='\n'.join(p.get_text() for p in doc)
    needles=['SG15T-CN','Number of Inverters','Rapid Shutdown Device (RSD)','11 UNIT','1980'] if name.startswith('sample') else ['SG15T-CN','SUN-12K-SG05LP3-EU-SM2','QA PCS MODEL','SBDU200','QA-RSD-01','11 UNIT','1980','QA additional monitoring device']
    missing=[n for n in needles if n not in text]
    assert not missing,(name,missing)
    assert 'xxxxx' not in text
    outside=[]
    for i,p in enumerate(doc):
        for word in p.get_text('words'):
            if word[0]<0 or word[1]<0 or word[2]>p.rect.width+1 or word[3]>p.rect.height+1:outside.append([i+1,word[4]])
        if 'SG15T-CN' in p.get_text() or 'QA-RSD-01' in p.get_text():
            p.get_pixmap(matrix=fitz.Matrix(1.5,1.5)).save(base/(name.removesuffix('.pdf')+'-p'+str(i+1)+'.png'))
    report.append({'file':name,'pages':len(doc),'missing':missing,'outside':outside})
    # Entire document contact sheet for detecting pagination gaps.
    if name in ['full-word.pdf','full-1440.pdf']:
        from PIL import Image,ImageDraw
        for offset in range(0,len(doc),9):
            sheet=Image.new('RGB',(900,3*460),'#888888');draw=ImageDraw.Draw(sheet)
            for j in range(offset,min(offset+9,len(doc))):
                pix=doc[j].get_pixmap(matrix=fitz.Matrix(.48,.48));im=Image.frombytes('RGB',[pix.width,pix.height],pix.samples)
                x=(j-offset)%3*300;y=(j-offset)//3*460
                sheet.paste(im,(x,y+20));draw.text((x+8,y+4),str(j+1),fill='black')
            sheet.save(base/(name.removesuffix('.pdf')+'-sheet-'+str(offset)+'.png'))
for prefix in ['sample','full']:
    a=fitz.open(base/(prefix+'-1440.pdf'));b=fitz.open(base/(prefix+'-390.pdf'))
    assert len(a)==len(b)
    assert all(pa.get_pixmap().samples==pb.get_pixmap().samples for pa,pb in zip(a,b)),prefix+' desktop/mobile differs'
(base/'pdf-inspection.json').write_text(json.dumps(report,indent=2),encoding='utf-8')
print(json.dumps(report,indent=2))
