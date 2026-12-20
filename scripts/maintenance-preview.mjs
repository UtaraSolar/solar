// Local-only fixture server: never imports or mutates a deployed database.
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
const root=resolve(import.meta.dirname,'../internal-site');let state={scope:'all',message:'维修通知测试：可关闭，填写与导出不受遮罩锁定。',revision:1};
const types={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png'};
createServer(async(req,res)=>{
 const url=new URL(req.url,'http://127.0.0.1:18749');
 res.setHeader('Cache-Control','no-store');
 if(url.pathname==='/old-sw.js'){res.setHeader('Content-Type','text/javascript');res.end(await readFile(resolve(import.meta.dirname,'../../ag-release-17005/sw.js')));return}
 if(url.pathname==='/__qa/harness'){res.setHeader('Content-Type','text/html');res.end(await readFile(resolve(import.meta.dirname,'maintenance-harness.html')));return}
 if(url.pathname==='/__qa/state'){
  if(req.method==='PUT'){let body='';for await(const chunk of req){body+=chunk;if(body.length>2048){res.writeHead(413);res.end();return}}state=JSON.parse(body);}
  res.setHeader('Content-Type','application/json');res.end(JSON.stringify(state));return;
 }
 if(url.pathname==='/api/site/maintenance'){if(state.failure){res.writeHead(503);res.end('{}');return}res.setHeader('Content-Type','application/json');res.end(JSON.stringify(state));return}
 if(url.pathname==='/ai-client/config.mjs'){res.setHeader('Content-Type','text/javascript');res.end("export const endpoint=location.origin;export const enabled=false;export const translate=(zh,en)=>document.documentElement.lang==='en'?en:zh;export const language=()=>document.documentElement.lang==='en'?'en':'zh';");return}
 let file=resolve(root,'.'+decodeURIComponent(url.pathname)+(url.pathname.endsWith('/')?'index.html':''));
 if(!file.startsWith(root+sep)){res.writeHead(403);res.end();return}
 try{const body=await readFile(file);res.setHeader('Content-Type',types[extname(file)]||'application/octet-stream');res.end(body)}catch{res.writeHead(404);res.end()}
}).listen(18749,'127.0.0.1',()=>console.log('Local production build with maintenance-only fixtures: http://127.0.0.1:18749/agreement/'));
