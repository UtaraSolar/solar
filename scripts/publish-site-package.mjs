/* Deploy only a reviewed, complete canonical package. Never deploy a Git checkout implicitly. */
import fs from 'node:fs/promises';import path from 'node:path';import os from 'node:os';import {spawn} from 'node:child_process';
import {verifyFreshPackage} from './check-site-release.mjs';
const args=process.argv.slice(2),arg=flag=>args.includes(flag)?args[args.indexOf(flag)+1]:undefined;
const account='b351dc9c2f244c8c57d36747ac56d25f',project='spower-internal';
let lock,lockFile;
try{
 for(const flag of ['--root','--baseline','--allowlist','--wrangler'])if(!arg(flag))throw Error('Missing '+flag);
 if(args.includes('--production')===args.includes('--preview'))throw Error('Choose exactly one: --production or --preview');
 const baseline=JSON.parse(await fs.readFile(arg('--baseline'),'utf8')),allowlist=JSON.parse(await fs.readFile(arg('--allowlist'),'utf8'));
 const version=JSON.parse(await fs.readFile(path.join(arg('--root'),'agreement/release-assets.json'),'utf8')).version;
 if(!/^\d{1,4}\.\d{1,4}$/.test(version))throw Error('Invalid AG release version');
 lockFile=path.resolve(arg('--baseline')+'.publish-lock');lock=await fs.open(lockFile,'wx');
 const token=process.env.CLOUDFLARE_API_TOKEN||(await fs.readFile(path.join(os.homedir(),'AppData/Roaming/xdg.config/.wrangler/config/default.toml'),'utf8')).match(/^oauth_token\s*=\s*"([^"]+)"/m)?.[1];
 if(!token)throw Error('Cloudflare authentication is required');
 const readCanonical=async()=>{const response=await fetch('https://api.cloudflare.com/client/v4/accounts/'+account+'/pages/projects/'+project,{headers:{Authorization:'Bearer '+token},signal:AbortSignal.timeout(15000)}),body=await response.json();if(!response.ok||!body.success)throw Error('Cannot verify production identity');return body.result.canonical_deployment.id;};
 const result=await verifyFreshPackage({root:path.resolve(arg('--root')),baseline,allowlist,readCanonical});console.log('PASS fresh canonical and allowlist '+JSON.stringify(result));
 const status=await new Promise((resolve,reject)=>{const child=spawn(process.execPath,[path.resolve(arg('--wrangler')),'pages','deploy',path.resolve(arg('--root')),'--project-name',project,'--branch',args.includes('--production')?'main':'ag-reliability-'+version.replace('.',''),'--commit-dirty=true','--commit-message','AG '+version+' verified reliability increment'],{stdio:'inherit',env:{...process.env,CLOUDFLARE_ACCOUNT_ID:account}});child.on('error',reject);child.on('exit',resolve);});
 if(status!==0)throw Error('Deployment command failed');
}catch(error){console.error('Publication stopped: '+error.message);process.exitCode=1;}finally{if(lock){await lock.close();await fs.unlink(lockFile);}}
