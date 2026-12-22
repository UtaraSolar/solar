import asyncio,subprocess,os
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files'])
    pg=await b.new_page(viewport={'width':1280,'height':720});await pg.goto('file:///home/claude/teaser/teaser.html?hold=1&lang=zh');await pg.wait_for_timeout(700)
    f=subprocess.Popen(['ffmpeg','-v','error','-y','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-c:v','libx264','-crf','20','-preset','medium','-pix_fmt','yuv420p','-movflags','+faststart','tmp_wide.mp4'],stdin=subprocess.PIPE)
    for i in range(510):
      await pg.evaluate(f'frame({i/30})');f.stdin.write(await pg.screenshot(type='jpeg',quality=92))
      if i%60==0:print(i,flush=True)
    f.stdin.close();assert f.wait()==0;os.rename('tmp_wide.mp4','wide_silent.mp4');print('DONE');await b.close()
asyncio.run(main())
