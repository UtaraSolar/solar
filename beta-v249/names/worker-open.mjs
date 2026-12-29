// Sales names for the SPOWER tools centre, automatic edition (Beta). Colleagues can work at once; doubtful names wait for a look.
// Members sign in with Google (spower-tools-login-beta); reviewers are live Super Admins of spower-crm.
// Google validates every token on each call. A block belongs to the account, not to the name.
import {DurableObject} from 'cloudflare:workers';
const ORIGINS=new Set(['https://workshop-beta.spower-tools.pages.dev','https://spower-tools.pages.dev']);
export const cleanName=v=>typeof v==='string'?v.normalize('NFKC').toUpperCase().replace(/[.\s]/gu,''):'';
export const validName=n=>/^[A-Z0-9一-龥'_-]{1,48}$/u.test(n);
class Fail extends Error{constructor(status,code){super(code);this.status=status}}

// Names that look alike on screen share one skeleton.
export const skeleton=n=>n.replace(/['_-]/g,'').replace(/VV/g,'W').replace(/0/g,'O').replace(/[1L]/g,'I').replace(/5/g,'S').replace(/8/g,'B').replace(/2/g,'Z');
const OWNER=['QW','QUI','QUIWEI','WEIQUI','QUIL','QUILL','QUILLAN','WQ','QWEI'].map(skeleton),OWNER_PART=['QUILLAN','QUILAN','WEIQIAN'].map(skeleton);
export const ownerName=n=>{const s=skeleton(n);return OWNER.includes(s)||OWNER_PART.some(p=>s.includes(p))};
export function distance(a,b){let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const q=[i];for(let j=1;j<=b.length;j++)q[j]=Math.min(p[j]+1,q[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=q}return p[b.length]}
const alike=(a,b)=>{const x=skeleton(a),y=skeleton(b);return x===y||Math.min(x.length,y.length)>=4&&distance(x,y)<=1};
export function odd(n){
 if([...n].length<2||/^\d+$/.test(n)||/(.)\1{2,}/u.test(n))return true;
 if(/QWER|WERT|ASDF|SDFG|ZXCV|HJKL|1234|ABCD|TEST|ADMIN|NOBODY|NONAME/.test(n))return true;
 const letters=n.replace(/[^A-Z]/g,'');return letters.length>=5&&!/[AEIOUY]/.test(letters);
}
// One person per line; other names of the same person after / or =.
export const people=text=>String(text||'').split(/[\n,，;；]+/).map(l=>[...new Set(l.split(/[/=]/).map(cleanName).filter(validName))]).filter(l=>l.length);
// others: every other account's row. changed: this account was already waiting under a different name.
export function judge(name,list,others,changed){
 const why=[],who=list.find(p=>p.includes(name)),live=others.filter(o=>o.status!=='blocked');
 const same=live.find(o=>o.name===name||who?.includes(o.name));
 if(same)why.push('same|'+same.name);else if(!who){const like=live.find(o=>alike(o.name,name));if(like)why.push('like|'+like.name)}
 if(others.some(o=>o.status==='blocked'&&alike(o.name,name)))why.push('blocked');
 if(!who){why.push('unlisted');const near=list.flat().find(x=>alike(x,name));if(near)why.push('near|'+near);if(odd(name))why.push('odd')}
 if(changed)why.push('changed|'+changed);
 return why;
}

export class Roster extends DurableObject{
 constructor(ctx,env){super(ctx,env);this.sql=ctx.storage.sql;
  this.sql.exec("CREATE TABLE IF NOT EXISTS names(uid TEXT PRIMARY KEY,email TEXT,name TEXT,status TEXT,why TEXT,owner INTEGER DEFAULT 0,checked INTEGER DEFAULT 0,created_at INTEGER,updated_at INTEGER);CREATE TABLE IF NOT EXISTS log(at INTEGER,reviewer TEXT,uid TEXT,name TEXT,action TEXT);CREATE TABLE IF NOT EXISTS conf(k TEXT PRIMARY KEY,v TEXT)");
  // The first staff list comes with the service; after that the console owns it.
  if(env.STAFF&&!this.rows("SELECT 1 AS x FROM conf WHERE k='people'").length)this.save(env.STAFF,'first list',Date.now())}
 rows(q,...a){return this.sql.exec(q,...a).toArray()}
 conf(k){return this.rows('SELECT v FROM conf WHERE k=?',k)[0]?.v||''}
 row(uid){return this.rows('SELECT * FROM names WHERE uid=?',uid)[0]||null}
 // Names already approved in the present review stay approved.
 seed(items,now){for(const x of items)this.sql.exec("INSERT OR IGNORE INTO names(uid,email,name,status,why,owner,checked,created_at,updated_at) VALUES(?,?,?,'approved','',0,1,?,?)",x.uid,x.email,x.name,now,x.updated_at);this.sql.exec("INSERT OR REPLACE INTO conf VALUES('seeded','1')")}
 seeded(){return this.conf('seeded')==='1'}
 view(r,mail,owner,open){
  const banned=!owner&&mail&&this.rows("SELECT 1 AS x FROM names WHERE status='blocked' AND email=?",mail).length;
  if(r?.status==='blocked'||banned)return{status:'blocked'};
  if(!r)return{status:'none'};
  // An owner's name counts only on the owner's account.
  if(ownerName(r.name)&&!owner)return{status:'none'};
  return{status:'approved',name:r.name,commission:open===true||r.status==='approved',owner:!!owner&&r.status==='approved',...(owner&&r.status==='approved'?{check:this.rows("SELECT COUNT(*) AS n FROM names WHERE status<>'blocked' AND checked=0 AND owner=0")[0].n}:{})};
 }
 me(uid,mail,owner,open){if(owner)this.sql.exec("UPDATE names SET owner=1,status='approved',why='' WHERE uid=? AND (owner=0 OR status<>'approved')",uid);return this.view(this.row(uid),mail,owner,open)}
 ask(uid,mail,name,owner,now,open){
  const old=this.row(uid),seen=this.view(old,mail,owner);
  if(seen.status==='blocked')return{fail:[403,'blocked']};
  if(old&&now-old.updated_at<3000)return{fail:[429,'slow_down']};
  if(old?.status==='approved'&&seen.status==='approved')return{fail:[409,'approved']};
  if(ownerName(name)&&!owner)return{fail:[409,'reserved']};
  const changed=old&&old.name!==name&&!ownerName(old.name)?old.name:'';
  const why=owner?[]:judge(name,people(this.conf('people')),this.rows('SELECT name,status FROM names WHERE uid<>?',uid),changed),state=why.length?'watch':'approved';
  this.sql.exec('INSERT INTO names(uid,email,name,status,why,owner,checked,created_at,updated_at) VALUES(?,?,?,?,?,?,0,?,?) ON CONFLICT(uid) DO UPDATE SET email=excluded.email,name=excluded.name,status=excluded.status,why=excluded.why,checked=0,updated_at=excluded.updated_at',uid,mail,name,state,why.join('\n'),owner?1:0,now,now);
  this.sql.exec('INSERT INTO log VALUES(?,?,?,?,?)',now,'auto',uid,name,state);return{view:this.me(uid,mail,owner,open)};
 }
 list(){return{items:this.rows("SELECT uid,email,name,status,why,owner,checked,updated_at FROM names ORDER BY status='watch' DESC,updated_at DESC LIMIT 500"),people:this.conf('people')}}
 decide(uid,name,at,action,who,now){
  const r=this.row(uid);if(!r)return{fail:[404,'missing']};if(r.name!==name||r.updated_at!==at)return{fail:[409,'changed']};
  if(r.owner)return{fail:[409,'owner']};
  if(action==='ok'&&ownerName(r.name))return{fail:[409,'reserved']};
  this.sql.exec("UPDATE names SET status=?,why=CASE WHEN ?='approved' THEN '' ELSE why END,checked=1,updated_at=? WHERE uid=?",action==='ok'?'approved':'blocked',action==='ok'?'approved':'',now,uid);
  this.sql.exec('INSERT INTO log VALUES(?,?,?,?,?)',now,who,uid,name,action);return{ok:true};
 }
 // Saving the list looks again at everyone who is still waiting. Nobody is ever downgraded or unblocked by a list.
 save(text,who,now){
  this.sql.exec("INSERT OR REPLACE INTO conf VALUES('people',?)",text);const list=people(text);let passed=0;
  for(const r of this.rows("SELECT * FROM names WHERE status='watch' ORDER BY created_at")){
   const kept=r.why.split('\n').filter(x=>x.startsWith('changed')),why=[...judge(r.name,list,this.rows('SELECT name,status FROM names WHERE uid<>?',r.uid),''),...kept];
   if(!why.length)passed++;this.sql.exec('UPDATE names SET status=?,why=? WHERE uid=?',why.length?'watch':'approved',why.join('\n'),r.uid);
  }
  this.sql.exec('INSERT INTO log VALUES(?,?,?,?,?)',now,who,'','','people '+list.length);return{people:list.length,passed};
 }
}

const hash=async t=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)))].map(b=>b.toString(16).padStart(2,'0')).join('');
async function identify(request,projectId,key,fetcher){
 const m=/^Bearer ([A-Za-z0-9_.-]{20,8000})$/.exec(request.headers.get('authorization')||'');if(!m)throw new Fail(401,'signed_out');
 let c;try{const d=v=>JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(v.replace(/-/g,'+').replace(/_/g,'/')),x=>x.charCodeAt(0))));const p=m[1].split('.');c=d(p[1]);const s=Date.now()/1000;
  if(p.length!==3||d(p[0]).alg!=='RS256'||c.aud!==projectId||c.iss!=='https://securetoken.google.com/'+projectId||!/^[A-Za-z0-9_-]{1,128}$/.test(c.sub)||!(c.exp>s))throw 0}catch{throw new Fail(401,'signed_out')}
 const r=await fetcher('https://identitytoolkit.googleapis.com/v1/accounts:lookup?key='+encodeURIComponent(key),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({idToken:m[1]}),signal:AbortSignal.timeout(8000)}).catch(()=>{throw new Fail(503,'identity')});
 if([400,401,403].includes(r.status))throw new Fail(401,'signed_out');if(!r.ok)throw new Fail(503,'identity');
 const u=(await r.json()).users?.[0];if(!u||u.localId!==c.sub||u.disabled||(u.validSince&&c.auth_time<Number(u.validSince)))throw new Fail(401,'signed_out');
 const email=typeof u.email==='string'?u.email.slice(0,254).toLowerCase():'',google=!!email&&u.emailVerified===true&&(u.providerUserInfo||[]).some(p=>p.providerId==='google.com'&&p.email?.toLowerCase()===email);
 return{uid:c.sub,email,google,token:m[1]};
}
async function reviewer(request,env,fetcher){
 const who=await identify(request,env.ADMIN_PROJECT,env.ADMIN_KEY,fetcher),base=`projects/${env.ADMIN_PROJECT}/databases/(default)/documents/`;
 const get=async p=>{const r=await fetcher('https://firestore.googleapis.com/v1/'+base+p+'/'+who.uid,{headers:{Authorization:'Bearer '+who.token},signal:AbortSignal.timeout(8000)}).catch(()=>{throw new Fail(503,'role')});if([401,403,404].includes(r.status))return null;if(!r.ok)throw new Fail(503,'role');return r.json()};
 const [user,admin]=await Promise.all([get('users'),get('admins')]);
 if(user?.fields?.active?.booleanValue!==true||admin?.name!==base+'admins/'+who.uid)throw new Fail(403,'not_super');
 return who;
}
const body=async(r,max=2000)=>{const t=await r.text();if(t.length>max)throw new Fail(413,'too_large');try{const v=JSON.parse(t);if(v&&typeof v==='object')return v}catch{}throw new Fail(400,'bad_request')};
export async function handle(request,env,fetcher=fetch){
 // OPEN names the rosters (beta, live) where any name passes at once. Doubtful ones are still marked in the console, a block still counts.
 const url=new URL(request.url),origin=request.headers.get('origin')||'',ok=ORIGINS.has(origin);
 const H={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff',Vary:'Origin',...(ok?{'Access-Control-Allow-Origin':origin}:{})};
 const send=(d,s=200)=>new Response(JSON.stringify(d),{status:s,headers:{...H,'Content-Type':'application/json; charset=utf-8'}});
 if(!ok)return send({error:'origin'},403);
 if(request.method==='OPTIONS')return new Response(null,{status:204,headers:{...H,'Access-Control-Allow-Methods':'GET,POST','Access-Control-Allow-Headers':'authorization,content-type','Access-Control-Max-Age':'600'}});
 try{
  const site=origin==='https://spower-tools.pages.dev'?'live':'beta',open=String(env.OPEN||'').split(',').includes(site),route=request.method+' '+url.pathname,now=Date.now(),book=env.ROSTER.get(env.ROSTER.idFromName(site)),done=r=>{if(r.fail)throw new Fail(...r.fail);return r};
  const ready=async()=>{if(!await book.seeded())await book.seed((await env.DB.prepare("SELECT uid,lower(email) AS email,name,updated_at FROM names WHERE status='approved'").all()).results,now)};
  const member=async()=>{const u=await identify(request,env.MEMBER_PROJECT,env.MEMBER_KEY,fetcher);await ready();return{...u,owner:u.google&&await hash(u.email)===env.OWNER_HASH}};
  if(route==='GET /me'){const u=await member();return send(await book.me(u.uid,u.email,u.owner,open))}
  if(route==='POST /request'){
   const u=await member(),name=cleanName((await body(request)).name);if(!u.google)throw new Fail(403,'google');if(!validName(name))throw new Fail(400,'name');
   return send(done(await book.ask(u.uid,u.email,name,u.owner,now,open)).view);
  }
  if(route==='GET /admin/list'){await reviewer(request,env,fetcher);await ready();return send({...await book.list(),open})}
  if(route==='POST /admin/decide'){
   const who=await reviewer(request,env,fetcher),b=await body(request);
   if(!/^[A-Za-z0-9_-]{1,128}$/.test(b.uid||'')||!['ok','block'].includes(b.action)||typeof b.name!=='string'||!Number.isSafeInteger(b.updated_at))throw new Fail(400,'bad_request');
   return send(done(await book.decide(b.uid,b.name,b.updated_at,b.action,who.uid,now)));
  }
  if(route==='POST /admin/people'){
   const who=await reviewer(request,env,fetcher),b=await body(request,20000);if(typeof b.text!=='string')throw new Fail(400,'bad_request');await ready();
   return send(await book.save(b.text,who.uid,now));
  }
  throw new Fail(404,'not_found');
 }catch(e){return send({error:e instanceof Fail?e.message:'server'},e instanceof Fail?e.status:500)}
}
export default{fetch:(r,env)=>handle(r,env)};
