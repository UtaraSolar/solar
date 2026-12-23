// Sales name review for the SPOWER tools centre.
// Members sign in with Google (spower-tools-login-beta); reviewers are live Super Admins of spower-crm.
// Google validates every token on each call. No service account, no secret, no browser-supplied role.
const ORIGINS=new Set(['https://spower-tools.pages.dev','https://workshop-beta.spower-tools.pages.dev','https://ag-wb-candidate.spower-tools.pages.dev']);
export const cleanName=v=>typeof v==='string'?v.normalize('NFKC').toUpperCase().replace(/[.\s]/gu,''):'';
export const validName=n=>/^[A-Z0-9一-龥'_-]{1,48}$/u.test(n);
class Fail extends Error{constructor(status,code){super(code);this.status=status}}
async function identify(request,projectId,key,fetcher){
 const m=/^Bearer ([A-Za-z0-9_.-]{20,8000})$/.exec(request.headers.get('authorization')||'');if(!m)throw new Fail(401,'signed_out');
 let c;try{const d=v=>JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(v.replace(/-/g,'+').replace(/_/g,'/')),x=>x.charCodeAt(0))));const p=m[1].split('.');c=d(p[1]);const s=Date.now()/1000;
  if(p.length!==3||d(p[0]).alg!=='RS256'||c.aud!==projectId||c.iss!=='https://securetoken.google.com/'+projectId||!/^[A-Za-z0-9_-]{1,128}$/.test(c.sub)||!(c.exp>s))throw 0}catch{throw new Fail(401,'signed_out')}
 const r=await fetcher('https://identitytoolkit.googleapis.com/v1/accounts:lookup?key='+encodeURIComponent(key),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({idToken:m[1]}),signal:AbortSignal.timeout(8000)}).catch(()=>{throw new Fail(503,'identity')});
 if([400,401,403].includes(r.status))throw new Fail(401,'signed_out');if(!r.ok)throw new Fail(503,'identity');
 const u=(await r.json()).users?.[0];if(!u||u.localId!==c.sub||u.disabled||(u.validSince&&c.auth_time<Number(u.validSince)))throw new Fail(401,'signed_out');
 return{uid:c.sub,email:typeof u.email==='string'?u.email.slice(0,254):'',token:m[1]};
}
async function reviewer(request,env,fetcher){
 const who=await identify(request,env.ADMIN_PROJECT,env.ADMIN_KEY,fetcher),base=`projects/${env.ADMIN_PROJECT}/databases/(default)/documents/`;
 const get=async p=>{const r=await fetcher('https://firestore.googleapis.com/v1/'+base+p+'/'+who.uid,{headers:{Authorization:'Bearer '+who.token},signal:AbortSignal.timeout(8000)}).catch(()=>{throw new Fail(503,'role')});if([401,403,404].includes(r.status))return null;if(!r.ok)throw new Fail(503,'role');return r.json()};
 const [user,admin]=await Promise.all([get('users'),get('admins')]);
 if(user?.fields?.active?.booleanValue!==true||admin?.name!==base+'admins/'+who.uid)throw new Fail(403,'not_super');
 return who;
}
const body=async r=>{const t=await r.text();if(t.length>2000)throw new Fail(413,'too_large');try{const v=JSON.parse(t);if(v&&typeof v==='object')return v}catch{}throw new Fail(400,'bad_request')};
const view=r=>r?{status:r.status,name:r.name,reason:r.reason||''}:{status:'none'};
export async function handle(request,env,fetcher=fetch){
 const url=new URL(request.url),origin=request.headers.get('origin')||'',ok=ORIGINS.has(origin);
 const H={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff',Vary:'Origin',...(ok?{'Access-Control-Allow-Origin':origin}:{})};
 const send=(d,s=200)=>new Response(JSON.stringify(d),{status:s,headers:{...H,'Content-Type':'application/json; charset=utf-8'}});
 if(!ok)return send({error:'origin'},403);
 if(request.method==='OPTIONS')return new Response(null,{status:204,headers:{...H,'Access-Control-Allow-Methods':'GET,POST','Access-Control-Allow-Headers':'authorization,content-type','Access-Control-Max-Age':'600'}});
 try{
  const route=request.method+' '+url.pathname,now=Date.now(),db=env.DB;
  const mine=uid=>db.prepare('SELECT * FROM names WHERE uid=?').bind(uid).first();
  if(route==='GET /me'){const u=await identify(request,env.MEMBER_PROJECT,env.MEMBER_KEY,fetcher);return send(view(await mine(u.uid)))}
  if(route==='POST /request'){
   const u=await identify(request,env.MEMBER_PROJECT,env.MEMBER_KEY,fetcher),name=cleanName((await body(request)).name);if(!validName(name))throw new Fail(400,'name');
   const old=await mine(u.uid);if(old?.status==='approved')throw new Fail(409,'approved');if(old&&now-old.updated_at<3000)throw new Fail(429,'slow_down');
   await db.prepare("INSERT INTO names(uid,email,name,status,reason,created_at,updated_at) VALUES(?,?,?,'pending','',?,?) ON CONFLICT(uid) DO UPDATE SET email=excluded.email,name=excluded.name,status='pending',reason='',updated_at=excluded.updated_at WHERE names.status<>'approved'").bind(u.uid,u.email,name,now,now).run();
   return send(view(await mine(u.uid)));
  }
  if(route==='GET /admin/list'){await reviewer(request,env,fetcher);const r=await db.prepare("SELECT uid,email,name,status,reason,updated_at,(SELECT COUNT(*) FROM names b WHERE b.name=a.name AND b.uid<>a.uid AND b.status='approved') AS taken FROM names a ORDER BY status='pending' DESC,updated_at DESC LIMIT 500").all();return send({items:r.results})}
  if(route==='POST /admin/decide'){
   const who=await reviewer(request,env,fetcher),b=await body(request),action=b.action,reason=typeof b.reason==='string'?b.reason.trim().slice(0,200):'';
   if(!/^[A-Za-z0-9_-]{1,128}$/.test(b.uid||'')||!['approved','rejected'].includes(action))throw new Fail(400,'bad_request');
   const row=await mine(b.uid);if(!row)throw new Fail(404,'missing');
   // The reviewer decides on the name they were looking at, never on one swapped in afterwards.
   if(row.name!==b.name||row.updated_at!==b.updated_at)throw new Fail(409,'changed');
   if(action==='approved'&&await db.prepare("SELECT 1 FROM names WHERE name=? AND uid<>? AND status='approved'").bind(row.name,row.uid).first())throw new Fail(409,'taken');
   let r;try{[r]=await db.batch([db.prepare('UPDATE names SET status=?,reason=?,updated_at=? WHERE uid=? AND updated_at=?').bind(action,action==='rejected'?reason:'',now,row.uid,row.updated_at),
    db.prepare('INSERT INTO log(at,reviewer,uid,name,action,reason) VALUES(?,?,?,?,?,?)').bind(now,who.uid,row.uid,row.name,action,reason)])}catch(e){if(/UNIQUE/.test(e.message))throw new Fail(409,'taken');throw e}
   if(r.meta?.changes===0)throw new Fail(409,'changed');return send({ok:true});
  }
  throw new Fail(404,'not_found');
 }catch(e){return send({error:e instanceof Fail?e.message:'server'},e instanceof Fail?e.status:500)}
}
export default{fetch:(r,env)=>handle(r,env)};
