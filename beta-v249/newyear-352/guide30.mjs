import {createStations} from './guide-stations-flow7.mjs?v=coach1';
import {CASES,STEPS} from './tour-case/tour-cases.mjs?v=1';
import {createMochi} from './mochi-acts.mjs?v=1';
export function mount(route,current){
 const q=s=>document.querySelector(s), rail=q('#vrail'), home=q('#vscene')
 if(!rail||!home){setTimeout(()=>mount(route,current),250);return}
 const lamp=document.createElement('i');lamp.id='rail-light';rail.append(lamp)
 function follow(){let a=rail.querySelector('[aria-current=page]');if(a)lamp.style.transform='translateY('+(a.offsetTop+a.offsetHeight/2-11)+'px)'}
 new MutationObserver(follow).observe(rail,{attributes:true,subtree:true,attributeFilter:['aria-current']})
 new ResizeObserver(follow).observe(rail);follow()
 // Turned off on Wei's words, 1 Jan 2027: no 3.0 tour button and no film that opens by itself. The line in the side bar above stays.
 return
 for(const href of ['/guide30.css?v=flow3','/guide-detail31.css?v=flow5','/guide-seam32.css?v=flow6','/guide-stations-flow7.css?v=flow7','/mochi-acts.css?v=1','/guide-coach33.css?v=2']){const css=document.createElement('link');css.rel='stylesheet';css.href=href;document.head.append(css)}
 const open=document.createElement('button');open.id='discover30';const appearance=q('#workshop-appearance');if(appearance)appearance.prepend(open);else home.after(open)
 const dialog=document.createElement('dialog');dialog.id='guide30';dialog.setAttribute('aria-label','SPOWER · Mochi 3.0');document.body.append(dialog)
 dialog.innerHTML='<div class="cinema"><div class="prelude32" aria-hidden="true"><i></i><span>✦ SPOWER / 3.0</span></div></div><div class="halo"></div><section aria-live="polite"><small></small><h2></h2><p></p><div class="example31"></div><div class="actions31"><button id="back30">‹</button><button id="next30"></button></div></section><button id="later30"></button>'
 const bridge=document.createElement('div')
 bridge.className='bridge30';bridge.setAttribute('role','status')
 bridge.innerHTML='<div class="seal30"><svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"><path pathLength="1"/></svg></div><small></small><strong></strong><div class="track30"></div>'
 dialog.append(bridge)
 // In the stations Mochi lives inside the tool (tour-coach.mjs). Out here: the step dots, and his bow at the end.
 const lane=document.createElement('div'),finale=document.createElement('div');lane.className='coach-dots';finale.className='mochi-finale';finale.setAttribute('aria-hidden','true')
 lane.innerHTML='<span></span><i></i><i></i><i></i>'
 dialog.querySelector('#back30').after(lane);bridge.prepend(finale)
 let mochi=null;try{mochi=createMochi(finale)}catch{}
 function rest(){mochi?.clear()}
 function bow(){rest();mochi?.play('done')}
 dialog.addEventListener('close',()=>{rest();dropHub()})
 const recap=document.createElement('div');recap.className='recap33';dialog.querySelector('section .actions31').before(recap)
 const stationHost=dialog.querySelector('.example31'), stations=createStations(stationHost);
 const moments=[
 ["M11 40V7H29L37 15V24M29 7V16H37M17 21H29M17 27H22M25 39L27 33L38 22L42 26L31 37Z","先把协议准备好。","Let’s get the agreement ready.","Kita sediakan perjanjian dulu."],
 ["M7 17L24 5L41 17V40H7ZM18 24Q18 21 24 21T30 24M30 24H18V29H30V34H18M24 19V36","一张电费单，能配出哪些方案？","One bill. What are the options?","Satu bil, apa pilihan yang ada?"],
 ["M7 8V40H42M13 31L22 21L28 26L40 11M30 11H40V21","多久能回本？来算算。","How soon will it pay off?","Berapa lama untuk balik modal?"],
 ["M6 11H42V37H6ZM6 19H42M12 30H19M32 30H36","每个月要付多少？","What’s the monthly payment?","Berapa ansuran sebulan?"],
 ["M9 25L19 35L40 13","准备好了，轮到你了。","You’re all set.","Dah bersedia. Giliran anda!"]]
 function cue(i){
 bridge.querySelector('.seal30 path').setAttribute('d',moments[i][0])
 bridge.querySelector('small').textContent=i===4?'SPOWER   /   3.0':'0'+(i+1)+'   /   04'
 bridge.querySelector('strong').textContent=t(...moments[i].slice(1))
 bridge.dataset.step=i
 }
 let prior=null, autoPending=false, warmed=false
 const key='spower:tour:3.0', langs=['zh','en','ms']
 let state={step:-1,later:0,second:0,done:false}
 try{Object.assign(state,JSON.parse(localStorage.getItem(key)))}catch{}
 const save=()=>{if(prior)return;try{localStorage.setItem(key,JSON.stringify(state))}catch{}}
 let lang,player,playerParams,ready=false,epoch=0,timeout,retire
 const order=[1,2,3,0] // semantic tool IDs unchanged for previously saved progress
 let selectedDemo=1,sampleMonths=60,sampleBill=1,sub=0
 const t=(...a)=>a[langs.indexOf(lang)]||a[0]
 function label(){
 lang=document.documentElement.dataset.locale||'zh'
 open.textContent='▶   '+(state.done?t('重看 3.0 导览','Replay the 3.0 tour','Tonton semula lawatan 3.0'):state.step>=0||state.second?t('继续 3.0 导览','Resume the 3.0 tour','Sambung lawatan 3.0'):t('3.0 新功能导览','Explore 3.0','Terokai 3.0'))+(innerWidth<701?'':'   ·   Mochi')
 }
 label();new MutationObserver(label).observe(document.documentElement,{attributes:true,attributeFilter:['data-locale']})
 const later=q('#later30'),next=q('#next30'),prev=q('#back30'),box=q('#guide30 section'),halo=q('#guide30 .halo'),screen=q('#guide30 .cinema')
 const steps=[
 ['ag','nav.steps [data-step="1"]','AG · 样本','AG · Sample','AG · Contoh','从客户资料切到系统配置，核对样本设备。','Check the sample equipment under System configuration.','Cuba buka konfigurasi sistem. Gunakan butiran contoh sahaja.'],
 ['quotation','#bill','太阳能报价','Solar quotation','Sebut harga solar','输入每月电费，比较不同配置的价格与节省金额。','Enter a monthly bill to compare system prices and savings.','Masukkan bil bulanan untuk membandingkan harga sistem dan penjimatan.'],
 ['roi','#price','投资回报','Return on investment','Pulangan pelaburan','填入系统价格和每年节省的金额，查看预计回本年限。','Enter the system price and annual savings to estimate the payback period.','Masukkan harga sistem dan penjimatan tahunan untuk menganggarkan tempoh pulang modal.'],
 ['credit','#amount','信用卡分期','Card instalments','Ansuran kad kredit','输入购买金额，再选银行和期数，查看每月还款。','Enter the purchase amount, then choose a bank and term to see monthly payments.','Masukkan jumlah pembelian, kemudian pilih bank dan tempoh untuk melihat ansuran bulanan.']]
 
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 function actions(){
 later.disabled=!state.done&&state.later>=2
 later.textContent=state.done?t('结束回看','Exit replay','Tamatkan ulang tayang'):later.disabled?t('已延后两次，请看完导览','Two deferrals used · Please finish','Sudah ditangguh dua kali · Sila habiskan'):t('稍后看完','Finish later','Sambung nanti')+' · '+(2-state.later)
 prev.setAttribute('aria-label',t('上一步','Back','Kembali'))
 }
 const music=new Audio()
 music.preload='none';music.volume=.48;music.loop=true
 const sound=document.createElement('button')
 sound.type='button';sound.id='journey-audio';dialog.append(sound)
 let enabled=false,paused=false
 function paintSound(){
 sound.hidden=!dialog.classList.contains('flow7-tools')&&!dialog.classList.contains('final30')
 sound.textContent=enabled?'♫ Ⅱ':'♫ ▶'
 sound.setAttribute('aria-pressed',String(enabled))
 sound.setAttribute('aria-label',enabled?t('关闭音乐','Mute music','Matikan muzik'):t('开启音乐','Play music','Mainkan muzik'))
 }
 function playMusic(){
 if(!enabled||paused||document.hidden)return
 if(!music.src)music.src='/magazines.m4a'
 music.play().catch(e=>{if(e.name!=='AbortError'){enabled=false;paintSound();player?.contentWindow?.postMessage({stage:'music-off'},location.origin)}})
 }
 function stopMusic(){enabled=false;paused=false;music.pause();if(music.src)music.currentTime=0;paintSound()}
 function toggleMusic(){enabled=!enabled;enabled?playMusic():music.pause();paintSound();return enabled}
 sound.onclick=toggleMusic
 dialog.addEventListener('close',stopMusic)
 window.addEventListener('pagehide',stopMusic)
 document.addEventListener('visibilitychange',()=>document.hidden?music.pause():playMusic())
 new MutationObserver(()=>{if(dialog.matches('.login7,.failed'))stopMusic();else paintSound()}).observe(dialog,{attributes:true,attributeFilter:['class']})
 paintSound()
 function linkMusic(frame){
 frame.addEventListener('load',()=>{
 if(frame!==player)return
 try{
 frame.contentWindow.toggleScore=toggleMusic
 frame.contentWindow.pauseScore=v=>{paused=v;v?music.pause():playMusic()}
 }catch{} // an error page is not ours; frame.onload handles it
 })
 }

 function removeFrame(){player?.remove();player=null;playerParams=null;ready=false;delete dialog.dataset.frameReady}
 function reveal(){
  if(!ready||!dialog.open||!dialog.classList.contains('waiting'))return
  const automatic=autoPending;autoPending=false
  if(automatic&&(!eligibleAuto()||q('dialog[open]:not(#guide30)'))){
   // Cancellation does not own progress written by another tab or navigation.
   clear();dialog.close()
   if(current()==='home'&&!location.hash&&!q('dialog[open]'))open.focus({preventScroll:true})
   return
  }
  clearTimeout(timeout);dialog.className='film'
  // The real initial frame stays in place. Require the owner's release before
  // starting motion, and never opt the visitor into the original score.
  player.contentWindow.postMessage({stage:'start-muted'},location.origin)
  if(!prior&&normalEntry())try{localStorage.setItem(autoKey,'1')}catch{}
 }
 function prepare(second){
  const frame=document.createElement('iframe')
  linkMusic(frame);frame.title='Mochi 3.0';frame.setAttribute('loading','eager')
  const season=document.documentElement.dataset.season==='christmas'?'christmas':'original'
  dialog.dataset.seam=season
  player=frame;playerParams={lang,second}
  frame.src='/mochi-world30.html?'+new URLSearchParams({lang,second,v:'world3',mode:'guide',seam:season})
  frame.onload=()=>{
   if(frame!==player)return
   let usable=false
   try{usable=Boolean(frame.contentDocument?.querySelector('#play'))}catch{}
   if(usable)return
   if(dialog.open)fail();else removeFrame()
  }
  screen.append(frame)
 }
 const carry=document.createElement('div')
 carry.className='carry';carry.hidden=true;dialog.append(carry)
 // ---- between stations: a short flight across the islands of the film
 let hub=null,hubReady=false,hubTimer,hubWarm
 function dropHub(){clearTimeout(hubTimer);clearTimeout(hubWarm);hub?.remove();hub=null;hubReady=false}
 function warmHub(){
  if(hub||reduced.matches||navigator.connection?.saveData)return
  clearTimeout(hubWarm);hubWarm=setTimeout(()=>{
   if(hub||!dialog.open||!dialog.classList.contains('flow7-tools'))return
   if(player){warmHub();return}
   hub=document.createElement('iframe');hub.className='hub30';hub.title='SPOWER 3.0';hub.tabIndex=-1;hub.setAttribute('aria-hidden','true')
   hub.src='/mochi-world30.html?mode=hub&v=world3';carry.before(hub)
  },900)
 }
 function land(){clearTimeout(hubTimer);if(carry.hidden)return;carry.hidden=true;dialog.classList.remove('flying');if(dialog.classList.contains('world33'))hub?.contentWindow.postMessage({stage:'hub-final'},location.origin);else hub?.classList.remove('on');next.focus({preventScroll:true})}
 carry.onclick=land
 dialog.addEventListener('pointerdown',e=>{if(dialog.classList.contains('world33')&&!e.target.closest('button'))hub?.contentWindow.postMessage({stage:'hub-tap'},location.origin)})
 function pass(pos){
 const p=CASES[sampleBill].plans[selectedDemo]
 const titles=[t('这套系统，多久回本？','How long to break even?','Berapa lama untuk balik modal?'),t('换成分期，每月付多少？','How much per month?','Berapa ansuran sebulan?'),t('最后，核对协议。','One last check.','Semak perjanjian.'),t('从电费单到协议，都连起来了。','From bill to agreement, all connected.','Daripada bil hingga perjanjian, semuanya bersambung.')]
 const values=['RM '+p.price.toLocaleString('en-US'),(p.price/p.annual).toFixed(2)+t(' 年',' years',' tahun'),sampleMonths+t(' 个月',' months',' bulan'),'']
 const labels=[t('系统价格','System price','Harga sistem'),t('预计回本','Est. payback','Anggaran balik modal'),t('分期期数','Payment term','Tempoh ansuran'),'SPOWER / 3.0']
 carry.replaceChildren()
 for(const [tag,txt] of [['small',labels[pos]],['b',values[pos]],['span',titles[pos]]]){if(!txt)continue
 let n=document.createElement(tag);n.textContent=txt;carry.append(n)}
 carry.hidden=false
 const world=hub&&hubReady;carry.classList.toggle('world',Boolean(world))
 if(world){dialog.classList.add('flying');hub.classList.add('on');hub.contentWindow.postMessage({stage:'hub-fly',from:pos,to:pos+1},location.origin)}
 // The number card alone when there is no 3D; also the safety net if a frame stalls.
 hubTimer=setTimeout(land,world?4200:1500)
 }
 window.addEventListener('message',e=>{
  if(!hub||e.source!==hub.contentWindow||e.origin!==location.origin)return
  if(e.data?.stage==='hub-ready')hubReady=true
  if(e.data?.stage==='hub-none')dropHub()
  if(e.data?.stage==='hub-done')land()
 })
 function clear(keepFrame=false,keepStation=false){rest();land();
  if(!keepStation)stations.stop();
  clearTimeout(timeout);clearTimeout(retire);++epoch
  for(const animation of screen.getAnimations())animation.cancel()
  dialog.classList.remove('quote-seam')
  screen.inert=false;screen.removeAttribute('aria-hidden')
  if(!keepFrame)removeFrame()
 }
 async function leave(done=false,failed=false){
  autoPending=false
 clear();if(done)state.done=true;else if(!failed&&!state.done)state.later++
 if(prior){state=prior;prior=null}else save();label();dialog.close();await route('home');label();open.focus({preventScroll:true})
 }
 later.onclick=()=>leave()
 dialog.oncancel=e=>{e.preventDefault();if(dialog.classList.contains('login7'))finishGuest();else if(!later.disabled)later.click()}
 const finishGuest=()=>leave(true);
 const loginPanel=document.createElement('div');loginPanel.className='login7-panel';
 loginPanel.innerHTML='<small>SPOWER / 3.0</small><h2 id="flow7-login-heading"></h2><p></p><ul class="benefits7"><li></li><li></li></ul><aside class="soon7"><b></b><span></span></aside><div><button type="button" data-flow7-sign></button><button type="button" data-flow7-guest></button></div><footer></footer>';
 dialog.append(loginPanel);
 function finishTour(replay=false){rest();stopMusic();
  const entry=q('#my-account'),owner=q('#account-sheet'),notice=q('#soft-login-invite'),old=q('#login-news')
  let opted=false;
  try{opted=localStorage.getItem('flow7:3.0:prompt')==='1'||sessionStorage.getItem('flow7:account-seen')==='1'||localStorage.getItem('spower-google-news-1')==='1'}catch{}
  if(!entry||!replay&&entry.dataset.flow7Account!=='guest'||owner?.open||(!replay&&(prior?.done||state.done||opted||notice&&!notice.hidden||old&&!old.hidden)))return finishGuest();
  if(!replay)try{sessionStorage.setItem('flow7:account-seen','1');localStorage.setItem('flow7:3.0:prompt','1')}catch{}
  loginPanel.querySelector('h2').textContent=t('换台设备，常用工具还在','Your tools, on any device','Alat kegemaran di mana-mana')
  loginPanel.querySelector('p').textContent=t('用同一个 Google 账号登录手机和电脑，就能同步两项设置。','Sign in with the same Google account on your phone and computer to sync two preferences.','Log masuk dengan akaun Google yang sama pada telefon dan komputer untuk menyegerakkan dua tetapan.')
  const [pins,language]=loginPanel.querySelectorAll('li')
  pins.textContent=t('电脑上收藏报价和分期，出门用手机就能从收藏里打开。','Save quotations and instalment tools as favourites on your computer. Open them from Favourites on your phone.','Tandakan alat sebut harga dan ansuran sebagai kegemaran di komputer. Buka terus daripada Kegemaran di telefon.')
  language.textContent=t('中文和英文偏好可同步，马来文暂时保存在当前设备。','Chinese and English sync. Malay stays on this device for now.','Bahasa Cina dan Inggeris disegerakkan. Bahasa Melayu disimpan pada peranti ini buat masa ini.')
  loginPanel.querySelector('aside b').textContent=t('登录预告','Coming up','Akan datang')
  loginPanel.querySelector('aside span').textContent=t('为保护资料，部分工具今后会逐步要求登录。现在仍可先以访客使用。','Some tools will gradually require sign-in to protect your data. Guest access is still available.','Demi keselamatan data, beberapa alat akan memerlukan log masuk secara berperingkat. Buat masa ini, anda masih boleh teruskan sebagai tetamu.')
  loginPanel.querySelector('footer').textContent=t('登录不会自动迁移客户资料或草稿。','Signing in won’t migrate customer data or drafts.','Log masuk tidak memindahkan data pelanggan atau draf secara automatik.')
  const go=loginPanel.querySelector('[data-flow7-sign]'),no=loginPanel.querySelector('[data-flow7-guest]');
  go.textContent=t('用 Google 登录','Sign in with Google','Log masuk dengan Google');
  no.textContent=t('先逛逛','Look around first','Lihat dahulu');
  go.onclick=async e=>{if(!e.isTrusted)return;await finishGuest();if(!owner?.open)entry.click();};
  no.onclick=e=>{if(e.isTrusted)finishGuest();};
  dialog.className='login7';no.focus({preventScroll:true});
 }
 function fail(){
 // An automatic start that cannot load must never cover the workspace.
 if(autoPending){autoPending=false;clear();dialog.close();return}
 clear();dialog.className='failed';q('#guide30 .example31').hidden=true;box.querySelector('small').textContent='SPOWER   /   3.0';box.querySelector('h2').textContent=t('暂时无法加载','Unable to load','Gagal memuatkan')
 box.querySelector('p').textContent=t('进度已保留，可以稍后再试。','Progress saved. Try again later.','Kemajuan disimpan. Cuba lagi nanti.')
 next.hidden=false;prev.hidden=true;later.disabled=false;later.textContent=t('返回工作台','Back to workspace','Kembali');later.onclick=()=>leave(false,true)
 next.disabled=false;next.textContent=t('重试','Retry','Cuba lagi');next.onclick=run
 }
 function run({fromFilm=false}={}){
 const reuse=state.step<0&&player&&playerParams?.lang===lang&&playerParams.second===state.second
 clear(Boolean(fromFilm||reuse),Boolean(fromFilm));const id=epoch;actions();later.onclick=()=>leave()
 const host=q('#guide30 .example31')
 host.hidden=true
 dialog.className=state.step<0?'waiting':'flow31 flow7-tools'
 later.focus({preventScroll:true});timeout=setTimeout(fail,17000)
 try{
 if(state.step<0){
  if(!player)prepare(state.second)
  reveal();return
 }
 const pos=order.indexOf(state.step)
 if(pos<0)throw Error('Unknown demo station')
 clearTimeout(timeout);dialog.className='flow31 flow7-tools'
 const copy=steps[state.step].slice(2)
 box.querySelector('small').textContent='SPOWER / 0'+(pos+1)+' / 04'
 box.querySelector('h2').textContent=t(...copy.slice(0,3))
 box.querySelector('p').textContent=t(
  ['客户、系统、签署，三步核对。','选电费，比较两个方案。','看看哪一年开始赚回来。','同一个系统金额，比较两种期数。'][state.step],
  ['Customer, system and signer: three checks.','Pick a bill, then compare two options.','See which year it pays for itself.','Compare two terms using the same system price.'][state.step],
  ['Pelanggan, sistem dan penandatangan: tiga semakan.','Pilih bil, kemudian bandingkan dua pilihan.','Lihat tahun mana ia balik modal.','Bandingkan dua tempoh bagi harga sistem yang sama.'][state.step])
 host.hidden=false;box.scrollTop=0
 sub=0;stations.show({station:steps[state.step][0],pos,lang,plan:selectedDemo,months:sampleMonths,bill:sampleBill,
  onBill:value=>{sampleBill=value},onJump:value=>{sub=value;dots()},onActed:()=>{next.classList.remove('nudge');void next.offsetWidth;next.classList.add('nudge')},
  onPlan:value=>{selectedDemo=value},onMonths:value=>{sampleMonths=value}})
 next.hidden=false;prev.hidden=false
 function dots(){
  next.classList.remove('nudge')
  lane.querySelector('span').textContent=(sub+1)+' / '+STEPS;lane.querySelectorAll('i').forEach((d,i)=>d.classList.toggle('on',i<=sub))
  const last=sub===STEPS-1
  prev.textContent=sub?t('‹ 上一步','‹ Back','‹ Kembali'):t('‹ 上一站','‹ Last stop','‹ Hentian lalu')
  prev.setAttribute('aria-label',prev.textContent.slice(2))
  next.textContent=!last?t('下一步 →','Next →','Seterusnya →'):pos===3?t('完成导览','Finish tour','Tamatkan lawatan'):t('下一站 →','Next stop →','Hentian seterusnya →')
 }
 const move=n=>{sub=n;dots();stations.step(n)}
 dots();warmHub()
 prev.onclick=()=>{if(sub)return move(sub-1);state.step=pos===0?-1:order[pos-1];state.second=0;save();run()}
 next.onclick=()=>{
  if(sub<STEPS-1)return move(sub+1)
  if(pos===3){
   stations.stop();host.hidden=true;cue(4);dialog.className='final30';bow();prev.hidden=true
   next.textContent=t('开始使用','Get started','Mula guna')
   next.onclick=()=>finishTour();next.focus({preventScroll:true});
   // What the visitor just worked out, in one glance.
   const c=CASES[sampleBill],p=c.plans[selectedDemo],rows=[
    [t('每月电费','Monthly bill','Bil bulanan'),'RM '+c.bill.toLocaleString('en-US')+' → '+p.left],
    [t('预计回本','Payback','Balik modal'),(p.price/p.annual).toFixed(2)+t(' 年',' years',' tahun')],
    [t('分 '+sampleMonths+' 个月',sampleMonths+' months',sampleMonths+' bulan'),'RM '+Math.round(p.price/.928/sampleMonths).toLocaleString('en-US')+t(' / 月',' / mo',' / bln')]]
   recap.replaceChildren();const h=document.createElement('h2');h.textContent=t('一套方案，你刚刚做完了。','You just built a full proposal.','Anda baru siapkan satu cadangan penuh.');recap.append(h)
   const list=document.createElement('dl');for(const [a,b] of rows){const d=document.createElement('div'),x=document.createElement('dt'),y=document.createElement('dd');x.textContent=a;y.textContent=b;d.append(x,y);list.append(d)}
   const foot=document.createElement('p');foot.textContent=t('以上是虚构案例。接下来，换你的顾客。','Fictional case. Next up, your own customer.','Kes rekaan. Seterusnya, pelanggan anda.');recap.append(list,foot)
   if(!reduced.matches&&hubReady){dialog.classList.add('world33');pass(3)}return
  }
  state.step=order[pos+1];save();run();if(!reduced.matches)pass(pos)
 }
 next.focus({preventScroll:true})
 if(fromFilm&&player&&!reduced.matches&&screen.animate){
  // A real last-frame layer, not a duplicated or separately animated image.
  // The quote and its controls already exist and can be reached underneath.
  screen.inert=true;screen.setAttribute('aria-hidden','true')
  dialog.classList.add('quote-seam')
  const settle=()=>{
   if(id!==epoch)return
   clearTimeout(retire);dialog.classList.remove('quote-seam')
   screen.inert=false;screen.removeAttribute('aria-hidden');removeFrame()
  }
  const animation=screen.animate([{opacity:1},{opacity:0}],{duration:340,easing:'cubic-bezier(.22,.61,.36,1)',fill:'forwards'})
  animation.finished.then(settle,settle)
  // Fallback cleanup for background-tab timers or a cancelled animation.
  retire=setTimeout(settle,500)
 }else if(fromFilm)removeFrame()
 }catch{if(id===epoch)fail()}
 }
 window.addEventListener('message',e=>{
 if(e.origin!==location.origin||!player||e.source!==player.contentWindow)return
 const {stage,language,value}=e.data||{}
 if(stage==='spower-mochi-ready'){
  ready=true;dialog.dataset.frameReady='true';reveal();return
 }
 if(!dialog.open||!dialog.classList.contains('film'))return
 if(stage==='second'&&Number.isInteger(value)&&value>=0&&value<20){
  state.second=value;save();
  if(value>=15&&!document.hidden&&!navigator.connection?.saveData&&!reduced.matches)stations.prime({lang,plan:selectedDemo,months:sampleMonths,bill:sampleBill});
 }
 if(stage==='spower-mochi-language'&&langs.includes(language)){lang=language;const choice=q('#vlang');choice.value=lang;choice.dispatchEvent(new Event('change'));actions()}
 if(stage==='spower-mochi-finished'){state.step=order[0];state.second=0;save();run({fromFilm:true})}
 })
 const root=document.documentElement
 const input=()=>root.classList.contains('brand-opening-active')
 function blockedByOpening(){
  // Both existing opening owners announce the entire intro, including the
  // exit fade, with this root class. A hidden/stale template is not a gate.
  return document.hidden||document.readyState==='loading'||input()||
    root.classList.contains('workshop-refreshing')||Boolean(q('dialog[open]:not(#guide30)'))
 }
 function hideWarm(){
  if(!('warming' in dialog.dataset))return
  delete dialog.dataset.warming;dialog.inert=false;dialog.removeAttribute('aria-hidden')
 }
 function prime(){
  if(!input()||document.hidden||reduced.matches||navigator.connection?.saveData||player||warmed)return
  // One attempt only: removing a failed frame wakes the observer again.
  warmed=true
  dialog.dataset.warming='';dialog.inert=true;dialog.setAttribute('aria-hidden','true')
  prepare(0)
 }
 function afterOpening(launch,{cancelOnInput=false,warm=false}={}){
  let finished=false
  const listeners=new AbortController(),opts={signal:listeners.signal}
  const observer=new MutationObserver(schedule)
  function stop(launching=false){
   if(finished)return
   finished=true;observer.disconnect();listeners.abort()
   if(warm&&!launching){hideWarm();removeFrame()}
  }
  function schedule(){
   if(finished)return
   if(dialog.open||current()!=='home'||location.hash){stop();return}
   if(blockedByOpening()){if(warm)prime();return}
   // The owner's class is removed after its final frame. The observer runs
   // before the next paint: no intervening frame of the unmasked homepage.
   stop(true);launch()
  }
  observer.observe(root,{attributes:true,attributeFilter:['class','data-workshop-ready']})
  observer.observe(document.body,{attributes:true,attributeFilter:['open'],childList:true,subtree:true})
  document.addEventListener('visibilitychange',schedule,opts)
  document.addEventListener('DOMContentLoaded',schedule,{...opts,once:true})
  window.addEventListener('hashchange',()=>stop(),opts)
  window.addEventListener('pagehide',()=>stop(),opts)
  if(cancelOnInput){
   const cancel=e=>{
    // A real visitor may skip or navigate the site's own intro; do not
    // interpret those actions as abandoning the requested tour preview.
    if(!e.isTrusted||e.target.closest?.('.brand-opening,.opening-skip')||
       (input()&&e.type==='keydown'&&['Escape','Tab'].includes(e.key)))return
    stop()
   }
   for(const event of ['pointerdown','keydown','wheel','touchmove'])document.addEventListener(event,cancel,{...opts,capture:true})
  }
  schedule()
  return stop
 }
 function launchGuide(){
  if(dialog.open)return
  if(state.done){state.step=-1;state.second=0}
  hideWarm();dialog.showModal();run()
 }
 const autoKey='spower:tour:3.0:auto-revealed:v1'
 function normalEntry(){
  const params=new URLSearchParams(location.search)
  return self===top&&['/','/index.html'].includes(location.pathname)&&!location.hash&&!params.has('embed')&&!params.has('tour')&&current()==='home'
 }
 function eligibleAuto(){
  if(!normalEntry()||window.__spowerGuideInteraction||reduced.matches||navigator.connection?.saveData)return false
  try{
   const saved=JSON.parse(localStorage.getItem('spower:tour:3.0')||'null')
   return !localStorage.getItem(autoKey)&&![state,saved].some(v=>v&&(v.done||v.later>0||v.step>=0||v.second>0))
  }catch{return false}
 }
 if(eligibleAuto())afterOpening(()=>{
  if(eligibleAuto()){autoPending=true;launchGuide()}
  else {hideWarm();removeFrame()}
 },{cancelOnInput:true,warm:true})
 const test=new URLSearchParams(location.search).get('tour')==='auto'&&['127.0.0.1','localhost','workshop-beta.spower-tools.pages.dev'].includes(location.hostname)
 const navType=performance.getEntriesByType('navigation')[0]?.type
 if(test&&self===top&&!location.hash&&navType!=='reload'&&navType!=='back_forward'&&!new URLSearchParams(location.search).has('embed')){
  afterOpening(()=>{
   // Explicit test entry never changes the visitor's real saved completion.
   prior=state;state={step:-1,later:0,second:0,done:false}
   launchGuide()
  },{cancelOnInput:true,warm:true})
 }
 if(self===top&&location.hostname==='workshop-beta.spower-tools.pages.dev'&&new URLSearchParams(location.search).get('tour')==='login'){
  afterOpening(()=>{
   const until=performance.now()+10000
   function preview(){
    if(dialog.open||q('#account-sheet')?.open)return
    if(q('#my-account')){
     prior=state;state={...state};dialog.showModal();finishTour(true)
    }else if(performance.now()<until)setTimeout(preview,100)
   }
   preview()
  })
 }
 let cancelManual
 open.onclick=()=>{
  if(dialog.open)return
  cancelManual?.()
  if(blockedByOpening()){
   cancelManual=afterOpening(()=>{cancelManual=null;launchGuide()})
  }else launchGuide()
 }
}
