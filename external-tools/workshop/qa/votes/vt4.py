import sys;sys.argv.append('live')
exec(open('/tmp/vt.py').read())
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome');errs=[]
    c=await b.new_context(viewport={'width':1360,'height':900},reduced_motion='reduce');await c.add_init_script("try{localStorage.setItem('spower:ny2027','1')}catch{}")
    g=await c.new_page();g.on('pageerror',lambda e:errs.append(str(e)[:200]));await g.goto(O+'/?lang=zh');await g.wait_for_timeout(6500)
    await g.locator('#vvote').click();await g.wait_for_timeout(1500);print('from home',await g.locator('#vote-card dialog[open]').count())
    await g.locator('#vote-card dialog .x').click();await g.goto(O+'/?lang=zh#roi');await g.wait_for_timeout(5000)
    await g.locator('#vvote').click();await g.wait_for_timeout(1800);print('from tool',await g.locator('#vote-card dialog[open]').count(),errs);await b.close()
asyncio.run(main())
