// Colleagues' names: everyone can work at once, doubtful names are listed here. The service checks the live Super Admin role on every call; this file grants nothing.
import {translate as t} from './config.mjs';
const API='https://spower-sales-names-beta.weiqianchan33.workers.dev';
let dialog,items=[],people='',busy=false,open=false;
// Passed by the system and not looked at yet. Once an admin presses OK it counts as confirmed by hand.
const auto=x=>x.status!=='blocked'&&!x.checked&&!x.owner,doubt=x=>x.why?0:1;
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n};
const errors={owner:['您自己的账号不能 Block。','Your own account cannot be blocked.'],reserved:['这是保留的名字，不能给别人用。','This name is reserved.'],changed:['对方刚改了名称，已重新载入，请再看一次。','The name just changed. The list was reloaded, please check again.'],not_super:['此帐号不是超级管理员。','This account is not a Super Admin.']};
const message=e=>t(...(errors[e.message]||['暂时无法连接，请稍后再试。','Service unavailable. Try again later.']));
async function call(path,body){
 const me=window.__v2?.ME;if(!me)throw Error('signed_out');
 const r=await fetch(API+path,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+await me.getIdToken(),...(body?{'Content-Type':'application/json'}:{})},body:body&&JSON.stringify(body),cache:'no-store',signal:AbortSignal.timeout(12000)});
 const d=await r.json().catch(()=>({}));if(!r.ok)throw Error(d.error||'server');return d;
}
function badge(){const b=document.querySelector('#system-admin [data-act=names] b'),n=items.filter(auto).length;if(b)b.textContent=t('同事名字','Colleagues')+(n?' ('+n+')':'');const tab=document.querySelector('#deskNav [data-tab=system]');if(tab){let c=tab.querySelector('.name-count');if(!n)c?.remove();else{if(!c){c=el('em',null,'name-count');tab.lastChild.before(c)}c.textContent=n;c.setAttribute('aria-label',n+t(' 个名字自动通过，请核查',' names passed automatically, please check'))}}}
async function reload(){const d=await call('/admin/list');items=d.items;people=d.people;open=d.open===true;badge()}
window.countSpowerNames=()=>reload().catch(()=>{});
const say=s=>{dialog.querySelector('[role=status]').textContent=s};
async function decide(row,action){
 if(busy)return;busy=true;say(t('保存中…','Saving…'));let note='';
 try{await call('/admin/decide',{uid:row.uid,name:row.name,updated_at:row.updated_at,action})}catch(e){note=message(e)}
 try{await reload()}catch(e){note||=message(e)}busy=false;draw();say(note);
}
const when=v=>new Date(v).toLocaleString(document.documentElement.lang==='en'?'en-MY':'zh-CN',{timeZone:'Asia/Kuala_Lumpur',dateStyle:'medium',timeStyle:'short'});
const reasonText=w=>{const [k,x]=w.split('|');return({
 unlisted:people.trim()?t('不在同事名单里','Not on the staff list'):t('还没有放同事名单','No staff list yet'),
 odd:t('看起来像乱打的','Looks like random typing'),same:t('跟已经在用的「'+x+'」同一个人或同名','Same person or name as “'+x+'”, already in use'),
 like:t('跟已经在用的「'+x+'」很像','Very close to “'+x+'”, already in use'),near:t('很像名单里的「'+x+'」，可能打错字','Close to “'+x+'” on the list, maybe a typo'),
 blocked:t('跟被 Block 的名字很像','Close to a blocked name'),changed:t('原本填「'+x+'」，后来改名','Changed from “'+x+'”')})[k]||w};
