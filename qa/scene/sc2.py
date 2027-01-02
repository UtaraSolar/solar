import asyncio,shot,sys
from playwright.async_api import async_playwright
from PIL import Image
from perf import I
A=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=A);o=Image.new('RGB',(1800,1520))
    for i,(s,t) in enumerate((('original','2027-01-12T12:30:00+08:00'),('countdown','2026-12-28T15:00:00+08:00'),('countdown','2026-12-31T21:00:00+08:00'))):
      c=await b.new_context(viewport={'width':1600,'height':900},service_workers='block');await c.add_init_script(I+";localStorage.setItem('mochi-off','1')");await shot.patch(c);g=await c.new_page();e=[];g.on('pageerror',lambda x:e.append(str(x)[:200]));g.on('console',lambda m:e.append(m.text[:200]) if 'GL' in m.text or 'shader' in m.text else None)
      d=int(__import__('datetime').datetime.fromisoformat(t).timestamp()*1000);await c.add_init_script("{const D=Date,o=%d-D.now();window.Date=class extends D{constructor(...a){a.length?super(...a):super(D.now()+o)}static now(){return D.now()+o}}}"%d)
      await g.goto(shot.O+'/?lang=zh&previewSeason='+s);await g.wait_for_timeout(1500);await g.keyboard.press('Escape');await g.wait_for_function("!document.documentElement.classList.contains('brand-opening-active')",timeout=30000);await g.wait_for_timeout(4300)
      print(s,t,await g.evaluate("[document.documentElement.classList.contains('scene-live'),!!document.querySelector('.scene-live-art'),document.querySelector('.scene-lines')?.innerText,document.querySelector('.scene-lines')?.hidden]"),e[:3],flush=True)
      await g.screenshot(path=f'S{i}.jpg',type='jpeg',quality=92);o.paste(Image.open(f'S{i}.jpg').resize((896,504)),(i%2*900,i//2*508));
      if True:
        for k in range(3):
          await (await g.query_selector('#vscene')).screenshot(path=f'V{i}{k}.png');await g.wait_for_timeout(900)
      if i<2:
        for q,h in enumerate(('quotation','roi','credit','ag')):
          await g.evaluate("h=>location.hash=h",h);await g.wait_for_timeout(5000);await g.screenshot(path=f'W{i}{q}.jpg',type='jpeg')
      await c.close()
    v=Image.new('RGB',(1300,2150));y=0
    for i in(0,1,2):
      for k in(range(3) if i==1 else [1]):
        im=Image.open(f'V{i}{k}.png').convert('RGB');v.paste(im,(0,y));y+=im.height+4
    v.crop((0,0,1300,y)).save('V.jpg',quality=92)
    w=Image.new('RGB',(1600,1800));[w.paste(Image.open(f'W{i}{q}.jpg').resize((800,450)),(q%2*800,(i*2+q//2)*450)) for i in(0,1) for q in range(4)];w.save('W.jpg');await b.close()
if __name__=='__main__':asyncio.run(main())
