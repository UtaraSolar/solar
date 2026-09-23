// One-time, reviewed three-way recovery. Does not deploy or touch instalment rates.
import {readFile,writeFile,mkdir,readdir,copyFile} from 'node:fs/promises';
import {resolve,dirname} from 'node:path';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
const root=resolve(import.meta.dirname,'..');
const source=process.argv[2];
if(!source)throw Error('Provide the previously released 170 directory');
const scratch=resolve(root,'qa-artifacts/restore-170');
await mkdir(scratch,{recursive:true});
const normal=b=>b.toString('utf8').replace(/\r\n/g,'\n');
const hash=b=>createHash('sha256').update(b).digest('hex');
async function walk(dir,prefix=''){let out=[];for(const e of await readdir(dir,{withFileTypes:true})){const p=prefix+e.name;out.push(...(e.isDirectory()?await walk(resolve(dir,e.name),p+'/'):[p]));}return out;}
const files=await walk(source),verified=[];
let next=0;
await Promise.all(Array.from({length:4},async()=>{while(next<files.length){const name=files[next++],bytes=await readFile(resolve(source,name));const r=await fetch('https://87771a07.spower-internal.pages.dev/'+name,{signal:AbortSignal.timeout(45000)});if(!r.ok||hash(Buffer.from(await r.arrayBuffer()))!==hash(bytes))throw Error('Released asset mismatch: '+name);verified.push(name);}}));
const changes=[],conflicts=[];
for(const name of files){
  if(name.startsWith('instalment/'))continue;
  const theirs=await readFile(resolve(source,name)),target=resolve(root,name);
  let ours;try{ours=await readFile(target);}catch{ours=null;}
  const baseRun=spawnSync('git',['show','0ed9108876a93ea04604dc77ac45ccb00bea03e4:'+name],{cwd:root,maxBuffer:20*1024*1024});
  const base=baseRun.status===0?baseRun.stdout:null;
  if(ours?.equals(theirs))continue;
  let result;
  if(!ours||base&&ours.equals(base))result=theirs;
  else if(base&&normal(theirs)===normal(base))continue;
  else if(base&&/\.(js|css|html|json)$/.test(name)){
    const stem=name.replaceAll('/','_');
    const paths=['ours','base','theirs'].map(s=>resolve(scratch,stem+'.'+s));
    await Promise.all([ours,base,theirs].map((b,i)=>writeFile(paths[i],normal(b))));
    const merge=spawnSync('git',['merge-file','-p',...paths],{cwd:root,maxBuffer:20*1024*1024});
    if(merge.status!==0){
      let merged=normal(merge.stdout),count=0;
      const blocks=/^<<<<<<<[^\n]*\n([\s\S]*?)^=======\n([\s\S]*?)^>>>>>>>[^\n]*\n/gm;
      if(name==='index.html'){
        merged=merged.replace(blocks,(_,a,b)=>{count++;if(!/^(?:    navigator\.serviceWorker\.register|<script src="ag-ui)/.test(a))throw Error('Unexpected HTML conflict');return a;});
        if(count!==2)throw Error('HTML conflict count changed');
      }else if(name==='v41-shell.js'){
        merged=merged.replace(blocks,(_,a,b)=>{count++;if(!a.includes('v96-02-ag-optional-invoice')||!b.includes('flow-170-customer-workspace'))throw Error('Unexpected update-note conflict');return a+b;});
        if(count!==1)throw Error('Release-note conflict count changed');
      }else if(name==='sw.js'){
        merged=normal(theirs).replace("const CACHE='spower-flow-20260921-170'","const CACHE='spower-flow-20260923-17001'")
          .replaceAll('v41-shell.js?v=20260921-170','v41-shell.js?v=20260923-17001')
          .replaceAll('ag-pdf-export.js?v=20260907-1','ag-pdf-export.js?v=20260923-1')
          .replace('const SHELL=[','const SHELL=["./ag-ui.js?v=20260923-1",');
      }else{await writeFile(resolve(scratch,stem+'.conflict'),merge.stdout);conflicts.push(name);continue;}
      if(/^<<<<<<<|^=======|^>>>>>>>/m.test(merged))throw Error('Unresolved markers');
      result=Buffer.from(merged);
    }else result=merge.stdout;
    if(name==='index.html')result=Buffer.from(normal(result).replaceAll('20260923-9602','20260923-17001'));
  }else if(ours&&normal(ours)===normal(theirs))continue;
  else throw Error('Unresolved asset ownership: '+name);
  changes.push({name,result});
}
await writeFile(resolve(scratch,'report.json'),JSON.stringify({verified:verified.length,changes:changes.map(c=>c.name),conflicts},null,2));
if(conflicts.length){console.log(JSON.stringify({verified:verified.length,conflicts,staged:changes.length}));process.exitCode=1;}
else{
  for(const {name,result}of changes){const target=resolve(root,name);await mkdir(dirname(target),{recursive:true});try{await copyFile(target,resolve(scratch,name.replaceAll('/','_')+'.before'));}catch{}await writeFile(target,result);}
  console.log(JSON.stringify({verified:verified.length,restored:changes.map(c=>c.name),instalment:'untouched',deployed:false}));
}
