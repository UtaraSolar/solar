import asyncio,re,sys
from playwright.async_api import async_playwright
src=open('edge.py').read();i=src.index("    async def r(x");j=src.index("    await c.add_init_script")
O='https://spower-tools.pages.dev';OLD=len(sys.argv)>1
exec("async def setup(c):\n"+src[i:j])
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    async def one(lang):
      c=await b.new_context(viewport={'width':1366,'height':1000},service_workers='block',accept_downloads=True)
      if not OLD:await setup(c)
      await c.add_init_script("try{localStorage.setItem('spower:tour:3.0','{\"step\":-1,\"later\":1,\"second\":0,\"done\":false}')}catch{}")
      pg=await c.new_page();e=[];pg.on('pageerror',lambda x:e.append(str(x)[:160]));await pg.goto(O+f'/?lang={lang}#quotation',wait_until='domcontentloaded');await pg.wait_for_timeout(8000);q=next(f for f in pg.frames if '/quotation/' in f.url)
      sel=lambda s,v:q.evaluate("([s,v])=>{const e=document.querySelector(s);if(!e)return 'none '+s;e.value=v;for(const t of['input','change'])e.dispatchEvent(new Event(t,{bubbles:true}))}",[s,v])
      await sel('#sales-promotion','year-end') if lang=='ms' else None
      await q.fill('#name','Contoh Ujian');await q.fill('#address','12 Jalan Contoh');await q.fill('#bill','850');await q.evaluate("document.querySelector('button.primary-action').click()");await q.check('#rebate-enabled');await pg.wait_for_timeout(600)
      if lang=='ms':
        async with pg.expect_download(timeout=60000) as d:await q.evaluate("document.querySelector('[data-action=pdf]').click()")
        await (await d.value).save_as(f'q_{lang}.pdf')
        print('简单版回本字样:',await q.evaluate("[...document.querySelectorAll('.quote-roi span')].map(x=>x.textContent)"))
      await q.evaluate("document.querySelector('#open-full-proposal').click()");await pg.wait_for_timeout(2500)
      ids=await q.evaluate("[...document.querySelectorAll('.proposal-fields select,.proposal-editor select')].map(s=>[s.dataset.proposal||s.id,[...s.options].map(o=>o.value).join()])")
      if lang=='zh':print(ids[:6])
      for use in('residential','commercial'):
        for ln in('quick','detail'):
          n=await q.evaluate("([u,l])=>{const pick=v=>[...document.querySelectorAll('select')].find(s=>[...s.options].map(o=>o.value).join()===v);for(const [s,v] of [[pick('quick,detail'),l],[pick('residential,commercial'),u]]){s.value=v;for(const t of['input','change'])s.dispatchEvent(new Event(t,{bubbles:true}))}for(const [k,v] of [['validity','@14'],['notes','@survey'],['solarWarranty','@15_30'],['inverterWarranty','@10'],['batteryWarranty','@10']]){const s=document.querySelector('#preset-'+k);if(s){s.value=v;for(const t of['input','change'])s.dispatchEvent(new Event(t,{bubbles:true}))}}}",[use,ln]);await pg.wait_for_timeout(1500)
          R=await q.evaluate("(()=>{const P=document.querySelector('#proposal-pages');const over=[...P.querySelectorAll('.qsheet')].map(s=>{const m=s.querySelector('main');return m?m.scrollHeight>m.clientHeight+2||s.scrollWidth>s.clientWidth+2:0});return {n:P.querySelectorAll('.qsheet').length,over,t:[...P.querySelectorAll('.qsheet *')].filter(e=>e.children.length===0||[...e.childNodes].some(n=>n.nodeType===3&&n.data.trim())).map(e=>[...e.childNodes].filter(n=>n.nodeType===3).map(n=>n.data.trim()).join(' ')).filter(Boolean)}})()")
          print(lang,use,ln,'页',R['n'],'溢出',R['over'],e)
          if lang=='ms':
            eng=[t for t in R['t'] if re.search(r'\b(the|and|after|your|with|for|is|our|Monthly|Warranty|Payable|Payment|Site|Approval|from|years?|months?|panels|days)\b',t,re.I)];zh=[t for t in R['t'] if re.search(r'[\u4e00-\u9fff]',t)]
            print('   还有英文:',sorted(set(eng))[:14],'中文:',zh[:5])
            await pg.evaluate("1");h=await q.evaluate("(()=>{const s='<!doctype html><meta charset=utf-8><base href=\"'+location.href+'\"><body style=\"margin:0;background:#888\">'+document.querySelector('#proposal-pages').innerHTML;return s})()")
            open(f'pp_{use}_{ln}.html','w').write(h)
      await c.close()
    for l in('ms','zh','en'):await one(l)
    await b.close()
asyncio.run(main())
