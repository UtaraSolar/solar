import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
const safe=p=>typeof p==='string'&&p.length>0&&!p.includes('\\')&&!p.startsWith('/')&&!p.split('/').some(s=>s==='..'||s==='.'||s==='')&&!p.includes(':');
const sha=b=>createHash('sha256').update(b).digest('hex');
export async function verifyFreshPackage(options){
 if(typeof options.readCanonical!=='function')throw Error('Fresh canonical reader required');
 const result=await verifyPackage({...options,canonicalId:await options.readCanonical()});
 if(await options.readCanonical()!==options.baseline.id)throw Error('Production baseline moved during verification');
 return result;
}
export async function verifyPackage({root,baseline,allowlist,canonicalId}){
 if(!baseline?.id||!Array.isArray(baseline.files)||!Array.isArray(allowlist))throw Error('Invalid release configuration');
 if(canonicalId!==baseline.id)throw Error('Production baseline moved; recapture and review');
 if([...baseline.files.map(f=>f.path),...allowlist].some(p=>!safe(p)))throw Error('Unsafe release path');
 if(new Set(baseline.files.map(f=>f.path)).size!==baseline.files.length)throw Error('Duplicate baseline path');
 const approved=new Set(allowlist),known=new Map(baseline.files.map(f=>[f.path,f])),changed=[];
 async function walk(dir,prefix=''){for(const entry of await fs.readdir(dir,{withFileTypes:true})){const rel=prefix+entry.name;if(entry.isSymbolicLink())throw Error('Unsafe symlink '+rel);if(entry.isDirectory())await walk(path.join(dir,entry.name),rel+'/');else{if(!safe(rel))throw Error('Unsafe path');const old=known.get(rel);if(!old&&!approved.has(rel))throw Error('Unapproved added file '+rel);const digest=sha(await fs.readFile(path.join(root,rel)));if(!old||digest!==old.sha256){if(!approved.has(rel))throw Error('Protected file changed '+rel);changed.push(rel);}known.delete(rel);}}}
 await walk(root);
 // Deleting published resources is deliberately unsupported, even when allowlisted.
 if(known.size)throw Error('Missing baseline resource '+known.keys().next().value);
 return {changed:changed.sort(),protected:baseline.files.length-changed.length};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){
 const args=process.argv.slice(2),arg=n=>args[args.indexOf(n)+1];
 try{if(!args.includes('--root')||!args.includes('--baseline')||!args.includes('--allowlist')||!args.includes('--canonical'))throw Error('Required: --root --baseline --allowlist --canonical');const result=await verifyPackage({root:path.resolve(arg('--root')),baseline:JSON.parse(await fs.readFile(arg('--baseline'),'utf8')),allowlist:JSON.parse(await fs.readFile(arg('--allowlist'),'utf8')),canonicalId:arg('--canonical')});console.log('PASS site release protection '+JSON.stringify(result));}catch(e){console.error('Site release blocked: '+e.message);process.exitCode=1;}
}
