// Agreement drafts (seven days) and quotation records (ninety days without a change) that follow a colleague from one device to another.
// Who may use it: a Google account whose sales name is approved. The name service checks the sign-in with Google on every call.
// Every person has a private store of their own (a Durable Object named after the account); records are encrypted before they are written.
import {DurableObject} from 'cloudflare:workers';
import {createDrafts,LIMITS,QUOTES} from './store.mjs';
const SITES={'https://spower-tools.pages.dev':'live','https://workshop-beta.spower-tools.pages.dev':'beta'};
class Fail extends Error{constructor(status,code){super(code);this.status=status}}
export async function who(request,names){
 const m=/^Bearer ([A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+)$/.exec(request.headers.get('authorization')||'');if(!m||m[1].length>8000)throw new Fail(401,'signed_out');
 const r=await names.fetch('https://names/me',{headers:{Authorization:'Bearer '+m[1],Origin:request.headers.get('origin')}}).catch(()=>{throw new Fail(503,'names')});
 if(r.status===401)throw new Fail(401,'signed_out');if(!r.ok)throw new Fail(503,'names');
 if((await r.json()).status!=='approved')throw new Fail(403,'name_not_approved');
 // Only now, with the token accepted, is the account id inside it trusted.
 const p=m[1].split('.')[1].replace(/-/g,'+').replace(/_/g,'/'),uid=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(p),c=>c.charCodeAt(0)))).sub;
 if(!/^[A-Za-z0-9_-]{1,128}$/.test(uid||''))throw new Fail(401,'signed_out');return uid}
export async function handle(request,env){
 const origin=request.headers.get('origin')||'',site=SITES[origin],H={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff',Vary:'Origin',...(site?{'Access-Control-Allow-Origin':origin}:{})};
 const send=(d,s=200)=>new Response(JSON.stringify(d),{status:s,headers:{...H,'Content-Type':'application/json; charset=utf-8'}});
 if(!site)return send({error:'origin'},403);
 if(request.method==='OPTIONS')return new Response(null,{status:204,headers:{...H,'Access-Control-Allow-Methods':'POST','Access-Control-Allow-Headers':'authorization,content-type','Access-Control-Max-Age':'600'}});
 try{
  const kind={'/v1/sync':'','/v1/quotes':'quotes:'}[new URL(request.url).pathname];if(kind===undefined)throw new Fail(404,'not_found');if(request.method!=='POST')throw new Fail(405,'method');
  if(Number(request.headers.get('content-length'))>LIMITS.body)throw new Fail(413,'too_large');
  const uid=await who(request,env.NAMES),text=await request.text();if(text.length>LIMITS.body)throw new Fail(413,'too_large');
  // Account ids never hold a colon, so the two kinds cannot meet in one store.
  const name=site+':'+kind+uid,r=await env.STORE.get(env.STORE.idFromName(name)).sync(name,text,!!kind);return send(r.body,r.status);
 }catch(e){return send({error:e instanceof Fail?e.message:'server'},e instanceof Fail?e.status:500)}
}
export class Drafts extends DurableObject{
 constructor(ctx,env){super(ctx,env);this.calls=[];ctx.blockConcurrencyWhile(async()=>this.use(await ctx.storage.get('quotes')===true))}
 use(quotes){if(this.drafts&&this.quotes===quotes)return;this.quotes=quotes;this.drafts=createDrafts({sql:this.ctx.storage.sql,secret:this.env.DRAFT_KEY,limits:quotes?QUOTES:LIMITS})}
 async sync(owner,text,quotes=false){
  const now=Date.now();this.calls=this.calls.filter(t=>now-t<60000);if(this.calls.length>=60)return{status:429,body:{error:'slow_down'}};this.calls.push(now);
  let input;try{input=JSON.parse(text)}catch{return{status:400,body:{error:'bad_request'}}}
  this.use(quotes);if(quotes)await this.ctx.storage.put('quotes',true);
  const out=await this.ctx.blockConcurrencyWhile(()=>this.drafts.sync(owner,input).catch(()=>({error:'server'})));
  if(out.error)return{status:out.error==='server'?500:400,body:out};
  await this.ctx.storage.setAlarm(now+6*36e5);return{status:200,body:out}}
 // Old drafts are removed even if the person never comes back.
 async alarm(){if(this.drafts.sweep())await this.ctx.storage.setAlarm(Date.now()+6*36e5);else await this.ctx.storage.deleteAll()}
}
export default{fetch:handle};
