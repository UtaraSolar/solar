# Every text that is ever visible while a tool loads, in each language, on a slow line, for someone who returns (no ?lang in the address).
import sys,os,re;os.environ.setdefault('BASE','https://workshop-beta.spower-tools.pages.dev');sys.path.insert(0,'/home/claude/v249/qa')
from common import *
SAMPLE=r"""(()=>{const S=window.__txt=window.__txt||new Map(),t0=performance.now(),vis=e=>{try{let w=window,x=e;for(;;){if(!x.checkVisibility({opacityProperty:true,visibilityProperty:true,contentVisibilityAuto:true}))return false;const r=x.getBoundingClientRect();if(r.width<2||r.height<2)return false;if(w===w.parent)return true;x=w.frameElement;w=w.parent;if(!x)return true}}catch{return true}};
const run=()=>{const b=document.body;if(!b)return;const w=document.createTreeWalker(b,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){const t=n.data.trim(),p=n.parentElement;if(!t||S.has(t)||p.closest('script,style,template,noscript'))continue;if(vis(p.closest('option')?p.closest('select')||p:p))S.set(t,[Math.round(performance.now()-t0),(p.closest('[id]')?.id||'')+'/'+p.tagName+'.'+String(p.className?.baseVal??p.className).slice(0,40)])}
for(const e of b.querySelectorAll('[title],[aria-label],[placeholder],input[value]'))for(const k of['title','aria-label','placeholder']){const v=e.getAttribute(k);if(v&&!S.has('@'+v)&&vis(e))S.set('@'+v,[Math.round(performance.now()-t0),(e.id||'')+'/'+e.tagName])}};setInterval(run,60)})()"""
EN=re.compile(r"\b(the|and|your|you|with|for|is|are|from|loading|please|this|to|of|save|open|close|select|choose|back|month|year|price|next|preparing|unable|sign in)\b",re.I)
MS=re.compile(r"\b(dan|yang|untuk|anda|dengan|sila|memuatkan|menyediakan|bulan|tahun|harga|ialah|ini|tidak|buka|tutup|pilih|kembali|log masuk)\b",re.I)
OKZH={'中文','@中文','简体中文','华语','中'}
def wrong(l,t):
  cj=re.search('[一-龥]',t)
  if l!='zh':
    if cj:return t.strip('@') not in OKZH
    n=len(set(x.lower() for x in (EN if l=='ms' else MS).findall(t)));return n>=(2 if l=='ms' else 2) or n>=1 and len(t.split())<=5
  return not cj and t.strip('@')[:1].isupper() and len(t.split())>=2 or not cj and (len(set(x.lower() for x in EN.findall(t)))>=2 or len(set(x.lower() for x in MS.findall(t)))>=2)
TABS=(sys.argv[1] if len(sys.argv)>1 else ',quotation,agreement,instalment,roi,energy').split(',')
with sync_playwright() as p:
  for l in('ms','en','zh'):
    b,c=ctx(p,'chromium',viewport={'width':1300,'height':900},locale={'ms':'ms-MY','en':'en-GB','zh':'zh-CN'}[l] if os.environ.get('AUTO') else 'en-GB' if l!='en' else 'zh-CN');c.add_init_script("try{localStorage.setItem('spower:tour:3.0',JSON.stringify({done:true}))}catch{}")
    os.environ.get('AUTO') or c.add_init_script("try{localStorage.setItem('workshop-lang','%s');localStorage.setItem('spower-quote-ui-language','%s')}catch{}"%(l,l));told=set();print('#####',l)
    c.add_init_script(SAMPLE)
    for t in TABS:
      g=c.new_page();s=c.new_cdp_session(g);s.send('Network.enable');s.send('Network.setCacheDisabled',{'cacheDisabled':True});s.send('Network.emulateNetworkConditions',{'offline':False,'latency':350,'downloadThroughput':400000,'uploadThroughput':200000})
      g.goto(BASE+'/'+('#'+t if t else ''),wait_until='commit');g.wait_for_timeout(15000)
      print('##',l,t or 'home',g.evaluate("()=>location.hash+' '+document.documentElement.lang"))
      for f in g.frames:
        try:v=f.evaluate("()=>[...(window.__txt||[])]")
        except Exception:continue
        bad=[(x[0][:110],x[1]) for x in v if wrong(l,x[0]) and x[0] not in told];told.update(x[0] for x in v)
        print('  ',f.url.replace(BASE,'')[:70],len(v),*(f'\n      {m[0]}ms {m[1]} :: {x}' for x,m in bad[:40]))
      g.close()
    b.close()
