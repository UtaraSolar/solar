export function mount(route,current){
 const q=s=>document.querySelector(s), rail=q('#vrail'), home=q('#vscene')
 if(!rail||!home){setTimeout(()=>mount(route,current),250);return}
 const lamp=document.createElement('i');lamp.id='rail-light';rail.append(lamp)
 function follow(){let a=rail.querySelector('[aria-current=page]');if(a)lamp.style.transform='translateY('+(a.offsetTop+a.offsetHeight/2-11)+'px)'}
 new MutationObserver(follow).observe(rail,{attributes:true,subtree:true,attributeFilter:['aria-current']})
 new ResizeObserver(follow).observe(rail);follow()
 const css=document.createElement('link');css.rel='stylesheet';css.href='/guide30.css';document.head.append(css)
 const open=document.createElement('button');open.id='discover30';const appearance=q('#workshop-appearance');if(appearance)appearance.prepend(open);else home.after(open)
 const dialog=document.createElement('dialog');dialog.id='guide30';document.body.append(dialog)
 dialog.innerHTML='<div class="cinema"></div><div class="halo"></div><section aria-live="polite"><small></small><h2></h2><p></p><div><button id="back30">‹</button><button id="next30"></button></div></section><button id="later30"></button>'
 const key='spower:tour:3.0', langs=['zh','en','ms']
 let state={step:-1,later:0,second:0,done:false}
 try{Object.assign(state,JSON.parse(localStorage.getItem(key)))}catch{}
 const save=()=>{try{localStorage.setItem(key,JSON.stringify(state))}catch{}}
 let lang,player,epoch=0,timeout,target,frame,auto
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
 function clear(){frame?.remove();clearTimeout(timeout);clearTimeout(auto);player?.remove();player=target=frame=null;epoch++}
 async function leave(done=false,failed=false){
 clear();if(done)state.done=true;else if(!failed&&!state.done)state.later++
 save();label();dialog.close();await route('home');label();open.focus({preventScroll:true})
 }
 later.onclick=()=>leave()
 dialog.oncancel=e=>{e.preventDefault();if(!later.disabled)later.click()}
 function fail(){
 clear();dialog.className='failed';box.querySelector('small').textContent='SPOWER   /   3.0';box.querySelector('h2').textContent=t('暂时无法加载','Unable to load','Gagal memuatkan')
 box.querySelector('p').textContent=t('进度已保留，可以稍后再试。','Progress saved. Try again later.','Kemajuan disimpan. Cuba lagi nanti.')
 prev.hidden=true;later.disabled=false;later.textContent=t('返回工作台','Back to workspace','Kembali');later.onclick=()=>leave(false,true)
 next.disabled=false;next.textContent=t('重试','Retry','Cuba lagi');next.onclick=run
 }
 function locate(){
 if(!target||!frame)return
 const r=target.getBoundingClientRect(),f=frame.getBoundingClientRect(),x=r.left+f.left,y=r.top+f.top
 Object.assign(halo.style,{left:x-5+'px',top:y-5+'px',width:r.width+10+'px',height:r.height+10+'px'})
 const wide=innerWidth>860, space=innerWidth-x-r.width
 let left=wide&&space>box.offsetWidth+48?x+r.width+26:wide&&x>box.offsetWidth+40?x-box.offsetWidth-24:(innerWidth-box.offsetWidth)/2
 let top=left>x+r.width||left+box.offsetWidth<x?y+r.height/2-box.offsetHeight/2:y+r.height+22
 if(top+box.offsetHeight>innerHeight-12)top=y-box.offsetHeight-22
 box.style.left=left+'px';box.style.top=Math.min(innerHeight-box.offsetHeight-10,Math.max(58,top))+'px'
 }
 window.addEventListener('resize',locate);document.addEventListener('click',e=>{if(e.target.closest('#guide30 section'))clearTimeout(auto)},true)
 async function run(){
 clear();const id=epoch;actions();later.onclick=()=>leave()
 dialog.className='waiting';later.focus();timeout=setTimeout(fail,17000)
 try{
 if(state.step<0){
 player=document.createElement('iframe');player.title='Mochi 3.0'
 player.src='/mochi30.html?'+new URLSearchParams({lang,second:state.second})
 player.onload=()=>{if(id===epoch&&!player.contentDocument?.querySelector('#play'))fail()}
 screen.append(player);return
 }
 let [tool,selector,...copy]=steps[state.step]

 const src=['ag-beta/agreement/index','quotation/workbench','roi/index','instalment/index'][state.step]
 frame=document.createElement('iframe')
 frame.className='stage30';frame.setAttribute('sandbox','allow-scripts allow-same-origin');frame.title=t(...copy.slice(0,3));frame.inert=true
 frame.src='/'+src+'-demo30.html?'+new URLSearchParams({lang:lang==='ms'&&tool!=='quotation'?'en':lang,theme:document.documentElement.dataset.season||'original'})
 await new Promise(resolve=>{frame.onload=resolve;dialog.prepend(frame)})
 if(id!==epoch)return
 const doc=frame.contentDocument
 if(doc.documentElement.dataset.demoOnly!=='1')throw Error()
 if(tool!=='ag'){
 doc.documentElement.id='tool3';doc.documentElement.dataset.workshopSeason=document.documentElement.dataset.season||'original'
 for(const href of ['/tools3.css','/workshop-christmas.css','/season21.css']){let style=doc.createElement('link');style.rel='stylesheet';style.href=href;doc.head.append(style)}
 }
 target=doc.querySelector(selector)
 if(!target)throw Error()
 
 if(state.step!==0)target.scrollIntoView({block:'center',behavior:'instant'})
 await new Promise(r=>setTimeout(r,reduced.matches?80:350));if(id!==epoch)return
 clearTimeout(timeout);dialog.className='station';dialog.dataset.caption=t('虚拟资料演示','Sample data','Data contoh');prev.hidden=false
 box.querySelector('small').textContent='SPOWER   /   0'+(state.step+1)+'   —   04'
 box.querySelector('h2').textContent=t(...copy.slice(0,3));box.querySelector('p').textContent=t(...copy.slice(3))
 next.textContent=state.step===3?t('开始使用','Get started','Mula guna'):t('下一站  →','Next  →','Seterusnya  →')
 next.onclick=()=>{if(state.step===3)return leave(true);state.step++;save();run()}
 prev.onclick=()=>{state.step--;state.second=0;save();run()}
 locate();next.focus({preventScroll:true})
 const wait=ms=>new Promise(r=>setTimeout(r,ms))
 const value=['','650','40000','20000'][state.step]
 await wait(650);if(id!==epoch)return
 if(tool==='ag'){
 target.click()
 await wait(420);if(id!==epoch)return
 target=doc.querySelector('#systemFields input:not([type=hidden]),#systemFields select')||target
 }else{
 for(const v of reduced.matches?[value]:[value.slice(0,-1),value]){
 if(id!==epoch)return
 target.value=v;target.dispatchEvent(new Event('input',{bubbles:true}));if(v!==value)await wait(180)
 }
 if(id!==epoch)return
 target.dispatchEvent(new Event('change',{bubbles:true}));target.dispatchEvent(new Event('blur'))
 }
 if(tool==='quotation')doc.querySelector('.input-card button.primary-action')?.click()
 await wait(850);if(id!==epoch)return
 const result=doc.querySelector(({credit:'.monthly',roi:'#roi',quotation:'.plan-card h3,.result-section h2,.plan-card h2',ag:'#systemFields .field'})[tool])
 if(result?.offsetWidth)target=result;else if(tool==='quotation')target=doc.querySelector('.plan-card')?.firstElementChild||target
 target.scrollIntoView({block:'center',behavior:'instant'});locate()
 if(!reduced.matches)halo.animate([{opacity:.45},{opacity:1}],{duration:440})
 if(state.step<3){
 const advance=()=>{if(id!==epoch)return;if(document.hidden){auto=setTimeout(advance,500);return}next.click()}
 auto=setTimeout(advance,3250)
 }
 
 }catch{if(id===epoch)fail()}
 }
 window.addEventListener('message',e=>{
 if(e.origin!==location.origin||!player||e.source!==player.contentWindow)return
 const {stage,language,value}=e.data||{}
 if(stage==='spower-mochi-ready'){clearTimeout(timeout);dialog.className='film'}
 if(stage==='second'&&Number.isInteger(value)&&value>=0&&value<20){state.second=value;save()}
 if(stage==='spower-mochi-language'&&langs.includes(language)){lang=language;const choice=q('#vlang');choice.value=lang;choice.dispatchEvent(new Event('change'));actions()}
 if(stage==='spower-mochi-finished'){state.step=0;state.second=0;save();run()}
 })
 open.onclick=()=>{if(state.done){state.step=-1;state.second=0}dialog.showModal();run()}
}
