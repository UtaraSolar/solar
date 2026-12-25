import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    for eng in('chromium','webkit'):
      b=await (p.chromium.launch(executable_path='/usr/bin/google-chrome') if eng=='chromium' else p.webkit.launch());e=[]
      g=await b.new_page(viewport={'width':390,'height':844});g.on('pageerror',lambda x:e.append(str(x)[:150]));g.on('console',lambda m:e.append(m.text[:150]) if 'Security' in m.text else None)
      await g.goto('https://workshop-beta.spower-tools.pages.dev/?previewSeason=countdown&bridge=1&lang=en');await g.wait_for_timeout(1900);await g.screenshot(path=f'/tmp/L_{eng}.png');print(eng,await g.evaluate("[!!document.querySelector('.bridge-say'),document.documentElement.dataset.season]"));await g.wait_for_timeout(12500);print(await g.evaluate("!document.querySelector('.brand-opening')"),e)
      await g.goto('https://workshop-beta.spower-tools.pages.dev/?lang=zh');await g.wait_for_timeout(2500);print('today',await g.evaluate("document.documentElement.dataset.season"));await b.close()
asyncio.run(main())
