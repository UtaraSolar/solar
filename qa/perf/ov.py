
import os
MAP={'/workshop-christmas.css':'workshop-christmas.css','/xmas26/inside.css':'xmas26__inside.css','/ag-beta/gold.js':'ag-beta__gold.js','/workspace.mjs':'workspace.mjs','/adaptive.mjs':'adaptive.mjs','/ag-beta/agreement/release-layout.css':'rl.css','/polish3.mjs':'polish3.mjs','/tools3.css':'tools3.css'}
async def patch(c,O):
  async def r(x,_=None):
    k=x.request.url[len(O):].split('?')[0] if x.request.url.startswith(O) else ''
    if k in MAP:return await x.fulfill(path='/home/claude/perf/new/'+MAP[k],content_type='text/css' if k.endswith('css') else 'application/javascript')
    await x.continue_()
  await c.route('**/*',r)
