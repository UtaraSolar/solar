import config from './firebase-config.mjs'
import {ask as desk} from './desk.mjs?v=1'
import {mountSoftLoginInvite,SOFT_LOGIN} from './soft-login-invite.mjs?v=visual-1'
export function mount({apply,lang,guest}) {
 const entry=document.createElement('button'),box=document.createElement('dialog')
 entry.id='my-account'
 const tabs=document.querySelector('.library-tabs'),row=document.createElement('div');row.className='account-row';tabs.before(row);row.append(tabs,entry)
 box.id='account-sheet'
 box.setAttribute('aria-labelledby','acc-title')
 box.innerHTML='<form method="dialog"><button aria-label="Close / 关闭" class="close">×</button></form><small>SPOWER　/　BETA</small><h2 id="acc-title"></h2><p id="explain"></p><button id="sign"><svg aria-hidden="true" style="vertical-align:middle;margin-right:8px" width="18" height="18" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.45 0 6.55 1.19 8.99 3.52l6.69-6.69C35.63 2.55 30.42 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.82 6.07C12.26 13.67 17.64 9.5 24 9.5Z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94a11.08 11.08 0 0 1-4.79 7.18l7.74 6C44.4 38.02 46.98 31.86 46.98 24.55Z"/><path fill="#FBBC05" d="M10.38 28.71a14.9 14.9 0 0 1 0-9.42l-7.82-6.07a24 24 0 0 0 0 21.56Z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.8l-7.74-6c-2.16 1.45-4.92 2.3-8.15 2.3-6.36 0-11.74-4.17-13.62-9.79l-7.82 6.07A24 24 0 0 0 24 48Z"/></svg> <span></span></button><form id="sales"><label for="alias"></label><input id="alias" placeholder="Q.W." maxlength="64" required autocomplete="off"><button></button></form><p id="note" role="status"></p><p id="name-look" hidden></p><button id="stay"></button>'
 document.body.append(box)
 const el=s=>box.querySelector(s),sign=el('#sign'),sales=el('#sales'),note=el('#note'),stay=el('#stay')
 let invite, review=null; let user=null,active=false,api,auth,db,watch=[],pending=false,busy=false,ready=false,err='',version=0
 const tr=window.myText
 // AG's visitor recovery may only use our confirmed session state. The
 // browser-local signal contains no UID, email, credential or cloud data. For a
 // member it names a private space, so accounts on one device keep separate copies.
 const agSpace=id=>{let a=0xdeadbeef,b=0x41c6ce57;for(const c of 'spower-ag:'+id){const n=c.codePointAt(0);a=Math.imul(a^n,2654435761);b=Math.imul(b^n,1597334677);}a=Math.imul(a^a>>>16,2246822507)^Math.imul(b^b>>>13,3266489909);b=Math.imul(b^b>>>16,2246822507)^Math.imul(a^a>>>13,3266489909);return (b>>>0).toString(16).padStart(8,'0')+(a>>>0).toString(16).padStart(8,'0');};
 const agScopeEnabled=window===top&&['/','/index.html'].includes(location.pathname)&&
  ['https://spower-tools.pages.dev','https://workshop-beta.spower-tools.pages.dev','http://127.0.0.1:18806'].includes(location.origin);
 let agIdentity,agRevision=0;
 let agScope=Object.freeze({mode:'checking',generation:0});
 if(agScopeEnabled)Object.defineProperty(window,'getWorkshopAgRecoveryScope',{value:()=>agScope});
 // Agreement drafts follow the account. AG asks through here, so the sign-in never leaves this file; an answer for someone who has left is dropped.
 if(agScopeEnabled)Object.defineProperty(window,'syncWorkshopAgDrafts',{value:async(body,generation,kind='sync')=>{
  const u=user,same=()=>!!u&&user===u&&auth?.currentUser?.uid===u.uid&&agScope.mode==='member'&&agScope.generation===generation;
  if(!same())throw Error('signed_out');
  const token=await auth.currentUser.getIdToken();if(!same())throw Error('stale');
  const res=await desk('drafts',kind==='quotes'?'v1/quotes':'v1/sync',()=>({method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body,cache:'no-store',signal:AbortSignal.timeout(20000)}));
  const d=await res.json().catch(()=>({}));if(!res.ok)throw Error(d.error||'server');if(!same())throw Error('stale');return d;
 }});
 function agRecoveryScope(mode,identity){
  if(!agScopeEnabled)return;
  if(identity!==undefined){if(agIdentity!==undefined&&agIdentity!==identity)++agRevision;agIdentity=identity;}
  if(agScope.mode===mode&&agScope.generation===agRevision)return;
  agScope=Object.freeze({mode,generation:agRevision,...(mode==='member'&&agIdentity?{space:agSpace(agIdentity)}:{})});
  document.dispatchEvent(new Event('spower-workshop-ag-scope'));
 }
 const visualBeta=SOFT_LOGIN.mode==='soft'&&window.top===window&&['https://spower-tools.pages.dev','https://workshop-beta.spower-tools.pages.dev'].includes(location.origin)&&['/','/index.html'].includes(location.pathname)

 const reminder=document.createElement('aside')
 reminder.id='login-news'
 reminder.hidden=true
 reminder.innerHTML='<details><summary><strong></strong></summary><p></p></details><button type="button"></button><button type="button" aria-label="关闭 / Dismiss">×</button>'
 row.before(reminder)
 const until=Date.parse('2027-01-01T00:00:00+08:00')
 let dismissed=false,known=false
 try{dismissed=localStorage.getItem('spower-google-news-1')==='1'}catch{}
 reminder.addEventListener('mousedown',e=>{if(document.activeElement?.matches('.library-search input'))e.preventDefault()})
 reminder.querySelector('button').onclick=()=>entry.click()
 reminder.lastElementChild.onclick=()=>{dismissed=true;reminder.hidden=true;try{localStorage.setItem('spower-google-news-1','1')}catch{}}
 function news(){
  reminder.hidden=visualBeta||!known||!!user||dismissed||Date.now()>=until
  if(reminder.hidden)return
  reminder.querySelector('strong').textContent=lang()==='both'?'Google 登录 / Sign in':tr('Google 登录已开放','Google sign-in')
  reminder.querySelector('p').textContent=tr('目前仍可使用访客模式。为保护资料安全，工具将逐步要求登录。建议提前登录，同步语言、收藏、协议草稿和报价记录。','Guests can still use the tools. To protect data, sign-in will gradually become required. Sign in now to sync language, favorites, agreement drafts and quotation records.')
  reminder.querySelector('button').textContent=lang()==='both'?'登录 / Sign in':tr('立即登录','Sign in')
 }
 document.addEventListener('visibilitychange',news)
 if(until>Date.now()&&until-Date.now()<2147483647)setTimeout(news,until-Date.now()+100)
 // The approved sales name, for tools that are only open to named colleagues. Empty when signed out.
 let unreached=false,again=0,cause=''
 // NET: the phone never got through (blocked or offline). TIME: no answer in 12 s. KEY: Google did not renew the sign-in. Anything else is the service's own word.
 const reason=e=>e?.name==='TimeoutError'?'TIME':String(e?.code||'').startsWith('auth/')?'KEY':e instanceof TypeError?'NET':String(e?.message||'server').slice(0,24)
 window.spowerApprovedName='';window.spowerNameWaiting=false;window.spowerOwner=false
 window.readSalesPrice=async(frame,query,kind)=>{
 const u=user,v=version,who=auth.currentUser
 const valid=()=>u&&active&&who&&who.uid===u.uid&&user===u&&version===v&&auth.currentUser===who&&review?.status==='approved'&&review.name&&frame!==window&&frame.parent===window&&frame.location.origin===location.origin&&/^\/quotation\/workbench(?:\.html)?$/.test(frame.location.pathname)
 if(!valid())throw Error('Restricted')
 const jwt=await who.getIdToken()
 if(!valid())throw Error('Changed')
 // Home systems with a 740W or 620W panel are worked out by the service that knows their unit prices.
 const other=query?.spec?.w||query?.spec?.d==='micro'||query?.w>700||query?.list?.some(x=>x?.spec?.w||x?.spec?.d==='micro')
 const res=await desk(/^(ci|free|find)$/.test(kind)||other?'ci':'price',kind==='ci'?'quote':kind==='free'||kind==='find'?kind:other?(kind==='bound'||kind==='many'?'home-'+kind:'home-sales'):/^(bound|many|board(-open)?|units(-preview|-change)?)$/.test(kind)?kind:'sales',()=>({method:'POST',redirect:'error',cache:'no-store',headers:{'Content-Type':'application/json',Authorization:'Bearer '+jwt},body:JSON.stringify(query),signal:AbortSignal.timeout(10000)}))
 if(!res.ok&&!(kind?.startsWith('units')&&res.status===422))throw Error(kind?.startsWith('units')?String(res.status):'Restricted')
 const data=await res.json()
 if(!valid())throw Error('Changed')
 return data
}

 // The next quotation number from the shared counter. The name on it comes from the service, not from the page.
 window.nextQuoteNumber=async(frame,id,seen)=>{
  const u=user,v=version,who=auth.currentUser,valid=()=>u&&active&&who&&who.uid===u.uid&&user===u&&version===v&&auth.currentUser===who&&review?.status==='approved'&&review.name&&frame!==window&&frame.parent===window&&frame.location.origin===location.origin
  if(!valid())throw Error('Restricted')
  const jwt=await who.getIdToken(),res=await desk('numbers','next',()=>({method:'POST',redirect:'error',cache:'no-store',headers:{'Content-Type':'application/json',Authorization:'Bearer '+jwt},body:JSON.stringify({id,seen}),signal:AbortSignal.timeout(10000)}))
  if(!res.ok||!valid())throw Error('Restricted')
  return (await res.json()).no
 }
 function shareName(){const name=user&&active&&review?.status==='approved'?review.name:'';const wait=!!name&&review.commission!==true,own=!!name&&review.owner===true;if(name!==window.spowerApprovedName||wait!==window.spowerNameWaiting||own!==window.spowerOwner){window.spowerApprovedName=name;window.spowerNameWaiting=wait;window.spowerOwner=own;document.dispatchEvent(new Event('spower-approved-name'))}}
 function paint(){ news();shareName();entry.dataset.flow7Account=known?(user?'signed':'guest'):'checking';
  entry.textContent=user?tr('账号','Account'):tr('登录','Sign in')
  // Only the owner's own answer carries this number: names that passed by themselves and were not looked at yet.
  const due=user&&review?.owner===true&&Number(review.check)||0;if(due){const c=document.createElement('em');c.className='name-due';c.textContent=due;c.style.cssText='display:inline-grid;place-items:center;min-width:20px;height:20px;margin-left:6px;padding:0 5px;box-sizing:border-box;border-radius:10px;background:#d6452f;color:#fff;font:700 12px/1 system-ui,sans-serif';c.setAttribute('aria-label',ms(due+' 个名字等您核查',due+' names to check',due+' nama perlu disemak'));entry.append(c)}
  entry.title=user?user.email:tr('访客模式','Guest mode')
  el('h2').textContent=user?tr('我的工作台','My workspace'):tr('换台设备，收藏还在','Take your favorites with you')
  el('#explain').textContent=user?user.email:tr('登录可同步语言与收藏。访客也能使用工具，本机收藏会单独保留。','Sync language and favorites. Guest tools stay available with separate local favorites.')
  sign.hidden=!!user
  sign.disabled=busy||!ready
  invite?.update({known,ready,busy,checking:!known,signedIn:!!user,canLogin:!sign.disabled})
  sign.querySelector('span').textContent=busy?tr('等待 Google…','Waiting for Google…'):tr('使用 Google 登录','Sign in with Google')
  stay.textContent=user?tr('退出登录','Sign out'):tr('继续以访客使用','Continue as guest')
  sales.hidden=!user||!active||!review||pending||unreached||review.status!=='none'
  el('label').textContent=ms('Sales 名称或代号。管理员会看到它和你的 Google 邮箱','Sales name or code. Admins see it with your Google email','Nama atau kod Sales. Admin akan nampak nama ini dan e-mel Google anda')
  sales.querySelector('button').textContent=ms('开始使用','Start','Mula')
  const look=box.querySelector('#name-look');if(look){look.hidden=!due;look.textContent=ms(due+' 个名字是自动通过的，请到控制台「系统与 AI」→「同事名字」再核查。',due+' names passed automatically. Check them in Admin, System & AI, Colleagues.',due+' nama lulus secara automatik. Semak di Admin, System & AI, Colleagues.')}
  note.textContent=err||(user?(active?tr('语言与收藏已连接','Preferences connected')+(unreached&&review?.status!=='approved'?ms(' · 暂时连不上名字服务，会自动再试',' · The name service cannot be reached. Trying again',' · Semakan nama tidak dapat dihubungi. Akan dicuba lagi')+' ['+cause+']':'')+(!review||review.status==='none'?'':review.status==='blocked'?ms(' · 这个账号已停用，请找管理员',' · This account is blocked. Contact the admin',' · Akaun ini disekat. Hubungi admin'):ms(' · 名字：',' · Name: ',' · Nama: ')+review.name+(review.commission?'':ms(' · 可以报价了，佣金等待确认',' · You can quote now; commission is awaiting confirmation',' · Boleh buat sebut harga; komisen menunggu pengesahan'))):tr('正在连接…','Connecting…')):ready?'':tr('正在加载登录服务…','Loading sign-in…'))
 }
 entry.addEventListener('mousedown',e=>{if(document.activeElement?.matches('.library-search input'))e.preventDefault()})
 entry.onclick=()=>{paint();box.showModal();if(user&&active)checkName()}
 new MutationObserver(paint).observe(document.documentElement,{attributes:true,attributeFilter:['data-locale']})
 if(visualBeta&&!['auto','login'].includes(new URLSearchParams(location.search).get('tour')))invite=mountSoftLoginInvite({lang,accountEntry:entry,config:SOFT_LOGIN,requestLogin:()=>{if(known&&ready&&!busy&&!user&&!box.open)entry.click();}});
 stay.onclick=async()=>{if(user)await api.signOut(auth);box.close()}
 paint()
 function fail(){if(!known)agRecoveryScope('unavailable');err=tr('暂时无法同步，请检查网络或账号权限。','Sync unavailable. Check your connection or account access.');paint()}
 function ms(zh,en,bm){return document.documentElement.dataset.locale==='ms'?bm:tr(zh,en)}
 async function names(path,name){
  const u=user,v=version,jwt=await auth.currentUser.getIdToken(),res=await desk('names',path.slice(1),()=>({method:name?'POST':'GET',headers:{Authorization:'Bearer '+jwt,...(name?{'Content-Type':'application/json'}:{})},body:name?JSON.stringify({name}):undefined,cache:'no-store',signal:AbortSignal.timeout(12000)}))
  const d=await res.json().catch(()=>({}));if(!res.ok)throw Error(d.error||'server');if(v!==version||u!==user)throw Error('stale');return d
 }
 // An approval made while this page is open shows up the next time the sheet is opened.
 // When the service cannot be reached, the last answer for this account stays; the form is offered only when the service itself says there is no name.
 function lastName(d){const key='spower-name:'+user?.uid;try{if(d)localStorage.setItem(key,JSON.stringify({status:d.status,name:d.name,commission:d.commission,owner:d.owner}));else return JSON.parse(localStorage.getItem(key))}catch{}return null}
 async function checkName(old,tries=0){const v=version,u=user;clearTimeout(again);
  try{let d=await names('/me');if(d.status==='none'&&old)d=await names('/request',old);if(v===version){review=d;unreached=false;lastName(d);paint()}}
  catch(e){if(v!==version||u!==user||!user)return;cause=reason(e);if(!review)review=lastName();unreached=true;paint();if(tries<4)again=setTimeout(()=>checkName(old,tries+1),[2e3,5e3,15e3,45e3][tries])}}
 addEventListener('online',()=>{if(user&&active&&unreached)checkName()})
 // A block or a confirmation reaches an open page within minutes, and at once when someone comes back to it.
 let asked=0;const recheck=()=>{if(user&&active&&!pending&&!document.hidden&&Date.now()-asked>30000){asked=Date.now();checkName()}}
 document.addEventListener('visibilitychange',recheck);setInterval(()=>{if(Date.now()-asked>170000)recheck()},180000)
 function ref(name){return api.doc(db,name,user.uid)}
 function write(patch){if(patch.language==="ms")return;
  if(!user||!active||auth.currentUser?.uid!==user.uid)return
  const v=version
  api.updateDoc(ref('preferences'),patch).catch(()=>{if(v===version)fail()})
 }
 document.addEventListener('v-language',e=>write({language:e.detail}));document.addEventListener('click',e=>{const b=e.target.closest('[data-lang],[data-work-lang]');if(b&&e.isTrusted)write({language:b.dataset.lang||b.dataset.workLang})},true)
 sales.onsubmit=async e=>{
  e.preventDefault()
  const name=el('input').value.normalize('NFKC').toUpperCase().replace(/[.\s]/gu,'')
  if(!/^[A-Z0-9一-龥'_-]{1,48}$/u.test(name)){err=tr('请检查名称，最多 48 个字符。','Check your name, up to 48 characters.');paint();return}
  if(!active||pending||review?.status==='approved')return
  const v=version;pending=true;err='';paint()
  try{const d=await names('/request',name);if(v===version){review=d;lastName(d);sales.reset()}}
  catch(e){if(v===version){if(['approved','blocked'].includes(e.message))checkName();else err=e.message==='reserved'?ms('这个名字是保留的，请填您自己的名字。','This name is reserved. Enter your own name.','Nama ini dikhaskan. Masukkan nama anda sendiri.'):e.message==='slow_down'?ms('提交太快，请稍等几秒。','Too fast. Wait a few seconds.','Terlalu cepat. Tunggu beberapa saat.'):ms('没有送出去。请检查网络，再按一次。','Not sent. Check your connection and press again.','Tidak dihantar. Semak sambungan anda dan tekan sekali lagi.')+' ['+reason(e)+']'}}finally{if(v===version){pending=false;paint()}}
 }
 function session(u){
  const v=++version
  watch.splice(0).forEach(off=>off())
  busy=active=pending=false;err='';sales.reset();user=u;known=true;agRecoveryScope(u?'member':'guest',u?.uid??null);review=null;unreached=false;clearTimeout(again);paint()
  if(!u){guest();return}
  apply([],null,true,false)
  const failure=()=>{if(v===version){active=false;apply([],null,true,false);fail()}}
  const listen=(key,fn)=>watch.push(api.onSnapshot(ref(key),{includeMetadataChanges:true},s=>{
   if(v!==version||s.metadata.fromCache||s.metadata.hasPendingWrites)return
   fn(s);paint()
  },failure))
  listen('preferences',s=>{
   if(!s.exists()){api.runTransaction(db,async tx=>{const r=api.doc(db,'preferences',u.uid);if(!(await tx.get(r)).exists())tx.set(r,{favorites:[],language:lang()==="ms"?"en":lang()})}).catch(failure);return}
   active=true;err='';const p=s.data();apply(p.favorites,p.language,false,true)
  })
  // Names sent before the review desk existed are carried over once.
  api.getDoc(ref('salesRequests')).then(x=>checkName(x.exists()?x.data().name:''),()=>checkName())
 }
 async function init(){
  try{
   const sdk='https://www.gstatic.com/firebasejs/11.10.0/firebase-'
   const [app,a,f]=await Promise.all(['app','auth','firestore'].map(x=>import(sdk+x+'.js')))
   api={...a,...f};const instance=app.initializeApp(config,'spower-beta')
   auth=a.getAuth(instance);db=f.getFirestore(instance)
   a.onAuthStateChanged(auth,session,fail);ready=true;paint()
   sign.onclick=async()=>{
    if(busy)return
    const provider=new a.GoogleAuthProvider()
    provider.setCustomParameters({prompt:'select_account'})
    busy=true;err='';paint()
    try{await a.signInWithPopup(auth,provider)}
    catch(e){err=e.code==='auth/popup-closed-by-user'?tr('已取消，仍可使用访客模式。','Canceled. Guest mode remains available.'):tr('登录未完成，请检查网络并允许弹窗。','Sign-in failed. Check your connection and allow pop-ups.')}
    finally{busy=false;paint()}
   }
  }catch{if(!known)agRecoveryScope('unavailable');err=tr('登录服务不可用，仍可使用访客模式。','Sign-in unavailable. Guest mode still works.');paint()}
 }
 init()
 return {pin:(id,add)=>write({favorites:add?api.arrayUnion(id):api.arrayRemove(id)})}
}




