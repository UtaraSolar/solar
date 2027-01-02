// Quotation numbers for the SPOWER tools centre: one counter for everybody, so a number is never given twice.
// The names service says who is asking. Kept here: the counters and, for 60 days, which request got which number. No customer, no price.
import {DurableObject} from 'cloudflare:workers';
const SITES={'https://workshop-beta.spower-tools.pages.dev':'beta','https://spower-tools.pages.dev':'live'};
// December 2026 on the live site begins at 601: some devices already gave out 501 and up on their own that month.
const first=(site,head)=>site==='live'&&head.includes('-2612-')?600:500;
export const headOf=(name,now)=>{const d=new Date(now+288e5),w=String(name).toUpperCase().match(/[A-Z0-9]{2,}/);return w?`SP-R-${String(d.getUTCFullYear()).slice(2)}${String(d.getUTCMonth()+1).padStart(2,'0')}-${w[0].slice(0,8)}-`:''};
export class Counter extends DurableObject{
 constructor(ctx,env){super(ctx,env);this.sql=ctx.storage.sql;this.sql.exec('CREATE TABLE IF NOT EXISTS heads(head TEXT PRIMARY KEY,n INTEGER,minute INTEGER DEFAULT 0,hits INTEGER DEFAULT 0);CREATE TABLE IF NOT EXISTS given(id TEXT PRIMARY KEY,no TEXT,at INTEGER)')}
 // seen: the highest number this device already used, from the time before the shared counter.
 next(head,id,seen,now,start=500){
  const had=this.sql.exec('SELECT no FROM given WHERE id=?',id).toArray()[0];if(had)return had.no.startsWith(head)?{no:had.no}:{fail:409};
  const row=this.sql.exec('SELECT * FROM heads WHERE head=?',head).toArray()[0]||{n:start,minute:0,hits:0},minute=Math.floor(now/6e4),hits=row.minute===minute?row.hits+1:1;
  if(hits>40)return{fail:429};
  const n=Math.max(row.n,seen<=row.n+500?seen:0)+1,no=head+String(n).padStart(3,'0');
  this.sql.exec('INSERT OR REPLACE INTO heads VALUES(?,?,?,?)',head,n,minute,hits);this.sql.exec('INSERT INTO given VALUES(?,?,?)',id,no,now);this.sql.exec('DELETE FROM given WHERE at<?',now-60*864e5);
  return{no};
 }
}
export default{async fetch(request,env){
 const origin=request.headers.get('origin')||'',site=SITES[origin],url=new URL(request.url),H={'Cache-Control':'no-store',Vary:'Origin','Content-Type':'application/json',...(site?{'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Methods':'POST','Access-Control-Allow-Headers':'authorization,content-type'}:{})},send=(d,status=200)=>new Response(JSON.stringify(d),{status,headers:H});
 if(!site)return send({},403);if(request.method==='OPTIONS')return new Response(null,{status:204,headers:H});
 if(request.method!=='POST'||url.pathname!=='/next')return send({},404);
 try{
  const auth=request.headers.get('authorization')||'';if(!/^Bearer [A-Za-z0-9_.-]{20,8000}$/.test(auth))return send({},401);
  const text=await request.text();if(text.length>200)return send({},413);let q;try{q=JSON.parse(text)}catch{return send({},400)}
  if(!/^[a-f0-9-]{36}$/.test(q?.id||'')||!Number.isInteger(q.seen)||q.seen<0)return send({},400);
  const r=await fetch(env.NAMES+'/me',{headers:{Authorization:auth,Origin:origin},redirect:'manual',signal:AbortSignal.timeout(8000)});if(!r.ok)return send({},r.status===401?401:503);
  const me=await r.json();if(me.status!=='approved'||!me.name)return send({},403);
  const now=Date.now(),head=headOf(me.name,now);if(!head)return send({},422);
  const out=await env.COUNTER.get(env.COUNTER.idFromName(site)).next(head,q.id,q.seen,now,first(site,head));return out.fail?send({},out.fail):send(out);
 }catch{return send({},503)}
}};
