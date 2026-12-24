/* The voting card on the home page and the panel behind it. Guests may vote; this device is remembered by a random number, nothing else. */
import {language} from '../notice-client.mjs?library=1';
import {ICON,date,drawBar,drawChoices,drawLine,drawResult,dress,glide,make,remaining,say,text,winners} from './view.mjs?v=2';
const LIVE='https://spower-update-voting.weiqianchan33.workers.dev',TEST='https://spower-update-voting-beta.weiqianchan33.workers.dev';
export const VOTE_API=location.hostname==='workshop-beta.spower-tools.pages.dev'?TEST:LIVE;
const KEY='spower-update-vote-v1',DAY=864e5,isID=x=>typeof x==='string'&&/^[a-f0-9-]{36}$/i.test(x);
function boot(host){
 const root=host.attachShadow({mode:'open'}),card=make('div'),layer=make('div');dress(root);root.append(card,layer);
 let me={},data=null,offset=0,got=0,tray=null,chosen=new Set(),forRound=0,draft={title:'',note:''},busy=false;
 try{me=JSON.parse(localStorage.getItem(KEY))||{}}catch{}
 // The first version kept its ideas as {id,title}; those can still be followed.
 me={voter:isID(me.voter)?me.voter:crypto.randomUUID(),ideas:[...new Set([...(me.ideas||[]),...(me.submitted||[]).map(x=>x?.id)])].filter(isID).slice(-20)};
 const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(me))}catch{}},now=()=>Date.now()+offset;
 async function call(path,body){const r=await fetch(VOTE_API+'/v2/'+path,{method:body?'POST':'GET',headers:body?{'Content-Type':'application/json'}:{'X-Voter':me.voter,...(me.ideas.length?{'X-Ideas':me.ideas.join(',')}:{})},...(body?{body:JSON.stringify(body)}:{}),cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(12000)}),v=await r.json().catch(()=>({}));if(!r.ok)throw Error(v.error||'offline');return v}
 function take(v){const own=data?.own;data={...v,own:v.own?.length||!own?v.own:own};offset=v.serverTime-Date.now();got=Date.now();if(data.round&&forRound!==data.round.id){forRound=data.round.id;chosen=new Set(data.round.mine)}else if(data.round?.mine.length&&!tray)chosen=new Set(data.round.mine)}
 const isOpen=()=>data?.round?.state==='open'&&now()<Date.parse(data.round.closesAt);
 function drawCard(){
  if(!data)return;const L=language(),r=data.round,o={};host.hidden=false;
  if(isOpen()&&!r.mine.length)Object.assign(o,{tag:say('open',L)+' · '+remaining(r.closesAt,now(),L),title:text(r.question,L)||say('ask',L),note:r.options.map(x=>text(x.title,L)).slice(0,3).join(L==='zh'?'、':', ')+(r.options.length>3?' …':''),button:say('vote',L),gold:true});
  else if(isOpen())Object.assign(o,{tag:say('yours',L)+' · '+remaining(r.closesAt,now(),L),title:r.options.filter(x=>r.mine.includes(x.id)).map(x=>text(x.title,L)).join(L==='zh'?'、':', ')||say('ask',L),note:say('people',L,r.people),button:say('change',L)});
  else if(r?.shared&&now()-Date.parse(r.closesAt)<21*DAY&&winners(r).length)Object.assign(o,{tag:say('result',L,r.id),title:winners(r).map(x=>text(x.title,L)).join(L==='zh'?'、':', '),note:say(winners(r).length>1?'tie':'top',L)+' · '+say('people',L,r.people),button:say('see',L)});
  else{const n=k=>data.progress.filter(i=>i.status===k).length;Object.assign(o,{calm:true,icon:'idea',tag:say('ideas',L),title:say('want',L),note:['planned','doing','done'].filter(n).map(k=>say(k,L)+' '+n(k)).join(' · '),button:say(data.progress.length?'look':'suggest',L)})}
  card.replaceChildren(drawBar({...o,open:openTray}))}
 function openTray(){
  if(tray)return;const L=language();tray=make('dialog','tray sheet');const head=make('header'),x=make('button','x'),list=make('div','list');tray.setAttribute('aria-label',say('ideas',L));x.type='button';x.innerHTML=ICON.x;x.setAttribute('aria-label',say('close',L));x.onclick=()=>tray.close();head.append(make('h2','',say('ideas',L)),x);tray.append(head,list);tray.list=list;
  tray.onclick=e=>{if(e.target===tray)tray.close()};tray.onclose=()=>{tray.remove();tray=null;drawCard()};layer.append(tray);glide(tray,head);fill();tray.showModal();if(Date.now()-got>3e4)load()}
 function fill(message,bad){
  if(!tray||!data)return;const L=language(),list=tray.list,at=list.scrollTop,r=data.round,kids=[];
  if(isOpen()){
   const many=r.maxPicks>1,voted=r.mine.length>0,go=make('button','btn gold go'),msg=make('p','msg'+(bad?' bad':''),message||'');msg.setAttribute('role','status');go.type='button';
   const paint=()=>{const same=voted&&chosen.size===r.mine.length&&r.mine.every(x=>chosen.has(x));go.disabled=!chosen.size||same||busy;go.textContent=say(same?'same':voted?'update':'send',L);for(const i of list.querySelectorAll('.opts input')){const full=many&&chosen.size>=r.maxPicks&&!i.checked;i.disabled=full;i.closest('label').style.opacity=full?.55:''}};
   go.onclick=async()=>{if(busy||!chosen.size)return;busy=true;paint();try{keep();take(await call('vote',{voter:me.voter,round:r.id,picks:[...chosen]}));chosen=new Set(data.round.mine);busy=false;fill(say('thanks',language()))}catch(e){busy=false;const k={closed:'e_closed',round_changed:'e_round',option_gone:'e_round',too_many:'e_many'}[e.message];if(k&&k!=='e_many')await load();fill(say(k||'offline',language()),true)}};
   kids.push(make('h3','',text(r.question,L)||say('ask',L)),make('p','hint',[many?say('pickN',L,r.maxPicks):say('pick1',L),remaining(r.closesAt,now(),L)].join(' · ')),drawChoices(r,{lang:L,chosen,change:paint}),make('p','hint',voted?say('people',L,r.people):say('hidden',L)),go,msg);queueMicrotask(paint);
   kids.at(-3).style.margin='12px 4px 0'}
  else if(r&&r.shared)kids.push(make('h3','',say('result',L,r.id)),make('p','hint',[text(r.question,L),say('people',L,r.people),say('ended',L,date(r.closesAt,L))].filter(Boolean).join(' · ')),drawResult(r,L));
  else if(r&&now()-Date.parse(r.closesAt)<21*DAY)kids.push(make('h3','',say('closed',L)),make('p','hint',say('wait',L)));
  else kids.push(make('h3','',say('want',L)));
  if(message&&!isOpen()){const m=make('p','msg'+(bad?' bad':''),message);m.setAttribute('role','status');kids.push(m)}
  const mine=data.own||[];if(mine.length)kids.push(make('h4','',say('mine',L)),...mine.map(i=>drawLine(i,L)));
  if(data.progress.length)kids.push(make('h4','',say('progress',L)),...data.progress.map(i=>drawLine(i,L)));
  const past=data.past.filter(p=>p.id!==r?.id);if(past.length)kids.push(make('h4','',say('past',L)),...past.map(p=>{const d=make('details','old'),b=make('div');b.append(drawResult(p,L));d.append(make('summary','',say('result',L,p.id)+' · '+date(p.closesAt,L)),b);return d}));
  kids.push(make('h4','',say('new',L)),form(L));list.replaceChildren(...kids);list.scrollTop=at}
 function form(L){
  const f=make('form','new'),one=make('input'),two=make('textarea'),a=make('label','',say('title',L)),b=make('label','',say('note',L)),go=make('button','btn',say('post',L)),msg=make('p','msg');one.maxLength=90;two.maxLength=200;one.value=draft.title;two.value=draft.note;one.oninput=()=>draft.title=one.value;two.oninput=()=>draft.note=two.value;msg.setAttribute('role','status');msg.style.margin='0 4px';go.type='submit';a.append(one);b.append(two);f.append(a,b,make('p','hint',say('privacy',L)),go,msg);f.children[2].style.margin='-4px 4px 0';
  f.onsubmit=async e=>{e.preventDefault();const tell=(k,bad)=>{msg.textContent=say(k,L);msg.classList.toggle('bad',!!bad)};if(!one.value.trim()){tell('e_title',true);one.focus();return}if(go.disabled)return;go.disabled=true;
   draft.id=draft.id&&draft.was===one.value.trim()?draft.id:crypto.randomUUID();draft.was=one.value.trim();
   try{await call('idea',{id:draft.id,title:{[L]:one.value.trim()},note:{[L]:two.value.trim()}});me.ideas=[...me.ideas,draft.id].slice(-20);keep();draft={title:'',note:''};await load();fill();const m=tray?.list.querySelector('form .msg');if(m){m.textContent=say('sent',L);m.scrollIntoView({block:'nearest'})}}catch(x){go.disabled=false;tell(x.message==='too_many'?'e_many':'offline',true)}};return f}
 async function load(){try{take(await call('public'));drawCard();if(tray&&!busy)fill()}catch{if(!data&&tray)tray.close()}}
 new MutationObserver(()=>{drawCard();fill()}).observe(document.documentElement,{attributes:true,attributeFilter:['lang','data-locale']});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-got>18e4&&!tray)load()});
 setInterval(()=>{if(!document.hidden&&!tray)drawCard()},6e4);
 const asked=new URLSearchParams(location.search).has('votes');
 (window.requestIdleCallback||setTimeout)(async()=>{await load();if(asked&&data){host.scrollIntoView({block:'center'});openTray()}},{timeout:2500});
}
const params=new URLSearchParams(location.search),place=document.getElementById('vote-card');
if(place&&params.get('embed')!=='1'&&!params.has('library')&&!import.meta.url.includes('library=1'))boot(place);
