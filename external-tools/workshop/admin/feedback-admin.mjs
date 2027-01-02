/* The feedback console. The service returns 50 at a time and knows three states; sorting, folding and searching happen here.
   A finer tool name and the device line come inside the text (see feedback/form.mjs) and are taken out for display. */
const API='https://spower-tools-rates.weiqianchan33.workers.dev/api/admin/feedback',TEST=location.hostname==='workshop-beta.spower-tools.pages.dev';
const en=()=>document.documentElement.lang.startsWith('en'),t=(zh,e)=>en()?e:zh;
const h=(tag,p={},...kids)=>{const e=document.createElement(tag);for(const [k,v] of Object.entries(p||{})){if(k==='class')e.className=v;else if(k.startsWith('on'))e[k]=v;else if(k in e&&typeof v!=='string')e[k]=v;else if(v!==false&&v!=null)e.setAttribute(k,v===true?'':v)}for(const k of kids.flat())if(k!=null&&k!==false)e.append(k);if(tag==='button'&&!p?.type)e.type='button';return e};
const KIND={bug:()=>t('遇到问题','Problems'),suggestion:()=>t('建议','Ideas'),other:()=>t('其他','Other')};
const TOOL={centre:()=>t('工具中心','Tools centre'),quotation:()=>t('太阳能报价','Quotation'),ag:()=>t('协议 Agreement','Agreement'),credit:()=>t('信用卡分期','Instalments'),roi:()=>t('投资回报','Payback'),energy:()=>t('能源模拟','Energy Studio'),snapdoc:()=>t('文件扫描','SnapDoc AI')};
const NAMED={太阳能报价:'quotation',能源模拟:'energy',文件扫描:'snapdoc'};
const STATE={new:()=>t('新的','New'),read:()=>t('跟进中','Following up'),resolved:()=>t('已完成','Done')};
const when=v=>new Date(v).toLocaleString(en()?'en-MY':'zh-CN',{timeZone:'Asia/Kuala_Lumpur',year:new Date(v).getFullYear()===new Date().getFullYear()?undefined:'numeric',month:'short',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false});
const month=v=>new Date(v).toLocaleDateString(en()?'en-MY':'zh-CN',{timeZone:'Asia/Kuala_Lumpur',year:'numeric',month:'long'});
export function unpack(i){let text=String(i.message||''),tool=i.tool,device='';const a=/^【([^】]{1,20})】\n/.exec(text);if(a&&NAMED[a[1]]){tool=NAMED[a[1]];text=text.slice(a[0].length)}const b=/\n—— ([^\n]{1,200})$/.exec(text);if(b){device=b[1];text=text.slice(0,b.index)}return{...i,text,device,where:TOOL[tool]?tool:'centre',kind:KIND[i.category]?i.category:'other',state:STATE[i.status]?i.status:'new'}}
/* Shown on the test site only, where the live feedback cannot be read. */
const samples=()=>[['bug','centre','【太阳能报价】\n按「导出 PDF」后等很久才出来，手机上比较明显。\n—— Android 14 · Chrome 131 · 412×915 · spower-tools.pages.dev','new',2,'阿明','012-000 0000'],['bug','ag','客户名字太长的时候，预览会换行，盖到下面一行。','read',26,'',''],['suggestion','centre','【太阳能报价】\n希望可以一次比较两种方案，客户常常要看两个价钱。','new',5,'小玲',''],['suggestion','roi','希望可以把回本图存成图片，直接发 WhatsApp。','new',50,'',''],['other','centre','新的主页很好看，找工具快很多。','read',70,'',''],['bug','credit','有一家银行的 36 个月费率和单子上不一样。','resolved',24*9,'阿强',''],['suggestion','centre','希望有马来文。','resolved',24*30,'','']].map(([category,tool,message,status,ago,name,contact],n)=>({id:'00000000-0000-4000-8000-00000000000'+n,created_at:new Date(Date.now()-ago*36e5).toISOString(),tool,category,message,status,name,contact}));
export function mountFeedback({host,getToken}){
 if(!host)return{clear(){},load(){}};
 document.head.append(h('link',{rel:'stylesheet',href:new URL('./notice-admin.css?v=2',import.meta.url).href}),h('link',{rel:'stylesheet',href:new URL('./feedback-admin.css?v=1',import.meta.url).href}));
 const box=h('section',{class:'notice-admin feedback-admin'}),note=h('p',{class:'na-say',role:'status'}),area=h('div');host.append(box);
 let items=null,failed=false,busy=false,run=0,undo=null,by='kind',only='',find='',folds={},more=new Set();
 try{by=localStorage.getItem('spower:feedback-by')==='where'?'where':'kind'}catch{}
 const say=(x,bad=false,action=null)=>{note.replaceChildren(x||'',...(action?[' ',h('button',{class:'fa-undo',onclick:action},t('撤销','Undo'))]:[]));note.classList.toggle('bad',bad)};
 async function call(q,data){const token=getToken();if(!token)throw Error('sign_in_required');const r=await fetch(API+q,{method:data?'POST':'GET',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},...(data?{body:JSON.stringify(data)}:{}),cache:'no-store',signal:AbortSignal.timeout(20000)}),v=await r.json().catch(()=>({}));if(!r.ok)throw Error(v.error||'service_unavailable');return v}
 const why=e=>({sign_in_required:t('登录已过期，请重新登录。','Your sign-in has expired. Sign in again.'),admin_required:t('这个账号没有管理员权限。','This account is not an administrator.')})[e.message]||t('没有完成，请检查网络后再试。','Not completed. Check the connection and try again.');
 async function load(){
  if(busy)return;busy=true;const mine=++run;if(!items){say('');area.replaceChildren(h('p',{class:'na-empty'},t('正在读取…','Loading…')))}
  try{let all=[];if(TEST)all=items||samples();else for(let at=0,n=0;at!==null&&n<40;n++){const v=await call('?offset='+at);if(!Array.isArray(v.items))throw Error('service_unavailable');all.push(...v.items);at=v.nextOffset}
   if(mine!==run)return;const seen=new Set();items=all.filter(i=>!seen.has(i.id)&&seen.add(i.id)).map(i=>i.text!==undefined?i:unpack(i));failed=false;say('')}
  catch(e){if(mine!==run)return;failed=!items;say(why(e),true)}finally{if(mine===run)busy=false}
  draw()}
 async function move(i,state,quiet){
  const before=i.state;if(before===state)return;i.state=state;draw();
  try{if(!TEST)await call('',{id:i.id,status:state});i.status=state;if(!quiet)say(state==='resolved'?t('已完成，收到最下面了。','Done. Moved to the bottom.'):state==='read'?t('已改成跟进中。','Now following up.'):t('已改回新的。','Marked as new.'),false,()=>{say('');void move(i,before,true)})}
  catch(e){i.state=before;draw();say(why(e),true)}}
 const pill=(x,c='')=>h('span',{class:'na-pill '+c},x);
 function card(i){
  const long=i.text.length>220||i.text.split('\n').length>5,open=more.has(i.id),phone=i.contact.replace(/[\s-]/g,'');
  const reach=!i.contact?null:/^\+?6?0?1\d{7,9}$/.test(phone)?h('a',{class:'na-btn',href:'https://wa.me/'+phone.replace(/^\+/,'').replace(/^0/,'60'),target:'_blank',rel:'noopener noreferrer'},'WhatsApp'):/^\S+@\S+\.\S+$/.test(i.contact)?h('a',{class:'na-btn',href:'mailto:'+encodeURIComponent(i.contact)},t('写邮件','Email')):null;
  return h('article',{class:'fa-card '+i.state,'data-id':i.id},
   h('div',{class:'na-meta'},(by!=='kind'||i.state==='resolved')&&pill(KIND[i.kind](),i.kind),(by!=='where'||i.state==='resolved')&&pill(TOOL[i.where]()),i.state!=='resolved'&&pill(STATE[i.state](),'st-'+i.state),h('time',{datetime:i.created_at},when(i.created_at))),
   h('p',{class:'fa-text'+(long&&!open?' cut':'')},i.text),
   long&&h('button',{class:'fa-more','aria-expanded':String(open),onclick:()=>{open?more.delete(i.id):more.add(i.id);draw(i.id)}},open?t('收起','Show less'):t('看全部','Show all')),
   (i.name||i.contact)&&h('p',{class:'fa-from'},[i.name,i.contact].filter(Boolean).join(' · ')),
   i.device&&h('p',{class:'fa-dev'},i.device),
   h('div',{class:'na-acts'},reach,i.state==='new'&&h('button',{onclick:()=>move(i,'read')},t('跟进','Follow up')),i.state==='resolved'?h('button',{onclick:()=>move(i,'read')},t('重新打开','Reopen')):h('button',{class:'gold',onclick:()=>move(i,'resolved')},t('完成','Done'))))}
 function fold(key,title,list,open,cls=''){const d=h('details',{class:'fa-group '+cls,open:folds[key]??open},h('summary',{onclick:()=>{folds[key]=!d.open}},h('span',{},title),h('b',{},String(list.length))));return d}
 function draw(focusID){
  const typing=box.contains(document.activeElement)&&document.activeElement.type==='search'?document.activeElement.selectionStart:null;
  const top=h('div',{class:'na-top'},h('h2',{},t('意见反馈','Feedback')),h('button',{onclick:()=>load(),disabled:busy},t('刷新','Refresh')));
  if(!items){box.replaceChildren(top,note,area);if(failed)area.replaceChildren(h('p',{class:'na-empty'},t('暂时读不到意见。','Feedback cannot be read right now.')));return}
  const groups=by==='kind'?KIND:TOOL,field=by,word=find.trim().toLowerCase();
  const match=items.filter(i=>(!only||(by==='kind'?i.where:i.kind)===only)&&(!word||[i.text,i.name,i.contact,i.device,i.id].join(' ').toLowerCase().includes(word)));
  const todo=match.filter(i=>i.state!=='resolved').sort((a,b)=>(a.state==='new'?0:1)-(b.state==='new'?0:1)||b.created_at.localeCompare(a.created_at)),done=match.filter(i=>i.state==='resolved');
  const count=s=>items.filter(i=>i.state===s).length,other=by==='kind'?TOOL:KIND,used=Object.keys(other).filter(k=>items.some(i=>(by==='kind'?i.where:i.kind)===k));
  const bar=h('div',{class:'fa-bar'},
   h('div',{class:'na-tabs',role:'group','aria-label':t('归类方式','Group by')},[['kind',t('按类型','By kind')],['where',t('按工具','By tool')]].map(([k,x])=>h('button',{'aria-pressed':String(by===k),onclick:()=>{by=k;only='';try{localStorage.setItem('spower:feedback-by',k)}catch{}draw()}},x))),
   h('select',{'aria-label':t('只看','Show only'),onchange:e=>{only=e.target.value;draw()}},h('option',{value:''},by==='kind'?t('全部工具','All tools'):t('全部类型','All kinds')),used.map(k=>h('option',{value:k,selected:k===only},other[k]()))),
   h('input',{type:'search',value:find,placeholder:t('搜索内容或名字','Search text or name'),'aria-label':t('搜索','Search'),oninput:e=>{find=e.target.value;draw()}}));
  const kids=[TEST&&h('p',{class:'fa-test'},t('测试版显示的是示范资料，在这里按什么都不会影响真的反馈。','The test site shows sample feedback. Nothing here changes the real one.')),
   h('p',{class:'fa-sum'},h('b',{},String(count('new'))),t(' 条新的 · ',' new · '),h('b',{},String(count('read'))),t(' 条跟进中 · ',' following up · '),h('b',{},String(count('resolved'))),t(' 条已完成',' done')),bar];
  for(const [k,name] of Object.entries(groups)){const list=todo.filter(i=>i[field]===k);if(!list.length)continue;const d=fold(by+k,name(),list,true);d.append(h('div',{class:'fa-list'},list.map(card)));kids.push(d)}
  if(!todo.length)kids.push(h('p',{class:'na-empty'},items.length?word||only?t('没有符合的待处理意见。','No open feedback matches.'):t('全部处理完了。','Everything is done.'):t('还没有人写意见。','No feedback yet.')));
  if(done.length){const d=fold('done',t('已完成','Done'),done,!!word,'fa-done');let last='';const l=h('div',{class:'fa-list'});for(const i of done){const m=month(i.created_at);if(m!==last){last=m;l.append(h('h4',{},m))}l.append(card(i))}d.append(l);kids.push(d)}
  area.replaceChildren(...kids.filter(Boolean));box.replaceChildren(top,note,area);
  if(typing!==null){const i=area.querySelector('input[type=search]');i.focus();i.setSelectionRange(typing,typing)}else if(focusID)area.querySelector('[data-id="'+focusID+'"] .fa-more')?.focus()}
 const clear=()=>{run++;busy=false;items=null;failed=false;find='';only='';folds={};more.clear();say('');area.replaceChildren();box.replaceChildren()};
 new MutationObserver(()=>{if(items||failed)draw()}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 return{load,clear}}
