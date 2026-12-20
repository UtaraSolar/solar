import type {AuthConfig} from './deye-auth';
import {reserveDeyeRequest} from './budget';
const paths=['/v1.0/account/token','/v1.0/station/list','/v1.0/station/latest'];
export async function profileSignature(env:AuthConfig){
 const profile=[env.DEYE_API_BASE_URL,env.DEYE_APP_ID,env.DEYE_APP_SECRET,env.DEYE_ACCOUNT_EMAIL,env.DEYE_ACCOUNT_USERNAME,env.DEYE_PASSWORD_SHA256,env.DEYE_COMPANY_ID];
 const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(env.TOKEN_ENCRYPTION_KEY),{name:'HMAC',hash:'SHA-256'},false,['sign']);
 return Array.from(new Uint8Array(await crypto.subtle.sign('HMAC',key,new TextEncoder().encode(JSON.stringify(profile)))),n=>n.toString(16).padStart(2,'0')).join('');
}
export async function diagnostic(env:AuthConfig,beforeRequest=async()=>{}){
 const reports=paths.map(endpoint_path=>({http_status:null as number|null,response_content_type:null as string|null,requestId:null as string|null,data_center:'eu (EMEA, APAC)',api_host:'eu1-developer.deyecloud.com',endpoint_path}));
 if(env.DEYE_API_BASE_URL!=='https://eu1-developer.deyecloud.com')return reports;
 let token='';
 for(let i=0;i<paths.length;i++){
  if(i>0&&!token)break;
  const body:Record<string,unknown>=i===0?{appSecret:env.DEYE_APP_SECRET,password:env.DEYE_PASSWORD_SHA256}:i===1?{page:1,size:1}:{stationId:62599364};
  if(i===0){if(env.DEYE_ACCOUNT_EMAIL)body.email=env.DEYE_ACCOUNT_EMAIL;else body.username=env.DEYE_ACCOUNT_USERNAME;if(env.DEYE_COMPANY_ID)body.companyId=Number(env.DEYE_COMPANY_ID)}
  await beforeRequest();
  try{
   const response=await fetch(env.DEYE_API_BASE_URL+paths[i]+(i===0?'?appId='+encodeURIComponent(env.DEYE_APP_ID!):''),{method:'POST',redirect:'manual',headers:{'Content-Type':'application/json','User-Agent':'SPOWER-Monitor/1.0',...(i>0?{Authorization:'Bearer '+token}:{})},body:JSON.stringify(body),signal:AbortSignal.timeout(15000)});
   reports[i].http_status=response.status;reports[i].response_content_type=response.headers.get('Content-Type')?.slice(0,128)??null;
   if(!reports[i].response_content_type?.includes('application/json')){await response.body?.cancel();continue}
   const reader=response.body?.getReader();if(!reader)continue;let size=0;const chunks:Uint8Array[]=[];
   for(;;){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>262144){await reader.cancel();throw new Error('bounded')}chunks.push(value)}
   const bytes=new Uint8Array(size);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.length}
   const data=JSON.parse(new TextDecoder().decode(bytes));
   if(typeof data.requestId==='string'&&/^[A-Za-z0-9._:-]{1,128}$/.test(data.requestId))reports[i].requestId=data.requestId;
   if(i===0&&response.ok&&data.success===true&&typeof data.accessToken==='string')token=data.accessToken.replace(/^Bearer\s+/i,'').trim();
  }catch{/* Never record response bodies, credentials, tokens, or transport errors. */}
 }
 return reports;
}
export async function runPendingDiagnostic(env:AuthConfig){
 // Atomically consume a single-use job. No retries, including on execution failure.
 const job=await env.DB.prepare("DELETE FROM integration_cache WHERE id='deye-diagnostic-pending' RETURNING last_error").first<{last_error:string}>();
 if(!job)return;
 if(job.last_error!==await profileSignature(env))return;
 const reports=await diagnostic(env,()=>reserveDeyeRequest(env.DB));
 await env.DB.prepare("INSERT INTO integration_cache(id,last_error) VALUES('deye-diagnostic-result',?) ON CONFLICT(id) DO UPDATE SET last_error=excluded.last_error").bind(JSON.stringify(reports)).run();
}
