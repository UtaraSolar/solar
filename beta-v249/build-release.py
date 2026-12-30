# Production package: today's quotation centre on top of the production originals (rel/orig). Nothing older from Beta.
import os,shutil,re
B='/home/claude/v249/';O=B+'out/release/';P=B+'rel/orig/';shutil.rmtree(O,ignore_errors=True)
def put(src,to):os.makedirs(os.path.dirname(O+to),exist_ok=True);shutil.copy(src,O+to)
for f in ['app.js','customer-pdf.mjs','carry-buttons.mjs','workbench.html','price-ui.mjs','quote-tools.mjs']:put(B+'out/prod/quotation/'+f,'quotation/'+f)
for f in ['company-new.mjs','quote-ui.css','quote-ui.mjs','name-mark.mjs','quote-scene.mjs','prices.mjs','prices.css','price.css','sales-guide.mjs','sales-guide.css','bm.mjs']:put(B+'out/beta/quotation/'+f,'quotation/'+f)
for f in os.listdir(B+'out/beta/quotation/company'):put(B+'out/beta/quotation/company/'+f,'quotation/company/'+f)
w=O+'quotation/workbench.html';h=open(w).read();x='<link rel="stylesheet" href="quote-ui.css?v=11">';assert h.count(x)==1;open(w,'w').write(h.replace(x,'<link rel="stylesheet" href="price.css">'+x))
put(B+'out/prod/tool-workshop.mjs','tool-workshop.mjs')
for f in ['index.html','app.js','split-pay.mjs','split-pay.css']:put(B+'out/beta/instalment/'+f,'instalment/'+f)
for f in ['index.html','system/system-admin.mjs','system/system-admin.css','system/names.mjs']:put(B+'out/beta/admin/'+f,'admin/'+f)
a=open(B+'out/beta/account.mjs').read();assert a.count('SPOWER　/　BETA')==1;open(O+'account.mjs','w').write(a.replace('SPOWER　/　BETA','SPOWER　/　3.1'))
c=open(P+'carry.mjs').read()
for x,y in [("const LABELS={","const LABELS={'split-price':()=>say('系统价钱（两张卡）','System price (two cards)','Harga sistem (dua kad)'),"),("add('amount',plain(d.price-deposit(d.price)));return","add('amount',plain(d.price-deposit(d.price)));add('split-price',plain(d.price));return"),("credit:{amount:'30,000'}","credit:{amount:'30,000','split-price':'30,000'}")]:
    assert c.count(x)==1,x;c=c.replace(x,y)
h="if(tool==='credit')hints.push(";assert c.count(h)==1;c=c.replace(h,"""if(tool==='roi'&&d.roi<d.price)hints.push(say('已先扣 SuRIA 回扣 '+rm(d.price-d.roi)+'，跟报价的回本年数一样。','After the SuRIA rebate of '+rm(d.price-d.roi)+', same as the quotation.','Selepas rebat SuRIA '+rm(d.price-d.roi)+', sama seperti sebut harga.'));
  """+h)
open(O+'carry.mjs','w').write(c)
h=open('/home/claude/perf/new/_headers').read();x='https://spower-sales-names.weiqianchan33.workers.dev ';assert h.count(x)==1
open(B+'_headers.release','w').write(h.replace(x,x+'https://spower-sales-names-beta.weiqianchan33.workers.dev '))
