import { readJSON, reply } from './io.mjs';
export const RETENTION=30*86400000;
const reasons=new Set(['unsupported_characters','original_field_overflow','preview_render_failed','output_text_mismatch','details_changed','pdf_verification_failed','pdf_download_failed','pdf_preview_failed','document_generation_failed','unknown']);
const versionOK=v=>typeof v==='string'&&/^\d{1,4}\.\d{1,4}$/.test(v);
function dateStart(value){if(!/^\d{4}-\d{2}-\d{2}$/.test(value))throw Error();const utc=Date.parse(value+'T00:00:00Z');if(!Number.isFinite(utc)||new Date(utc).toISOString().slice(0,10)!==value)throw Error();return utc-8*3600000;}
export async function visitHash(secret,value){const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);return Array.from(new Uint8Array(await crypto.subtle.sign('HMAC',key,new TextEncoder().encode(value))),v=>v.toString(16).padStart(2,'0')).join('');}
export async function handleVisits(request,{env,allowed,authenticate,now=Date.now}){
 const url=new URL(request.url);
 if(url.pathname==='/api/site/admin/visits'){
  if(request.method!=='GET')return reply({error:'method_not_allowed'},405);
  const identity=await authenticate(request);if(!identity?.active||!identity?.superAdmin)return reply({error:'super_admin_required'},403);
  let since=now()-RETENTION,until=now()+1,version='',reason='';
  try{for(const key of url.searchParams.keys())if(!['from','to','version','reason'].includes(key)||url.searchParams.getAll(key).length!==1)throw Error();
   if(url.searchParams.has('from'))since=dateStart(url.searchParams.get('from'));
   if(url.searchParams.has('to'))until=dateStart(url.searchParams.get('to'))+86400000;
   version=url.searchParams.get('version')||'';reason=url.searchParams.get('reason')||'';
   if(since>=until||until-since>RETENTION+86400000||(version&&version!=='unknown'&&!versionOK(version))||(reason&&!reasons.has(reason)))throw Error();
   since=Math.max(since,now()-RETENTION);until=Math.min(until,now()+1);
  }catch{return reply({error:'invalid_filters'},400);}
  const where=['created_at>=?','created_at<?'],args=[since,until];
  if(version){where.push("COALESCE(tool_version,'unknown')=?");args.push(version);}if(reason){where.push("action LIKE '%_failure'","COALESCE(error_code,'unknown')=?");args.push(reason);}
  const condition=where.join(' AND '),query=sql=>env.DB.prepare(sql).bind(...args);
  const [summary,pages,recent,actions,daily,versions,errors]=await env.DB.batch([
   query("SELECT COUNT(*) views,COUNT(DISTINCT visitor_key) devices,COUNT(DISTINCT staff_uid) staff FROM site_visits WHERE "+condition+" AND action='page_view'"),
   query("SELECT page,COUNT(*) views FROM site_visits WHERE "+condition+" AND action='page_view' GROUP BY page ORDER BY views DESC"),
   query('SELECT visitor_key,staff_uid,staff_name,page,device,action,created_at,tool_version,error_code FROM site_visits WHERE '+condition+' ORDER BY created_at DESC LIMIT 100'),
   query("SELECT action,COUNT(*) count FROM site_visits WHERE "+condition+" AND action!='page_view' GROUP BY action"),
   query("SELECT date(created_at/1000,'unixepoch','+8 hours') day,action,COUNT(*) count FROM site_visits WHERE "+condition+' GROUP BY day,action ORDER BY day'),
   env.DB.prepare("SELECT DISTINCT COALESCE(tool_version,'unknown') version FROM site_visits WHERE created_at>=? AND created_at<? ORDER BY version DESC").bind(since,until),
   query("SELECT COALESCE(error_code,'unknown') reason,COUNT(*) count FROM site_visits WHERE "+condition+" AND action LIKE '%_failure' GROUP BY reason ORDER BY count DESC")
  ]);
  return reply({retentionDays:30,timezone:'Asia/Kuala_Lumpur',summary:summary.results[0],pages:pages.results,recent:recent.results,actions:actions.results,daily:daily.results,versions:versions.results,errors:errors.results});
 }
 if(request.method!=='POST')return reply({error:'method_not_allowed'},405);if(!allowed)return reply({error:'forbidden_origin'},403);
 let body;
 try{if(request.headers.get('content-type')?.split(';')[0]!=='application/json')throw Error();body=await readJSON(request.body,1024);
  if(!body||typeof body!=='object'||Array.isArray(body)||Object.keys(body).some(k=>!['device','event','page','visitor','action','version','reason'].includes(k))||
   ![body.event,body.visitor].every(v=>typeof v==='string'&&/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(v))||!['mobile','desktop'].includes(body.device)||!['home','agreement','instalment','quotation','admin','knowledge','other'].includes(body.page))throw Error();
  body.action??='page_view';if(!['page_view','word_success','word_failure','pdf_success','pdf_failure','preview_success','preview_failure'].includes(body.action)||(body.action!=='page_view'&&body.page!=='agreement'))throw Error();
  if(body.version!==undefined&&(!versionOK(body.version)||body.page!=='agreement'))throw Error();
  if(body.reason!==undefined&&(!reasons.has(body.reason)||!body.action.endsWith('_failure')))throw Error();
 }catch{return reply({error:'invalid_input'},400);}
 const ip=request.headers.get('CF-Connecting-IP');if(!ip||ip.length>64||!env.CLIENT_HASH_SECRET||env.CLIENT_HASH_SECRET.length<32)return reply({error:'unavailable'},503);
 const identity=request.headers.has('authorization')?await authenticate(request):null;if(request.headers.has('authorization')&&!identity?.active)return reply({error:'invalid_identity'},401);
 const time=now(),day=Math.floor(time/86400000)*86400000;
 const [event,visitor,client]=await Promise.all([visitHash(env.CLIENT_HASH_SECRET,'visit-event:'+body.event),visitHash(env.CLIENT_HASH_SECRET,'visit-device:'+body.visitor),visitHash(env.CLIENT_HASH_SECRET,'visit-ip:'+day+':'+ip)]);
 const result=await env.DB.prepare(`INSERT OR IGNORE INTO site_visits
 (event_key,visitor_key,client_key,staff_uid,staff_name,page,device,created_at,action,tool_version,error_code)
 SELECT ?,?,?,?,?,?,?,?,?,?,? WHERE
 (SELECT COUNT(*) FROM site_visits WHERE client_key=? AND created_at>=?)<120 AND
 (SELECT COUNT(*) FROM site_visits WHERE created_at>=?)<5000`).bind(event,visitor,client,identity?.uid||null,identity?.displayName?.slice(0,100)||null,body.page,body.device,time,body.action,body.version||null,body.action.endsWith('_failure')?(body.reason||'unknown'):null,client,time-3600000,day).run();
 return reply({recorded:result.meta.changes===1},202);
}
