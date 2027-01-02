exec(open('/tmp/w3/h1.py').read())
async def main():
  async with async_playwright() as p:
    b=await chrome(p);errs=[]
    for s in('haji','wesak'):
      for w,h,l in((1440,820,'zh'),(390,844,'ms')):
        c=await ctx(b,w,h);g=await c.new_page();g.on('pageerror',lambda e:errs.append(s+' '+str(e)[:200]));g.on('console',lambda m:errs.append(s+' '+m.text[:300]) if m.type in('error','warning') and 'Failed to load' not in m.text and 'swiftshader' not in m.text.lower() and 'GPU stall' not in m.text else None)
        await g.goto(B+f'/?previewSeason={s}&lang={l}#home');await g.wait_for_timeout(9000);await g.screenshot(path=f'/tmp/w3/{s}_{w}.png');print(s,w,await g.evaluate("[document.documentElement.className,!!document.querySelector('.scene-live-art'),document.querySelector('.scene-lines p')?.textContent]"));await c.close()
    print(errs);await b.close()
asyncio.run(main())
