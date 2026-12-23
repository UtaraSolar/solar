// Sales name review. The service checks the live Super Admin role on every call; this file grants nothing.
import {translate as t} from './config.mjs';
const API='https://spower-sales-names.weiqianchan33.workers.dev';
let dialog,items=[],busy=false,open=null;
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n};
const errors={taken:['这个名称已经给了另一位同事。','Another colleague already has this name.'],changed:['对方刚改了名称，已重新载入，请再看一次。','The name just changed. The list was reloaded, please check again.'],not_super:['此帐号不是超级管理员。','This account is not a Super Admin.']};
const message=e=>t(...(errors[e.message]||['暂时无法连接，请稍后再试。','Service unavailable. Try again later.']));
async function call(path,body){
 const me=window.__v2?.ME;if(!me)throw Error('signed_out');
 const r=await fetch(API+path,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+await me.getIdToken(),...(body?{'Content-Type':'application/json'}:{})},body:body&&JSON.stringify(body),cache:'no-store',signal:AbortSignal.timeout(12000)});
 const d=await r.json().catch(()=>({}));if(!r.ok)throw Error(d.error||'server');return d;
}
function badge(){const b=document.querySelector('#system-admin [data-act=names] b'),n=items.filter(x=>x.status==='pending').length;if(b)b.textContent=t('名称审核','Name review')+(n?' ('+n+')':'')}
async function reload(){items=(await call('/admin/list')).items;badge()}
window.countSpowerNames=()=>reload().catch(()=>{});
const say=s=>{dialog.querySelector('[role=status]').textContent=s};
async function decide(row,action,reason=''){
 if(busy)return;busy=true;say(t('保存中…','Saving…'));let note='';
 try{await call('/admin/decide',{uid:row.uid,name:row.name,updated_at:row.updated_at,action,reason});open=null}catch(e){note=message(e)}
 try{await reload()}catch(e){note||=message(e)}busy=false;draw();say(note);
}
function line(row){
 const li=el('li'),info=el('div'),acts=el('div',null,'acts');info.append(el('b',row.name),el('small',row.email+' · '+new Date(row.updated_at).toLocaleString(document.documentElement.lang==='en'?'en-MY':'zh-CN',{timeZone:'Asia/Kuala_Lumpur',dateStyle:'medium',timeStyle:'short'})));
 if(row.reason)info.append(el('small',t('原因：','Reason: ')+row.reason));
 if(row.taken&&row.status!=='approved')info.append(el('small',t('这个名称已经有人使用','This name is already in use'),'warn'));
 const button=(text,fn,cls)=>{const b=el('button',text,cls);b.type='button';b.onclick=fn;acts.append(b);return b};
 if(row.status!=='approved')button(t('通过','Approve'),()=>decide(row,'approved'),'gold').disabled=!!row.taken;
 if(row.status!=='rejected')button(row.status==='approved'?t('撤回','Withdraw'):t('不通过','Decline'),()=>{open=open===row.uid?null:row.uid;draw();dialog.querySelector('form input')?.focus()});
 li.append(info,acts);
 if(open===row.uid){const f=el('form'),i=el('input'),b=el('button',t('确认','Confirm'));i.maxLength=200;i.placeholder=t('原因（对方会看到，可留空）','Reason (they will see it, optional)');i.setAttribute('aria-label',i.placeholder);f.onsubmit=e=>{e.preventDefault();decide(row,'rejected',i.value)};f.append(i,b);li.append(f)}
 return li;
}
function draw(){
 dialog.querySelector('h2').textContent=t('名称审核','Name review');dialog.querySelector('header button').textContent=t('关闭','Close');
 const host=dialog.querySelector('[data-list]');host.replaceChildren();
 for(const [key,zh,en] of [['pending','待审核','Waiting'],['approved','已通过','Approved'],['rejected','未通过','Declined']]){
  const rows=items.filter(x=>x.status===key);if(!rows.length&&key!=='pending')continue;
  host.append(el('h3',t(zh,en)+' · '+rows.length));if(!rows.length){host.append(el('p',t('目前没有要审核的名称。','Nothing to review right now.')));continue}
  const ul=el('ul');ul.append(...rows.map(line));host.append(ul);
 }
}
window.openSpowerNames=async()=>{
 if(!window.__v2?.IS_ADMIN)return;
 if(!dialog){dialog=el('dialog');dialog.id='namesDialog';const h=el('header'),c=el('button');c.type='button';c.onclick=()=>dialog.close();h.append(el('h2'),c);const s=el('p');s.setAttribute('role','status');const l=el('div');l.dataset.list='';dialog.append(h,s,l);document.body.append(dialog);
  window.addEventListener('spower-auth-change',()=>{if(!window.__v2){items=[];open=null;dialog.close();dialog.querySelector('[data-list]').replaceChildren()}})}
 open=null;draw();dialog.showModal();say(t('载入中…','Loading…'));try{await reload();draw();say('')}catch(e){say(message(e))}
};
