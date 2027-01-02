import asyncio,sys,base64,subprocess,os,threading,functools,http.server
from playwright.async_api import async_playwright
START=.55;FILM=16.35;CLOSE=14.75;WIDE=11.9;LEN=16.0;FPS=30
h=functools.partial(http.server.SimpleHTTPRequestHandler,directory='/tmp/ig');h.log_message=lambda *a:None
srv=http.server.ThreadingHTTPServer(('127.0.0.1',18955),h);threading.Thread(target=srv.serve_forever,daemon=True).start()
st=[float(x) for x in sys.argv[1:]]
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);g=await b.new_page();g.on('pageerror',lambda e:print(e));await g.goto('http://127.0.0.1:18955/three/index.html');await g.wait_for_function('window.ready')
    async def fr(t):
      i=min(int(round((t-START)*30)),len(os.listdir('/tmp/ig/f'))-1);on=max(0,min(1,(t-START)/.35))*(1-max(0,min(1,(t-CLOSE-.55)/.35)))
      d=await g.evaluate("([t,s,on,A])=>draw(t,s,on,A)",[t,f'/f/{i:04d}.jpg' if i>=0 else None,on,{'close':CLOSE,'wide':WIDE}]);return base64.b64decode(d.split(',')[1])
    if st:
      for t in st:open(f'/tmp/ig/k{t}.jpg','wb').write(await fr(t))
    else:
      f=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-vf',f'fade=t=out:st={LEN-.35:.2f}:d=0.35,format=yuv420p','-c:v','libx264','-crf','17','-preset','veryfast','-movflags','+faststart','/tmp/ig/part.mp4'],stdin=subprocess.PIPE)
      for i in range(int(LEN*30)):f.stdin.write(await fr(i/30))
      f.stdin.close();print(f.wait());os.rename('/tmp/ig/part.mp4','/tmp/ig/story.mp4')
    await b.close()
asyncio.run(main())
