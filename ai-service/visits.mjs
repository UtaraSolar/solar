import { readJSON, reply } from './io.mjs';
export const RETENTION = 30 * 86400000;
export async function visitHash(secret, value) {
 const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);
 return Array.from(new Uint8Array(await crypto.subtle.sign('HMAC',key,new TextEncoder().encode(value))),v=>v.toString(16).padStart(2,'0')).join('');
}
export async function handleVisits(request,{env,allowed,authenticate,now=Date.now}) {
 const path=new URL(request.url).pathname;
 if(path==='/api/site/admin/visits') {
  if(request.method!=='GET') return reply({error:'method_not_allowed'},405);
  const identity=await authenticate(request);
  if(!identity?.active||!identity?.superAdmin) return reply({error:'super_admin_required'},403);
  const since=now()-RETENTION;
  const [summary,pages,recent]=await env.DB.batch([
   env.DB.prepare('SELECT COUNT(*) views, COUNT(DISTINCT visitor_key) devices, COUNT(DISTINCT staff_uid) staff FROM site_visits WHERE created_at>=?').bind(since),
   env.DB.prepare('SELECT page, COUNT(*) views FROM site_visits WHERE created_at>=? GROUP BY page ORDER BY views DESC').bind(since),
   env.DB.prepare('SELECT visitor_key,staff_uid,staff_name,page,device,created_at FROM site_visits WHERE created_at>=? ORDER BY created_at DESC LIMIT 100').bind(since)
  ]);
  return reply({retentionDays:30,summary:summary.results[0],pages:pages.results,recent:recent.results});
 }
 if(request.method!=='POST') return reply({error:'method_not_allowed'},405);
 if(!allowed) return reply({error:'forbidden_origin'},403);
 let body;
 try {
  if(request.headers.get('content-type')?.split(';')[0]!=='application/json') throw Error();
  body=await readJSON(request.body,1024);
  // Current clients label page views explicitly. Never count export actions as visits.
  if(body.action==='page_view')delete body.action;
  if(Object.keys(body).sort().join(',')!=='device,event,page,visitor'||
   ![body.event,body.visitor].every(v=>typeof v==='string'&&/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(v))||
   !['mobile','desktop'].includes(body.device)||!['home','agreement','instalment','quotation','admin','knowledge','other'].includes(body.page)) throw Error();
 } catch {return reply({error:'invalid_input'},400);}
 const ip=request.headers.get('CF-Connecting-IP');
 if(!ip||ip.length>64||!env.CLIENT_HASH_SECRET||env.CLIENT_HASH_SECRET.length<32) return reply({error:'unavailable'},503);
 const identity=request.headers.has('authorization')?await authenticate(request):null;
 if(request.headers.has('authorization')&&!identity?.active) return reply({error:'invalid_identity'},401);
 const time=now(),day=Math.floor(time/86400000)*86400000;
 const [event,visitor,client]=await Promise.all([
  visitHash(env.CLIENT_HASH_SECRET,'visit-event:'+body.event),
  visitHash(env.CLIENT_HASH_SECRET,'visit-device:'+body.visitor),
  visitHash(env.CLIENT_HASH_SECRET,'visit-ip:'+day+':'+ip)
 ]);
 // Atomic bounded insert: browser identifiers cannot bypass the edge-IP limit.
 const result=await env.DB.prepare(`INSERT OR IGNORE INTO site_visits
 (event_key,visitor_key,client_key,staff_uid,staff_name,page,device,created_at)
 SELECT ?,?,?,?,?,?,?,? WHERE
 (SELECT COUNT(*) FROM site_visits WHERE client_key=? AND created_at>=?)<120 AND
 (SELECT COUNT(*) FROM site_visits WHERE created_at>=?)<5000`).bind(
 event,visitor,client,identity?.uid||null,identity?.displayName?.slice(0,100)||null,body.page,body.device,time,client,time-3600000,day).run();
 return reply({recorded:result.meta.changes===1},202);
}