function line(row){
 const li=el('li'),info=el('div'),acts=el('div',null,'acts');const name=el('b',row.name+' '),tag=el('small',row.owner?t('您自己','You'):row.status==='blocked'?t('已 Block','Blocked'):auto(row)?row.status==='watch'&&!open?t('等待确认','Waiting'):t('自动通过','Automatic'):t('管理员手动通过','Confirmed by admin'));tag.dataset.tag='';tag.style.cssText='display:inline-block;margin-left:6px;padding:2px 8px;border:1px solid currentColor;border-radius:9px;font-weight:600;'+(auto(row)?'color:#c47a00':'opacity:.75');name.append(tag);info.append(name,el('small',row.email+' · '+when(row.updated_at)));
 if(auto(row)&&row.why)for(const w of row.why.split('\n').filter(Boolean))info.append(el('small',reasonText(w),'warn'));
 const button=(text,fn,cls)=>{const b=el('button',text,cls);b.type='button';b.onclick=fn;acts.append(b)};
 if(row.owner)acts.append(el('small',t('您自己的账号','Your account')));
 else{if(row.status!=='approved'||auto(row))button(row.status==='blocked'?t('解除','Unblock'):t('核查过，没问题','Checked, OK'),()=>decide(row,'ok'),'gold');if(row.status!=='blocked')button('Block',()=>decide(row,'block'))}
 li.append(info,acts);return li;
}
function draw(){
 dialog.querySelector('h2').textContent=t('同事名字','Colleagues');dialog.querySelector('header button').textContent=t('关闭','Close');
 const host=dialog.querySelector('[data-list]'),was=host.querySelector('details'),opened=was?.open,typed=was?.querySelector('textarea').value;host.replaceChildren();
 for(const [key,zh,en] of [['auto','自动通过，请再核查','Passed automatically, please check'],['hand','已核查','Checked'],['blocked','已 Block','Blocked']]){
  const rows=items.filter(x=>key==='auto'?auto(x):key==='blocked'?x.status==='blocked':x.status!=='blocked'&&!auto(x));if(key==='auto')rows.sort((a,b)=>doubt(a)-doubt(b)||b.updated_at-a.updated_at);if(!rows.length&&key!=='auto')continue;
  host.append(el('h3',t(zh,en)+' · '+rows.length));
  if(key==='auto')host.append(el('p',rows.length?open?t('他们填了名字就通过了，已经能报价，也看得到佣金范围。不认识的请按 Block。','They passed as soon as they gave a name: they can quote and see the commission range. Block anyone you do not know.'):t('他们已经能报价。标着「等待确认」的还看不到佣金。','They can already quote. Those marked Waiting do not see commission yet.'):t('没有要核查的名字。','No names to check.')));
  if(rows.length){const ul=el('ul');ul.append(...rows.map(line));host.append(ul)}
 }
 const box=el('details'),area=el('textarea'),save=el('button',t('保存名单','Save list'),'gold'),n=people.split('\n').filter(x=>x.trim()).length;box.open=opened??!n;
 box.append(el('summary',t('同事名单','Staff list')+' · '+n),el('p',t('一行一个人。同一个人有别的叫法，用 / 隔开，例如 ALEX TAN / AT。','One person per line. Separate other names with /, for example ALEX TAN / AT.')),area,save);
 area.rows=8;area.value=typed??people;area.setAttribute('aria-label',t('同事名单','Staff list'));save.type='button';
 save.onclick=async()=>{if(busy)return;busy=true;say(t('保存中…','Saving…'));let note='';try{const d=await call('/admin/people',{text:area.value});note=t('名单已保存，','List saved. ')+d.people+t(' 人。',' people.')+(d.passed?t('刚放行 ','Now confirmed: ')+d.passed+t(' 人。','.'):'');await reload();host.querySelector('details')?.remove()}catch(e){note=message(e)}busy=false;draw();say(note)};
 host.append(box);
}
window.openSpowerNames=async()=>{
 if(!window.__v2?.IS_ADMIN)return;
 if(!dialog){dialog=el('dialog');dialog.id='namesDialog';const h=el('header'),c=el('button');c.type='button';c.onclick=()=>dialog.close();h.append(el('h2'),c);const s=el('p');s.setAttribute('role','status');const l=el('div');l.dataset.list='';dialog.append(h,s,l);document.body.append(dialog);
  window.addEventListener('spower-auth-change',()=>{if(!window.__v2){items=[];people='';badge();dialog.close();dialog.querySelector('[data-list]').replaceChildren()}})}
 draw();dialog.showModal();say(t('载入中…','Loading…'));try{await reload();draw();say('')}catch(e){say(message(e))}
};
// The number stays current while the console is open.
setInterval(()=>{if(window.__v2&&!document.hidden&&!busy&&!dialog?.open)window.countSpowerNames()},180000);
