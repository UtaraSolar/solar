const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),source=fs.readFileSync(path.join(root,'sw.js'),'utf8');
const handlers={},requests=[];let skipped=false;
const sandbox={URL,location:{origin:'https://qa.invalid'},self:{addEventListener:(name,fn)=>handlers[name]=fn,skipWaiting:async()=>{skipped=true;}},caches:{open:async()=>({addAll:async items=>{
 const urls=items.map(p=>new URL(p,'https://qa.invalid/').href);
 assert.equal(new Set(urls).size,urls.length,'Duplicate cache requests prevent atomic install');
 for(const url of urls){const pathname=new URL(url).pathname;const file=path.join(root,pathname==='/'?'index.html':pathname.slice(1));assert.ok(fs.existsSync(file),'Missing cache resource '+pathname);}
 requests.push(...urls);
}})}};
vm.runInNewContext(source,sandbox);let completion;
handlers.install({waitUntil:p=>completion=p});
completion.then(()=>{assert.ok(skipped);assert.ok(requests.some(x=>x.includes('/ag-ui.js')));assert.ok(requests.some(x=>x.includes('/flow-board.js')));console.log('PASS service-worker install: '+requests.length+' unique, existing assets; skipWaiting reached.');}).catch(e=>{console.error(e);process.exitCode=1;});
