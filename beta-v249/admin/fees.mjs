// Extra charges used by the quotation centre. Everyone reads them there; only the owner's account may change them, checked by the price service on every call.
import {translate as t} from './config.mjs';
const API='https://spower-price-desk.weiqianchan33.workers.dev/';
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n};
const SINGLE=[['rc','RC Block','RC Block','每个','each'],['rsd','RSD','RSD','每个，2 片板 1 个','each, 1 per 2 panels'],['ct','CT 线','CT cable','每米','per metre'],['dc','DC 线','DC cable','每米','per metre'],['sky','Skylift','Skylift','每次','each time']];
let dialog,data=null,draft=null,step='edit',busy=false;
const rm=v=>v==null?t('没有定价','No price'):v===0?t('不接受','Not accepted'):'RM '+(v/100).toLocaleString('en-MY',{maximumFractionDigits:2});
const when=v=>new Date(v).toLocaleString(document.documentElement.lang==='en'?'en-MY':'zh-CN',{timeZone:'Asia/Kuala_Lumpur',dateStyle:'medium',timeStyle:'short'});
async function call(op,body){
 const headers={'Content-Type':'application/json'};if(op!=='fees'){const me=window.__v2?.ME;if(!me)throw Error('signed_out');headers.Authorization='Bearer '+await me.getIdToken()}
 const r=await fetch(API+op,{method:'POST',headers,body:JSON.stringify(body||{}),cache:'no-store',signal:AbortSignal.timeout(12000)});if(!r.ok)throw Error(String(r.status));return r.json();
}
const say=(s,bad)=>{const p=dialog.querySelector('[role=status]');p.textContent=s;p.classList.toggle('bad',!!bad)};
const why=e=>e.message==='403'?t('只有老板的账号可以改。','Only the owner\'s account can change this.'):e.message==='409'?t('刚刚有人改过，已重新载入，请再看一次。','It was just changed. Reloaded, please check again.'):e.message==='400'?t('有数字不对，没有保存。','A number is not valid. Nothing was saved.'):t('暂时无法连接，没有保存。','Service unavailable. Nothing was saved.');
const rowName=r=>(r.phase===1?t('单相 ','Single phase '):t('三相 ','Three phase '))+r.kw.join(' / ')+' kW';
// Typed RM to sen. Empty means no fixed price, so sales type it themselves.
function sen(text,zero){const s=text.trim().replaceAll(',','');if(!s)return null;if(!/^\d+(\.\d{1,2})?$/.test(s))throw Error('number');const v=Math.round(Number(s)*100);if(v>1e8||!zero&&v===0)throw Error('number');return v}
const flat=f=>[...f.cable.flatMap(r=>[[rowName(r)+' · 10mm²',r.mm10],[rowName(r)+' · 16mm²',r.mm16]]),...SINGLE.map(([k,zh,en])=>[t(zh,en),f[k]])];
function changes(a,b){const old=new Map(flat(a)),next=new Map(flat(b)),out=[];for(const [k,v] of next)if(!old.has(k)||old.get(k)!==v)out.push([k,old.has(k)?rm(old.get(k)):'—',rm(v)]);for(const [k,v] of old)if(!next.has(k))out.push([k,rm(v),t('拿掉','Removed')]);return out}
function draw(){
 dialog.querySelector('h2').textContent=t('附加收费','Extra charges');dialog.querySelector('header button').textContent=t('关闭','Close');
 const host=dialog.querySelector('[data-body]');host.replaceChildren();if(!data)return;
 if(step==='check')return check(host);
 host.append(el('p',t('最后更新 ','Last updated ')+when(data.at)+t(' · 第 ',' · version ')+data.rev+t(' 版','')));
 host.append(el('p',t('这些钱全归公司：没有佣金，最低可卖价会跟着加。空白 = 没有定价，由 Sales 自己填。0 = 这个尺寸不接受。','All of it goes to the company: no commission, and the lowest price rises by the same amount. Empty = no fixed price, sales type it. 0 = size not accepted.')));
 host.append(el('h3',t('AC 线（每米 RM）','AC cable (RM per metre)')),el('p',t('超过 15 米的部分，还有 ATS 改装屋外要用的线，都照这张表。','Used for the length beyond 15 m and for moving the ATS outside.')));
 const table=el('table'),head=el('tr');for(const w of [t('逆变器','Inverter'),'10mm²','16mm²',''])head.append(el('th',w));table.append(head);
 draft.cable.forEach((r,n)=>{const tr=el('tr'),name=el('td');
  if(r.fresh){const p=el('select');p.add(new Option(t('单相','Single phase'),'1'));p.add(new Option(t('三相','Three phase'),'3'));p.value=String(r.phase);p.onchange=()=>{r.phase=Number(p.value)};const k=el('input');k.value=r.kwText;k.placeholder='kW, 4 / 5';k.setAttribute('aria-label','kW');k.oninput=()=>{r.kwText=k.value};name.append(p,k)}else name.append(rowName(r));tr.append(name);
  for(const m of ['mm10','mm16']){const td=el('td'),i=el('input');i.inputMode='decimal';i.value=r[m];i.setAttribute('aria-label',(r.fresh?'':rowName(r)+' ')+(m==='mm10'?'10mm²':'16mm²'));i.oninput=()=>{r[m]=i.value};td.append(i);tr.append(td)}
  const td=el('td'),off=el('button','×');off.type='button';off.setAttribute('aria-label',t('拿掉这一行','Remove this row'));off.onclick=()=>{draft.cable.splice(n,1);draw()};td.append(off);tr.append(td);table.append(tr)});
 host.append(table);const add=el('button',t('＋ 加一个容量','＋ Add a size'));add.type='button';add.onclick=()=>{draft.cable.push({fresh:true,phase:1,kwText:'',mm10:'',mm16:''});draw()};host.append(add);
 host.append(el('h3',t('其他（RM）','Other (RM)')));const grid=el('div',null,'fee-grid');for(const [k,zh,en,uz,ue] of SINGLE){const l=el('label'),i=el('input');l.append(el('span',t(zh,en)+' · '+t(uz,ue)),i);i.inputMode='decimal';i.value=draft[k];i.placeholder=t('没有定价','No price');i.oninput=()=>{draft[k]=i.value};grid.append(l)}host.append(grid);
 const acts=el('div',null,'actions'),next=el('button',t('看改了什么','Review changes'),'gold'),back=el('button',t('拿回上一版','Load the version before'));next.type=back.type='button';next.onclick=review;back.disabled=!data.before;back.onclick=()=>{draft=open(data.before.fees);draw();say(t('已放进 ','Loaded the prices of ')+when(data.before.at)+t(' 的价钱，还没保存。','. Not saved yet.'))};acts.append(next,back);host.append(acts);
}
const open=f=>({cable:f.cable.map(r=>({phase:r.phase,kw:[...r.kw],mm10:r.mm10==null?'':String(r.mm10/100),mm16:r.mm16==null?'':String(r.mm16/100)})),...Object.fromEntries(SINGLE.map(([k])=>[k,f[k]==null?'':String(f[k]/100)]))});
let ready=null;
function review(){
 try{
  const seen=new Set();ready={cable:draft.cable.map(r=>{const kw=r.fresh?r.kwText.split(/[\s,\/、]+/).filter(Boolean).map(Number):r.kw;if(!kw.length||kw.some(k=>!(k>0&&k<=200)))throw Error('kw');for(const k of kw){const id=r.phase+'|'+k;if(seen.has(id))throw Error('twice');seen.add(id)}return{phase:r.phase,kw,mm10:sen(r.mm10,true),mm16:sen(r.mm16,true)}}),...Object.fromEntries(SINGLE.map(([k])=>[k,sen(draft[k],false)]))};
 }catch(e){return say({kw:t('新加的容量还没填 kW。','Enter the kW of the new size.'),twice:t('有一个容量重复了。','One size appears twice.')}[e.message]||t('有数字不对：只能填数字，最多两位小数。','A number is not valid: digits only, up to 2 decimals.'),true)}
 if(!changes(data.fees,ready).length)return say(t('没有改动。','Nothing changed.'));step='check';say('');draw();
}
function check(host){
 host.append(el('h3',t('确认这些改动','Confirm these changes')));const table=el('table');const h=el('tr');for(const w of ['',t('现在','Now'),t('改成','New')])h.append(el('th',w));table.append(h);
 for(const [k,a,b] of changes(data.fees,ready)){const tr=el('tr');tr.append(el('td',k),el('td',a),el('td',b,'new'));table.append(tr)}host.append(table,el('p',t('确认后，同事下一次按「计算」就用新价。已经保存的报价不会变。','After you confirm, colleagues get the new prices at their next calculation. Saved quotations do not change.')));
 const acts=el('div',null,'actions'),yes=el('button',t('确认，开始用新价','Confirm and use the new prices'),'gold'),no=el('button',t('返回修改','Go back'));yes.type=no.type='button';no.onclick=()=>{step='edit';say('');draw()};
 yes.onclick=async()=>{if(busy)return;busy=true;yes.disabled=no.disabled=true;say(t('保存中…','Saving…'));try{data=await call('fees-change',{rev:data.rev,fees:ready});draft=open(data.fees);step='edit';draw();say(t('已保存，新价开始用了。','Saved. The new prices are in use.'))}catch(e){const m=why(e);if(e.message==='409'){try{data=await call('fees');draft=open(data.fees)}catch{}}step='edit';draw();say(m,true)}busy=false};
 acts.append(yes,no);host.append(acts);
}
window.openSpowerFees=async()=>{
 if(!window.__v2?.IS_ADMIN)return;
 if(!dialog){dialog=el('dialog');dialog.id='feesDialog';const h=el('header'),c=el('button');c.type='button';c.onclick=()=>dialog.close();h.append(el('h2'),c);const s=el('p');s.setAttribute('role','status');const b=el('div');b.dataset.body='';dialog.append(h,b,s);document.body.append(dialog);
  window.addEventListener('spower-auth-change',()=>{if(!window.__v2){data=draft=ready=null;dialog.close()}});new MutationObserver(()=>{if(dialog.open)draw()}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})}
 step='edit';data=null;draw();dialog.showModal();say(t('载入中…','Loading…'));try{data=await call('fees');draft=open(data.fees);draw();say('')}catch{say(t('暂时无法连接，请稍后再试。','Service unavailable. Try again later.'),true)}
};
