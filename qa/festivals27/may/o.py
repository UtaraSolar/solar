exec(open('/tmp/w3/h1.py').read())
STEP="""(()=>{let q=[],id=0;window.requestAnimationFrame=f=>{q.push([++id,f]);return id};window.cancelAnimationFrame=i=>{q=q.filter(x=>x[0]!==i)};window.__step=t=>{const a=q;q=[];for(const[,f]of a)try{f(t)}catch(e){console.error('RAF '+e.message+e.stack)}}})()"""
async def main():
  async with async_playwright() as p:
    b=await chrome(p);errs=[]
    for s in('haji','wesak'):
      for w,h,l,tag in((1360,765,'zh','d'),(390,844,'ms','m')):
        c=await ctx(b,w,h);await c.add_init_script(STEP);g=await c.new_page();g.on('pageerror',lambda e:errs.append(str(e)[:200]));g.on('console',lambda m:errs.append(m.text[:300]) if 'RAF' in m.text else None)
        await g.goto(B+f'/?previewSeason={s}&lang={l}',wait_until='domcontentloaded');await g.wait_for_timeout(1500);await g.evaluate("__step(1000)")
        for t in(.6,1.05,1.7,5.0):
          await g.evaluate(f"__step({1000+t*1000});for(const a of document.getAnimations()){{a.pause();a.currentTime={t*1000}}}");await g.wait_for_timeout(50);await g.screenshot(path=f'/tmp/w3/o_{s}_{tag}_{t}.jpg',type='jpeg',quality=80)
        await c.close()
      # tools and the small picture for the theme button
      c=await ctx(b,1180,900);g=await c.new_page();g.on('pageerror',lambda e:errs.append(str(e)[:200]))
      for tl in():
        await g.goto(B+f'/?lang=zh&previewSeason={s}#{tl}');await g.reload();await g.wait_for_timeout(6000);await g.screenshot(path=f'/tmp/w3/t_{s}_{tl}.png',clip={'x':0,'y':0,'width':1180,'height':520})
      await c.close()
    print(errs);await b.close()
asyncio.run(main())
