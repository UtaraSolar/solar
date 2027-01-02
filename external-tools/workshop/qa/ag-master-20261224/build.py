# Adds the customer's authorisation sentence to both agreement masters (Word and PDF).
# Usage: build.py <dir with live files> <out dir>
import sys,re,json,base64,zipfile,io,pymupdf
src,out=sys.argv[1:3]
TEXT="By signing above, I, the Customer, authorize Sun Power Industries Sdn. Bhd. to collect and use my personal information and supporting documents to prepare and submit my solar PV application on my behalf."
P=250;REV='2026-12-24'
# Word: fill the empty paragraph 250, so no paragraph number moves
s=open(f'{src}/ag-template-20261112.js').read()
b=base64.b64decode(re.search(r'__TPL_B64__="([^"]+)"',s)[1])
zi=zipfile.ZipFile(io.BytesIO(b));buf=io.BytesIO();zo=zipfile.ZipFile(buf,'w',zipfile.ZIP_DEFLATED)
for i in zi.infolist():
  d=zi.read(i.filename)
  if i.filename=='word/document.xml':
    x=d.decode();m=list(re.finditer(r'<w:p[ >].*?</w:p>',x,flags=re.S))[P];p=m[0];assert '<w:t' not in p
    q=p.replace('<w:pPr>','<w:pPr><w:spacing w:after="0" w:line="240" w:lineRule="auto"/>',1)
    q=q[:-6]+'<w:r><w:rPr><w:lang w:val="en-US"/></w:rPr><w:t>'+TEXT+'</w:t></w:r></w:p>'
    x=x[:m.start()]+q+x[m.end():];assert len(re.findall(r'<w:p[ >]',x))==len(re.findall(r'<w:p[ >]',d.decode()));d=x.encode()
  zo.writestr(i,d)
zo.close();b2=buf.getvalue();open(f'{out}/master.docx','wb').write(b2)
s2=s.replace(re.search(r'__TPL_B64__="([^"]+)"',s)[1],base64.b64encode(b2).decode()).replace('AGTemplateRevision="2026-11-12"',f'AGTemplateRevision="{REV}"');assert REV in s2
open(f'{out}/ag-template-20261224.js','w').write(s2)
# PDF: page 16, with the full Calibri already inside the file
s=open(f'{src}/ag-pdf-template-20261112.js').read();i=s.index('=')+1;tail=s[len(s.rstrip().rstrip(';')):];t=json.loads(s[i:].rstrip().rstrip(';'))
d=pymupdf.open(stream=base64.b64decode(t['pdf']));pg=d[15]
xo=lambda x,k:int(re.search(k+r'\s*\[?\s*(\d+)',d.xref_object(x))[1])
f0=next(f[0] for f in d[0].get_fonts() if f[4]=='AGRegular')
font=pymupdf.Font(fontbuffer=d.xref_stream(xo(xo(xo(f0,'DescendantFonts'),'FontDescriptor'),'FontFile2')))
W,S,L=451.2,12,14.64;lines=[];l=''
for w in TEXT.split():
  q=(l+' '+w).strip()
  if font.text_length(q,S)>W:lines.append(l);l=w
  else:l=q
lines.append(l);print(lines)
hexs=lambda q:''.join('%04X'%font.has_glyph(ord(c)) for c in q)
ops=['\nq BT 0 g /AGRegular 12 Tf']
for n,q in enumerate(lines):
  gap=0 if n==len(lines)-1 else (W-font.text_length(q,S))/q.count(' ')
  y=841.92-(654.46+n*L);parts=q.split(' ')
  tj=' '.join(f'<{hexs(a+(" " if k<len(parts)-1 else ""))}>'+(f' {-gap/S*1000:.2f}' if k<len(parts)-1 and gap else '') for k,a in enumerate(parts))
  ops.append(f'1 0 0 1 72.024 {y:.2f} Tm [{tj}] TJ')
ops.append('ET Q\n')
x=d.get_new_xref();d.update_object(x,'<<>>');d.update_stream(x,'\n'.join(ops).encode())
d.xref_set_key(pg.xref,'Contents','['+' '.join(f'{c} 0 R' for c in pg.get_contents()+[x])+']')
d.xref_set_key(pg.xref,'Resources/Font/AGRegular',f'{f0} 0 R')
pdf=d.tobytes(garbage=0,deflate=True);open(f'{out}/master.pdf','wb').write(pdf)
t['pdf']=base64.b64encode(pdf).decode()
open(f'{out}/ag-pdf-template-20261224.js','w').write(s[:i]+json.dumps(t,separators=(',',':'),ensure_ascii=False)+';')
