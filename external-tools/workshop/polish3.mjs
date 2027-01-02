const root=document.documentElement
const motion=matchMedia('(prefers-reduced-motion: reduce)')
// Computers show everything; a phone only starts lighter when its own frames were too slow before (adaptive.mjs).
const lean=navigator.connection?.saveData||root.dataset.perf==='lite'
const scenes=[]
const local=()=>new Date(Date.now()+8*3600000)
const lang=()=>root.dataset.locale||'zh'
const say=window.myText
const hour=()=>local().getUTCHours()+local().getUTCMinutes()/60
const plot=[
 [0,'#080e2d','#404c85','#787ec0'],[5.8,'#101433','#4c507d','#aa91d3'],
 [6.6,'#392852','#ce707d','#ffd7ab'],[7.15,'#77476a','#ff895e','#ffb47b'],
 [8.5,'#395789','#ffb280','#ffcb96'],[11,'#265889','#94cae3','#ffebbd'],
 [15,'#2e5c91','#9fcdd7','#ffddaf'],[17,'#515282','#ff9b72','#ffb173'],
 [18.65,'#431e49','#ff6858','#ff7747'],[19.45,'#1b1c44','#976280','#eaa0bb'],
 [20.2,'#0d1538','#455593','#98b3ed'],[24,'#080e2d','#404c85','#787ec0']]
function blend(a,b,f){return [1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-f)+parseInt(b.slice(i,i+2),16)*f)).join(' ')}
function clock(){
 const h=hour(),i=plot.findIndex(x=>x[0]>h),a=plot[i-1],b=plot[i],f=(h-a[0])/(b[0]-a[0])
 for(let i=1;i<=3;i++)root.style.setProperty('--sky'+i,blend(a[i],b[i],f))
 const night=h<6.4||h>=19.5,phase=night?'night':h<8.5?'dawn':h>=17?'sunset':'day'
 const p=Math.max(0,Math.min(1,night?((h+4.5)%24)/10.9:(h-6.4)/13.1))
 root.dataset.sky=phase
 root.style.setProperty('--sunx', (60+p*19)+'%')
 root.style.setProperty('--suny', (51-26*Math.sin(p*Math.PI))+'%')
 root.style.setProperty('--shade',Math.max(0,Math.min(1,(Math.abs(h-13)-5.6)/1.5)))
 root.style.setProperty('--blue',Math.max(0,Math.min(1,(5.4-Math.abs(h-13))/2)))
 const date=document.querySelector('#vdate')
 if(date)date.textContent=new Intl.DateTimeFormat(lang()==='ms'?'ms-MY':lang()==='en'?'en-GB':'zh-CN',{month:'long',day:'numeric',weekday:'long',timeZone:'Asia/Kuala_Lumpur'}).format(new Date())
 const time=new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZone:'Asia/Kuala_Lumpur'}).format(new Date())
 const caption=document.querySelector('#welcome-clock')
 if(caption){caption.textContent='KUALA LUMPUR　'+time;document.querySelector('#welcome-greeting').textContent=h<5||h>=18?say('晚上好','Good evening'):h<12?say('早上好','Good morning'):say('下午好','Good afternoon')}
}
function landscape(el){
 el.classList.add('solar-view')
 el.innerHTML='<div class="world"><div class="glow"></div><div class="sun"></div><div class="clouds"></div><div class="hills"></div><div class="panels"></div><div class="glint"></div></div>'
 const dots=el.querySelector('.world')
 for(let i=0;i<42;i++){
  const star=document.createElement('i');star.style.cssText='left:'+((i*37.2)%100)+'%;top:'+((i*i*19.7)%51)+'%;opacity:'+(0.2+i%5*.16)
  dots.append(star)
 }
 el.append(dots.querySelector('.panels'),dots.querySelector('.glint'))
 scenes.push(el)
}
export function mountSky(scene){
 landscape(scene.querySelector('.scenery'))
 const canvas=scene.querySelector('canvas'),ctx=canvas.getContext('2d')
 const dust=Array.from({length:46},()=>[Math.random(),Math.random(),Math.random()])
 let last=0,frame=0,visible=false,slow=0,light=!!lean
 const box=document.querySelector('#account-sheet'), close=box.querySelector('form'), sign=box.querySelector('#sign')
 const panel=document.createElement('section'),visual=document.createElement('div')
 panel.id='welcome-panel';visual.id='welcome-art'
 visual.innerHTML='<div class="login-sky" aria-hidden="true"></div><div id="welcome-logo" role="img" aria-label="SPOWER"><img src="/spower-official-logo-transparent.png" alt="" width="1920" height="1917"></div><div class="salute"><span id="welcome-clock"></span><strong id="welcome-greeting"></strong></div>'
 landscape(visual.firstElementChild)
 const chooser=document.querySelector('#vlang').cloneNode(true);chooser.id='welcome-lang'
 chooser.onchange=()=>{const l=document.querySelector('#vlang');l.value=chooser.value;l.dispatchEvent(new Event('change'))}
 function translate(){chooser.value=lang();panel.querySelector('small').textContent=say('销售工作台','Sales workspace');clock()}
 panel.append(...[...box.children].filter(c=>c!==close))
 box.append(visual,panel,chooser)
 new MutationObserver(translate).observe(root,{attributes:true,attributeFilter:['data-locale']})
 translate()
 function update(){
  cancelAnimationFrame(frame);frame=0
  const gate=box.open&&!sign.hidden
  const playing=!document.hidden&&!motion.matches, homeVisible=visible&&!gate&&root.dataset.season!=='christmas'&&!document.body.classList.contains('workspace-active')
  box.classList.toggle('welcome',!sign.hidden)
  scenes[0].classList.toggle('running',playing&&homeVisible)
  scenes[1].classList.toggle('running',playing&&gate)
  if(playing&&homeVisible&&!light){last=0;frame=requestAnimationFrame(paint)}
  else ctx.clearRect(0,0,canvas.width,canvas.height)
 }
 function paint(ms){
  if(last&&ms-last>86)slow++;else slow=Math.max(0,slow-.3)
  if(slow>6){light=true;root.classList.add('simple-sky');update();return}
  frame=requestAnimationFrame(paint)
  if(ms-last<40)return;last=ms
  const w=canvas.width,h=canvas.height
  ctx.clearRect(0,0,w,h);ctx.fillStyle='#fff'
  for(const [x,y,s] of dust){ctx.globalAlpha=(root.dataset.sky==='night'?.7:.32)*(.65+.35*Math.sin(ms*.001+s*80));ctx.beginPath();ctx.arc((x*w+Math.sin(y*10+ms*.0003)*15),(y*h+ms*(.002+s*.004))%h,.45+s*1.2,0,7);ctx.fill()}
 }
 if(light)root.classList.add('simple-sky')
 new ResizeObserver(()=>{canvas.width=scene.clientWidth;canvas.height=scene.clientHeight}).observe(scene)
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;update()}).observe(scene)
 new MutationObserver(update).observe(box,{attributes:true,attributeFilter:['open']})
 new MutationObserver(update).observe(sign,{attributes:true,attributeFilter:['hidden']})
 new MutationObserver(update).observe(root,{attributes:true,attributeFilter:['data-season']})
 motion.addEventListener('change',update)
 document.addEventListener('visibilitychange',()=>{clock();update()})
 addEventListener('pageshow',()=>{clock();update()})
 let timer
 function tick(){clock();clearTimeout(timer);timer=setTimeout(tick,60040-Date.now()%60000)}
 tick();update()
}


