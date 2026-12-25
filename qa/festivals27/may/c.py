exec(open('/tmp/w3/h1.py').read())
HIDE="()=>{const st=document.createElement('style');st.textContent='#vscene :is(button,label,input,h1,h2,p,span,small,time,b,kbd,strong,form,[class*=search],[class*=caption],[class*=line]){visibility:hidden!important}#vgift,.festival-effects,[class*=festive-],spower-notices{display:none!important}';document.head.append(st)}"
async def main():
  async with async_playwright() as p:
    b=await chrome(p)
    for s in('haji','wesak'):
      c=await ctx(b,1180,900);await c.route('**spower-announcements**',lambda r:r.abort());g=await c.new_page();await g.goto(B+f'/?lang=zh&previewSeason={s}#home');await g.wait_for_timeout(6500);await g.evaluate(HIDE);await g.wait_for_timeout(700);r=await g.evaluate("(()=>{const r=document.querySelector('#vscene').getBoundingClientRect();return [r.x,r.y,r.width,r.height]})()");await g.screenshot(path=f'/tmp/w3/cap_{s}.png',clip={'x':r[0],'y':r[1],'width':r[2],'height':r[3]});await c.close()
    await b.close()
asyncio.run(main())
