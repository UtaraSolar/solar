/* Dependency-free Pages build gate. A bad build must leave the existing deployment usable. */
import {readFile} from 'node:fs/promises';import {resolve,sep} from 'node:path';import {createHash} from 'node:crypto';
const args=process.argv.slice(2),value=flag=>args.includes(flag)?args[args.indexOf(flag)+1]:undefined;
const root=resolve(value('--root')||process.cwd()),origin=value('--origin');
const hash=b=>createHash('sha256').update(b).digest('hex');
const mime={html:['text/html'],css:['text/css'],js:['application/javascript','text/javascript'],json:['application/json'],svg:['image/svg+xml'],binary:['application/octet-stream','application/vnd.openxmlformats-officedocument.wordprocessingml.document','application/zip']};
try{
 const manifest=JSON.parse(await readFile(resolve(root,'agreement/release-assets.json'),'utf8'));
 if(!manifest.version||!Array.isArray(manifest.assets)||!manifest.assets.length)throw Error('Invalid AG release manifest');
 let verified=0;
 for(const asset of manifest.assets){
  if(typeof asset.path!=='string'||asset.path.startsWith('/')||asset.path.includes('\\')||asset.path.split('/').includes('..')||!mime[asset.type]||!/^[a-f0-9]{64}$/.test(asset.sha256))throw Error('Invalid asset manifest entry');
  let bytes;
  if(origin){const url=new URL(asset.path,origin.replace(/\/$/,'')+'/'),r=await fetch(url,{cache:'no-store',signal:AbortSignal.timeout(30000)});if(!r.ok)throw Error(asset.path+': HTTP '+r.status);const contentType=(r.headers.get('content-type')||'').split(';')[0].trim().toLowerCase();if(!mime[asset.type].includes(contentType))throw Error(asset.path+': incorrect MIME / content-type '+contentType);bytes=Buffer.from(await r.arrayBuffer());}
  else{const file=resolve(root,asset.path);if(!file.startsWith(root+sep))throw Error('Asset outside release root');bytes=await readFile(file);}
  if(asset.type!=='html'&&asset.type!=='binary'&&/^\s*(?:<!doctype\s+html|<html\b)/i.test(bytes.toString('utf8',0,256)))throw Error(asset.path+': HTML fallback instead of '+asset.type);
  const canonical=asset.type==='binary'?bytes:Buffer.from(bytes.toString('utf8').replace(/\r\n/g,'\n'));
  if(hash(canonical)!==asset.sha256)throw Error(asset.path+': release hash mismatch');verified++;
 }
 console.log('PASS AG '+manifest.version+' release resources: '+verified+(origin?' at '+origin:' from source'));
}catch(error){console.error('AG release blocked: '+error.message);process.exitCode=1;}
