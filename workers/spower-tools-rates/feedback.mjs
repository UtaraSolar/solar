import {readJSON} from './io.mjs';
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export function validFeedback(d){return d&&uuid.test(d.id)&&['centre','roi','credit','ag'].includes(d.tool)&&['bug','suggestion','other'].includes(d.category)&&typeof d.message==='string'&&d.message.trim().length>=5&&d.message.length<=3000&&typeof d.name==='string'&&d.name.length<=80&&typeof d.contact==='string'&&d.contact.length<=160;}
export async function feedback(request,env,reply,admin=false){
 const url=new URL(request.url);
 if(admin){
  if(request.method==='GET'){const offset=Number(url.searchParams.get('offset')||0);if(!Number.isInteger(offset)||offset<0||offset>10000)return reply({error:'invalid_page'},400);const {results}=await env.DB.prepare('SELECT id,created_at,tool,category,message,name,contact,status FROM feedback ORDER BY created_at DESC,id DESC LIMIT 51 OFFSET ?').bind(offset).all();return reply({items:results.slice(0,50),nextOffset:results.length>50?offset+50:null});}
  if(request.method==='POST'){let d;try{d=await readJSON(request.body,1024);}catch{return reply({error:'invalid_feedback'},400);}if(!uuid.test(d?.id)||!['new','read','resolved'].includes(d?.status))return reply({error:'invalid_feedback'},400);const r=await env.DB.prepare('UPDATE feedback SET status=? WHERE id=?').bind(d.status,d.id).run();return r.meta.changes?reply({updated:true}):reply({error:'not_found'},404);}
  return reply({error:'not_found'},404);
 }
 if(request.method!=='POST')return reply({error:'not_found'},404);
 if(request.headers.get('origin')!==env.ALLOWED_ORIGIN)return reply({error:'origin_required'},403);
 if(!request.headers.get('content-type')?.startsWith('application/json'))return reply({error:'invalid_feedback'},400);
 let d;try{d=await readJSON(request.body,16000);}catch{return reply({error:'invalid_feedback'},400);}
 if(!validFeedback(d))return reply({error:'invalid_feedback'},400);
 const existing=await env.DB.prepare('SELECT id FROM feedback WHERE id=?').bind(d.id).first();if(existing)return reply({id:d.id,submitted:true});
 const now=new Date(),time=now.toISOString(),day=time.slice(0,10),hour=new Date(now.getTime()-3600000).toISOString();
 const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(day+'|'+(request.headers.get('CF-Connecting-IP')||'unknown')));const hash=[...new Uint8Array(digest)].map(b=>b.toString(16).padStart(2,'0')).join('');
 const r=await env.DB.prepare("INSERT OR IGNORE INTO feedback(id,created_at,tool,category,message,name,contact,throttle_hash) SELECT ?,?,?,?,?,?,?,? WHERE (SELECT COUNT(*) FROM feedback WHERE throttle_hash=? AND created_at>?)<10 AND (SELECT COUNT(*) FROM feedback WHERE created_at>=?)<2000").bind(d.id,time,d.tool,d.category,d.message.trim(),d.name.trim(),d.contact.trim(),hash,hash,hour,day).run();
 if(!r.meta.changes){const saved=await env.DB.prepare('SELECT id FROM feedback WHERE id=?').bind(d.id).first();if(!saved)return reply({error:'too_many_submissions'},429);}
 return reply({id:d.id,submitted:true},201);
}
