let activeMusic=null;
const language=new URL(import.meta.url).searchParams.get('lang')||document.documentElement.dataset.locale;
const en=language==='en'||language==='both';
const label=(zh,eng)=>en?eng:zh;
const wishes=['May you meet kind people and come home to a warm meal.','Wishing you a home full of sunshine and good luck.','May you find joy and peace of mind.','May all your hard work bring good news.','Here’s to new customers and repeat orders!','May your work be rewarding and your days off restful.','May your next quote get a big yes!'];
const art=new URL('mochi.webp',import.meta.url);
const sayings=['愿你出门遇贵人，回家有热饭。','阳光满屋，好运满格。','平安喜乐，事事有着落。','愿每一次努力，都有好消息。','今天开单，明天加单，好运不断！','愿你忙有所得，闲有所乐。','愿你的每一份报价，都等来一句 OK！'];
const tracks={cny:[0,4,7,9,12,9,7,4,2,2,4,7,4,2,0,null],christmas:[4,7,12,11,9,7,4,null,5,9,12,14,12,9,7,null],countdown:[0,7,12,14,15,14,12,7,3,7,10,14,12,10,7,null],raya:[7,9,7,4,2,4,0,null,4,7,9,12,9,7,4,null],merdeka:[0,4,7,7,9,7,4,null,5,9,12,12,11,9,7,null],haji:[0,4,5,7,null,9,7,5,4,null,2,4,0,null,7,null],wesak:[7,null,9,12,null,9,7,null,4,null,7,4,2,null,0,null],midautumn:[12,9,7,null,4,7,9,null,7,4,2,null,0,2,4,null]};
function music(button,theme){
 let ac,timer,n=0;
 function stop(){if(activeMusic===stop)activeMusic=null;clearInterval(timer);ac?.close();ac=null;button.textContent=label('♫ 音乐关','♫ Music off');button.setAttribute('aria-pressed','false')}
 function note(){
  const pitch=tracks[theme][n++%16];if(pitch===null)return;
  const time=ac.currentTime;
  for(const mul of [1,2]){
   const o=ac.createOscillator(),g=ac.createGain();
   o.frequency.value=329.63*2**(pitch/12)*mul;
   g.gain.setValueAtTime(0,time);g.gain.linearRampToValueAtTime(.052/mul,time+.018);g.gain.exponentialRampToValueAtTime(.0001,time+.87);
   o.connect(g).connect(ac.destination);o.start();o.stop(time+.9)
  }
 }
 button.onclick=async()=>{
  if(ac)return stop();
  try{activeMusic?.();activeMusic=stop;ac=new AudioContext();await ac.resume();if(!ac)return;button.textContent=label('♫ 音乐开','♫ Music on');button.setAttribute('aria-pressed','true');note();timer=setInterval(note,theme==='cny'?250:360)}
  catch{stop();button.textContent=label('音乐不可用','Audio unavailable')}
 };
 const onHide=()=>{if(document.hidden)stop()};document.addEventListener('visibilitychange',onHide);
 window.addEventListener('pagehide',stop);
 return ()=>{stop();document.removeEventListener("visibilitychange",onHide);window.removeEventListener("pagehide",stop)}
}
export function mountJoy(host,{theme,greeting,day=0}){
 if(!tracks[theme]||!host)return;
 const root=host.attachShadow({mode:'open'}),cny=theme==='cny';
 const costume={
 christmas:'<path fill="#bb1630" d="M54 54Q93 -14 146 24L177 59 134 40 139 66Z"/><path d="M52 56Q90 35 143 65" stroke="white" stroke-width="15" stroke-linecap="round" fill="none"/><circle cx="175" cy="57" r="13" fill="white"/>',
 countdown:'<path fill="#6448aa" stroke="#ffda87" stroke-width="4" d="M62 50L112 4 142 65Z"/><path fill="#ffe085" d="M85 27L128 35 136 49 76 38Z"/><circle cx="112" cy="8" r="7" fill="#ffebae"/>',
 haji:'<path d="M66 50Q64 14 105 12T146 52Z" fill="#fff8ea" stroke="#d9b877" stroke-width="3"/><path d="M65 44Q105 32 146 46L147 56Q105 42 64 54Z" fill="#1f6a78"/><path d="M105 18l3 6 6-3-3 6 6 3-6 3 3 6-6-3-3 6-3-6-6 3 3-6-6-3 6-3-3-6 6 3Z" fill="#e0a84a"/>',
 wesak:'<g stroke="#d9789f" stroke-width="2"><path d="M105 50C78 48 66 32 66 18C84 20 98 32 105 50Z" fill="#ffc4da"/><path d="M105 50C132 48 144 32 144 18C126 20 112 32 105 50Z" fill="#ffc4da"/><path d="M105 52C88 40 84 20 92 4C104 14 108 34 105 52Z" fill="#ffdbe7"/><path d="M105 52C122 40 126 20 118 4C106 14 102 34 105 52Z" fill="#ffdbe7"/><path d="M105 52C94 36 96 14 105 0C114 14 116 36 105 52Z" fill="#fff4f8"/></g><circle cx="105" cy="48" r="6" fill="#ffd66b"/>',
 merdeka:'<path fill="#16247c" stroke="#ffcc00" stroke-width="3" d="M60 52Q66 14 108 18T148 62Z"/><path d="M62 47Q104 38 147 57" stroke="#d8202f" stroke-width="9" fill="none"/><path d="M63 52Q104 44 146 63" stroke="#fff" stroke-width="4" fill="none"/><path d="M106 21l3 7 7-3-3 7 7 3-7 3 3 7-7-3-3 7-3-7-7 3 3-7-7-3 7-3-3-7 7 3Z" fill="#ffcc00"/>',
 midautumn:'<path d="M74 52C56 22 58 -8 72 -4C86 0 90 26 92 48Z" fill="#fff6e6" stroke="#e8b9a8" stroke-width="3"/><path d="M118 50C120 20 132 -8 146 -2C158 6 146 36 134 56Z" fill="#fff6e6" stroke="#e8b9a8" stroke-width="3"/><path d="M76 42C68 22 68 8 74 8C80 10 83 28 84 42ZM126 44C128 26 136 8 142 12C146 18 138 36 132 48Z" fill="#ffb3b8"/><circle cx="105" cy="46" r="8" fill="#ffc95c"/>',
 raya:'<path fill="#116955" stroke="#ecc672" stroke-width="3" d="M65 49L77 19 145 31 144 62Z"/><path d="M99 29q-4 21 17 15q-22 15-17-15" fill="#ffe294"/>',
 cny:'<path fill="#be1024" stroke="#701116" stroke-width="3" d="M62 46Q101 -15 149 61L147 66 62 53Z"/><circle fill="#ffc751" cx="109" cy="20" r="8"/><path d="M60 49Q110 45 151 64" stroke="#f7ca59" fill="none" stroke-width="10"/><path d="M72 123L113 143 148 133 158 195Q106 217 59 191Z" fill="#b71324" stroke="#fcd67c" stroke-width="3"/><path d="M88 130L114 151 143 132M114 151V201M103 163h22m-22 14h22m-22 14h22" stroke="#ffd87a" stroke-width="4" fill="none"/>'
 };
 root.innerHTML=`<style>
 :host{display:block;margin:16px 0 22px;color:#ffe9b7;font:14px/1.5 system-ui;text-align:left}
 *{box-sizing:border-box}section{display:flex;gap:14px;align-items:center;background:linear-gradient(115deg,#ffffff0d,#0003);border:1px solid #ffdc8250;border-radius:18px;padding:12px 16px}
 button{color:inherit;background:#0002;cursor:pointer;border:1px solid #ebc57f66;border-radius:25px;font:inherit;padding:8px 14px}
 .cat{width:84px;flex:none;height:126px;position:relative;background:none;border:none;padding:0}
 img,svg{position:absolute;inset:0;width:100%;height:100%}
 strong{font-size:18px}p{color:white;margin:4px 0 10px;min-height:22px}
 .copy{margin:6px 0 0 5px} .luck{background:#a2152a;border-color:#ffcb76;margin-right:6px}
 button:hover{filter:brightness(1.3)}
 @media(max-width:480px){section{padding:9px;gap:6px}.cat{width:67px;height:101px}button{font-size:12px;padding:9px}strong{font-size:16px}}
 @media(max-width:480px){
 section{display:grid;grid-template-columns:56px 1fr 1fr 1fr;gap:6px;padding:10px}
 section>div{display:contents}
 .cat{grid-row:1/3;width:56px;height:84px}
 strong,p{grid-column:2/-1;margin:0}
 .luck,.music,.copy{margin:0;min-height:44px;padding:6px 3px;line-height:1.2}
 .luck{grid-column:1/3}
 }

 :host{container-type:inline-size}
 @container(max-width:510px){
 section{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px 5px;padding:10px}
 section>div{display:contents}
 .cat{grid-row:1/3;grid-column:1;width:56px;height:84px;justify-self:center}
 strong,p{grid-column:2/-1;margin:0 0 0 -8%;min-width:0}
 .luck,.music,.copy{grid-column:auto;min-width:0;min-height:44px;padding:6px 1px;margin:0;font-size:clamp(11px,3.65cqw,13px);line-height:1.25}
 }
 @media print{:host{display:none!important}}
  :host-context(html[data-locale=both]) section p{white-space:pre-line;line-height:1.5;text-wrap:pretty;overflow:visible;height:auto;max-height:none}
 </style><section><button class="cat" aria-label="${label('Mochi 送祝福','Get a wish from Mochi')}" ><img alt="" src="${art}"><svg viewBox="0 0 200 300">${costume[theme]}</svg></button><div><strong></strong><p aria-live="polite"></p><button class="luck">${cny?label('拆红包','Open ang pao'):label('抽祝福','Get a wish')}</button><button class="music" aria-pressed="false">${label('♫ 音乐关','♫ Music off')}</button><button class="copy">${label('复制祝福','Copy wish')}</button></div></section>`;
 if(language==='both')root.querySelector('p').style.whiteSpace='pre-line';
 const cat=root.querySelector('.cat'),msg=root.querySelector('p');
 root.querySelector('strong').textContent=greeting;
 const key='joy-'+theme+'-'+day+'-'+Math.floor((Date.now()+28800000)/86400000);
 let last=Math.floor((Date.now()+28800000)/86400000)%sayings.length;
 try{const saved=sessionStorage.getItem(key);if(saved!==null&&sayings[Number(saved)])last=Number(saved)}catch{}
 msg.textContent=language==='both'?sayings[last]+'\n'+wishes[last]:label(sayings[last],wishes[last]);

 const copyWish=root.querySelector('.copy');
 let resetLabel;
 copyWish.onclick=async()=>{
   try{
     await navigator.clipboard.writeText(greeting+'\n'+msg.textContent);
     copyWish.textContent=label('已复制','Copied');
   }catch{
     const range=document.createRange();range.selectNodeContents(msg);
     const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);
     copyWish.textContent=label('长按复制','Hold to copy');
   }
   clearTimeout(resetLabel);resetLabel=setTimeout(()=>copyWish.textContent=label('复制祝福','Copy wish'),2000)
 };
 function draw(){
   last=(last+1+Math.floor(Math.random()*(sayings.length-1)))%sayings.length;
   try{sessionStorage.setItem(key,String(last))}catch{}
   msg.textContent=language==='both'?sayings[last]+'\n'+wishes[last]:label(sayings[last],wishes[last]);

   if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
   cat.animate([{transform:'rotate(0)'},{transform:'translateY(-8px) rotate(-9deg)'},{transform:'rotate(6deg)'},{transform:'none'}],{duration:520});
   for(let i=0;i<12;i++){
     const coin=document.createElement('span');coin.setAttribute('aria-hidden','true');coin.textContent=cny?'福':'✦';
     coin.style.cssText='position:absolute;left:50%;top:48%;background:#ffdb75;color:#90202a;border-radius:50%;width:20px;height:20px;pointer-events:none;z-index:5;font:bold 12px/20px serif';
     cat.append(coin);coin.animate([{transform:'scale(.4)'},{transform:'translate('+Math.cos(i*2.4)*63+'px,'+(-52-Math.random()*60)+'px)',opacity:0}],{duration:750+i*30}).onfinish=()=>coin.remove()
   }
 }
 cat.onclick=root.querySelector('.luck').onclick=draw;
 const stop=music(root.querySelector('.music'),theme);
 return ()=>{stop();host.remove()}
}
