// Compare deployed bytes with committed source, not Windows checkout line endings.
import {readFile,readdir} from 'node:fs/promises';
import {resolve} from 'node:path';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
const root=resolve(import.meta.dirname,'..'),out=resolve(root,'internal-site'),base=process.argv[2];
if(!base)throw Error('Supply the deployment URL');
const hash=b=>createHash('sha256').update(b).digest('hex');
const normal=b=>b.toString('utf8').replace(/\r\n/g,'\n');
async function walk(dir,prefix=''){let a=[];for(const e of await readdir(dir,{withFileTypes:true})){let n=prefix+e.name;a.push(...(e.isDirectory()?await walk(resolve(dir,e.name),n+'/'):[n]));}return a;}
const files=await walk(out),failures=[],eolOnly=[];let cursor=0,matched=0;
await Promise.all(Array.from({length:4},async()=>{while(cursor<files.length){
 const file=files[cursor++],local=await readFile(resolve(out,file));
 const committed=execFileSync('git',['show','HEAD:'+file],{cwd:root,maxBuffer:20*1024*1024});
 if(hash(local)!==hash(committed)){
   if(normal(local)!==normal(committed)){failures.push(file+': untested committed content differs from build');continue;}
   eolOnly.push(file);
 }
 const response=await fetch(new URL(file+'?verify=17001-'+Date.now(),base),{signal:AbortSignal.timeout(45000)});
 if(!response.ok){failures.push(file+': HTTP '+response.status);continue;}
 if(hash(Buffer.from(await response.arrayBuffer()))!==hash(committed)){failures.push(file+': deployment differs from committed source');continue;}
 matched++;
}}));
console.log(JSON.stringify({files:files.length,matched,windowsEolOnly:eolOnly.length,failures}));
if(failures.length)process.exitCode=1;
