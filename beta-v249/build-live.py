# Production package: V24.9 prices, commission and the lowest selling price on the present production screen. Nothing else from Beta.
import re,os,shutil,importlib.util
B='/home/claude/v249/';L=B+'live/';O=B+'out/live/'
sp=importlib.util.spec_from_file_location('b',B+'build.py');b=importlib.util.module_from_spec(sp);sp.loader.exec_module(b)
shutil.rmtree(O,ignore_errors=True);o=O+'quotation/';os.makedirs(o)
b.app(L+'quotation/app.js').w(o+'app.js');b.pdf(L+'quotation/customer-pdf.mjs').w(o+'customer-pdf.mjs');b.carry(L+'quotation/carry-buttons.mjs').w(o+'carry-buttons.mjs')
h=b.html(L+'quotation/workbench.html');n0=len(h.t)
h.t=re.sub(r'<link rel="stylesheet" href="quote-ui\.css[^>]*>','<link rel="stylesheet" href="price.css?v=249">',h.t);h.t=re.sub(r'<script type="module" src="quote-ui\.mjs[^>]*></script>','',h.t);assert 'quote-ui' not in h.t;h.w(o+'workbench.html')
b.shell(L+'tool-workshop.mjs').w(O+'tool-workshop.mjs')
shutil.copy(B+'new/price-ui.mjs',o+'price-ui.mjs');shutil.copy(B+'out/beta/quotation/price.css',o+'price.css')
a=open(L+'account.mjs').read();t=open(B+'out/beta/account.mjs').read();i=t.index(' window.readSalesPrice=');j=t.index(' function shareName()',i)
x=' function shareName()';assert a.count(x)==1;open(O+'account.mjs','w').write(a.replace(x,t[i:j].rstrip()+'\n\n'+x))
print(sorted(os.path.relpath(os.path.join(d,f),O) for d,_,fs in os.walk(O) for f in fs))
