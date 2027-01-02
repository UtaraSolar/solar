/* New Year's Eve and the first sunrise: one film on one timeline.
   Film second 0 is twelve seconds before midnight. 0-2 "2026", 2-12 the countdown, 12-22 fireworks and 2027,
   22-30 the points of 2027 fly to the horizon and rise as the first sun of the year.
   Whoever was not here at midnight joins at 21.2 on the first visit after it, so both see the same sunrise.
   boot.js loads this from 31 December until the lunar new year theme, and gives nyNow() (Malaysia midnight is nyZero). */
(()=>{
const LEAD=12,LATE=21.2,END=30,KEY='spower:ny2027',root=document.documentElement;
const left=()=>(nyNow()-nyZero)/1000;           // seconds since midnight, negative before it
const seen=()=>{if(nyShift)return false;try{return localStorage.getItem(KEY)==='1'}catch{return false}};
const keep=()=>{if(!nyShift)try{localStorage.setItem(KEY,'1')}catch{}};
const tongue=()=>{const l=(root.dataset.locale||root.lang||'zh').slice(0,2);return l==='ms'?2:l==='en'?1:0};
const W={bye:['再见，2026','Goodbye, 2026','Selamat tinggal, 2026'],come:['迎接 2027','Ring in 2027','Menyambut 2027'],happy:['新年快乐','Happy New Year','Selamat Tahun Baharu'],thanks:['谢谢你，一起走过 2026','Thank you for sharing 2026 with us','Terima kasih kerana bersama kami pada 2026'],
 first:['2027 第一道光','First Light of 2027','Cahaya Pertama 2027'],shine:['新的一年，一起发光','Let us shine together this year','Jom bersinar bersama tahun ini'],back:['欢迎回来','Welcome Back','Selamat Kembali'],backSub:['新年快乐，这是 2027 的第一道光','Happy New Year. Here is the first light of 2027','Selamat Tahun Baharu. Inilah cahaya pertama 2027'],
 skip:['跳过','Skip','Langkau'],until:['距离 2027','Until 2027','Menuju 2027'],watch:['看跨年动画','Watch the film','Tonton animasi'],close:['关闭','Close','Tutup'],film:['跨年动画','New Year film','Animasi Tahun Baharu']};
const say=k=>W[k][tongue()];

const style=document.createElement('style');style.textContent=`
@font-face{font-family:"NY Zh";src:url(/festival/newyear27-zh.woff2) format("woff2");font-display:swap}
@font-face{font-family:"NY Latin";src:url(/festival/xmas26/noel-latin.woff2) format("woff2");font-display:swap}
html.ny-wait,html.ny-wait body{background:#050818!important}html.ny-wait body>*{visibility:hidden!important}
#ny-film{position:fixed;inset:0;width:100vw;height:100dvh;max-width:none;max-height:none;margin:0;padding:0;border:0;background:#050818;color:#fff;overflow:hidden;transition:opacity .75s}
#ny-film::backdrop{background:#050818}#ny-film.off{opacity:0}
#ny-film>.op31-art{position:absolute;inset:0;width:100%;height:100%}
#ny-film .say{position:absolute;left:0;right:0;top:var(--say,50%);display:grid;justify-items:center;gap:clamp(4px,1vh,12px);text-align:center;padding:0 20px;pointer-events:none;z-index:2}
#ny-film .say b{font:400 clamp(30px,min(8vw,8.4vh),76px)/1.2 "NY Zh","NY Latin",Georgia,serif;color:#fff0cc;text-shadow:0 0 22px #ffc76a99,0 2px 16px #0a0d2acc}
#ny-film .say span{font:500 clamp(15px,min(4vw,2.4vh),21px)/1.5 system-ui,sans-serif;color:#fff6ea;text-shadow:0 1px 10px #0a0d2a,0 0 3px #0a0d2a}
#ny-film .say.in>*{animation:ny-in .8s cubic-bezier(.16,.84,.28,1) both}#ny-film .say.in>span{animation-delay:.22s}
#ny-film .say.sun{top:calc(var(--cy,34%) - 13vh)}#ny-film .say img{width:clamp(110px,15vh,170px);height:auto;margin-bottom:.6vh;filter:drop-shadow(0 2px 12px #0a0d2a99)}
@keyframes ny-in{from{opacity:0;transform:translateY(16px)}}
#ny-film button{position:absolute;z-index:3;right:max(18px,env(safe-area-inset-right));top:max(18px,env(safe-area-inset-top));min-width:64px;min-height:44px;padding:0 18px;border-radius:22px;border:1px solid #ffffff59;background:#0a0d2ad9;color:#fff;font:600 15px system-ui;cursor:pointer}
#ny-film button:focus-visible,#ny-pill button:focus-visible{outline:3px solid #ffd98a;outline-offset:2px}
#ny-film .mochi{position:absolute;z-index:2;left:max(3vw,14px);bottom:3vh;width:clamp(84px,15vh,150px);transform:translateY(130%);transition:transform .8s cubic-bezier(.2,1.3,.4,1)}#ny-film .mochi.up{transform:none}
#ny-film .mochi img{display:block;width:100%}#ny-film .mochi i{position:absolute;left:78%;bottom:78%;white-space:nowrap;padding:8px 14px;border-radius:16px 16px 16px 3px;background:#fff4dc;color:#3a2208;font:700 15px/1.3 system-ui;box-shadow:0 6px 20px #0006}
#ny-pill{position:fixed;z-index:60;left:calc(16px + var(--ny-rail,0px));bottom:16px;display:flex;align-items:center;gap:10px;min-height:44px;padding:0 6px 0 16px;border-radius:22px;border:1px solid #ffd98a80;background:#12163aee;color:#ffe9bf;font:600 14px/1.2 system-ui;box-shadow:0 8px 24px #0007;animation:ny-in .5s both}
#ny-pill b{font-size:18px;font-variant-numeric:tabular-nums;color:#ffd76f}#ny-pill button{min-height:44px;min-width:44px;padding:0 10px;border:0;background:none;color:inherit;font:inherit;cursor:pointer}#ny-pill .see{color:#ffd76f;text-decoration:underline;text-underline-offset:3px}
@media(max-width:780px){#ny-pill{left:12px;bottom:calc(76px + env(safe-area-inset-bottom))}}
#vscene>.ny-dusk,#vscene>.ny-dim{position:absolute;inset:0 0 auto;height:var(--ny-high,100%);z-index:-1;pointer-events:none;transition:opacity 3s;border-radius:inherit}
#vscene>.ny-dusk{mix-blend-mode:screen;background:linear-gradient(#ff9a5a00 0,#c8587a52 34%,#ff8a5a8c 62%,#ffc07a99 76.5%,#ff8a5a33 77.5%,#ff8a5a00);-webkit-mask-image:linear-gradient(90deg,#0000 34%,#000 72%);mask-image:linear-gradient(90deg,#0000 34%,#000 72%)}
#vscene>.ny-dim{background:#0a0d2a;opacity:.62;-webkit-mask-image:linear-gradient(90deg,#0000 24%,#000 44%,#000 calc(var(--ny-lit,112%) - 10%),#0000 var(--ny-lit,112%));mask-image:linear-gradient(90deg,#0000 24%,#000 44%,#000 calc(var(--ny-lit,112%) - 10%),#0000 var(--ny-lit,112%))}
.ny-clock.final-minute .ny-units em{font-size:clamp(34px,10vw,64px)!important}
@media print{#ny-film,#ny-pill{display:none!important}}`;
document.head.append(style);

/* ---------- The film ---------- */
let film=null,shown=false;
function teach(){
 const K=window.SpowerOpening?.kit;if(!K||K.SETS.newyear)return !!K;
 const {SETS,TIMES,SKY,stageScene,glow,sheet,seg,clamp,out,io,rnd,TAU}=K;
 TIMES.newyear={logo:0,text:0,end:99};SKY.newyear=['#050818','#0d1030','#241a52'];
 const COL=['#ffd37a','#8ce6ff','#ff9fa8','#fff0bf','#c6a6ff','#9df0c4'];
 // When each shell opens, where, how wide, which kind. Three open together at midnight.
 const SHELLS=[[12.05,.2,.24,1.25,0],[12.05,.8,.22,1.25,1],[12.3,.5,.13,1.1,2]];
 for(let i=0,t=12.95;t<21.6;i++,t+=t<15?.36:t<19?.44:.3)SHELLS.push([t,[.12,.86,.3,.7,.94,.06,.42,.6][i%8]+(rnd(i+3)-.5)*.07,[.16,.3,.1,.12,.17,.36,.08,.1][i%8]+(rnd(i+8)-.5)*.05,.75+rnd(i+20)*.5,i%3]);
 SETS.newyear=v=>{
  const {w,h,c,cy}=v,small=w<600,S=stageScene(v,'newyear'),hy=S.Y(200),bx=w/2,N=small?650:1300,R=Math.min(w,h)*(small?.12:.095),sx=small?w*.24:w*.23;
  film?.style.setProperty('--cy',cy+'px');
  const fs=Math.min(w*.32,h*.28),shape={};
  function points(text){if(shape[text])return shape[text];const f=text.length<3?fs*1.35:fs,t=sheet(f*2.8,f*1.2),q=t.getContext('2d',{willReadFrequently:true});q.font='800 '+f+'px system-ui,sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillText(text,t.width/2,t.height/2);
   const D=q.getImageData(0,0,t.width,t.height).data;let area=0;for(let i=3;i<D.length;i+=16)if(D[i]>130)area+=4;const st=Math.sqrt(area/N)*.985,P=[];
   for(let y=st/2;y<t.height;y+=st)for(let x=st/2;x<t.width;x+=st)if(D[((y|0)*t.width+(x|0))*4+3]>130)P.push([bx-t.width/2+x,cy-t.height/2+y]);
   P.sort((a,b)=>Math.atan2(a[1]-cy,a[0]-bx)-Math.atan2(b[1]-cy,b[0]-bx));const A=[];for(let i=0;i<N;i++)A.push(P[Math.floor(i*P.length/N)]||[bx,cy]);return shape[text]={A,z:st*.82}}
  film?.style.setProperty('--say',cy+fs*.68+'px');
  const SEQ=[['2026',0],...Array.from({length:10},(_,i)=>[String(10-i),2+i]),['2027',12]];
  const g1=c.createLinearGradient(0,0,0,hy);[[0,'#1c2f6b'],[.42,'#5f4a8c'],[.7,'#c9688a'],[.88,'#ff9d63'],[1,'#ffdf9e']].forEach(x=>g1.addColorStop(...x));
  let warm=null,eco=false,lastAt=0,pace=16,held=0;   // eco: half the points and sparks while frames come slowly, full again when they catch up
  function tint(){const a=sheet(S.lit.width,S.lit.height),q=a.getContext('2d'),g=q.createLinearGradient(0,0,0,a.height);g.addColorStop(0,'#ffb27a');g.addColorStop(.76,'#e8788a');g.addColorStop(.78,'#ff9d6a');g.addColorStop(1,'#5a4a9a');q.drawImage(S.lit,0,0);q.globalCompositeOperation='source-atop';q.fillStyle=g;q.fillRect(0,0,a.width,a.height);return a}
  const L=(src,x,y,a,b,al)=>{c.globalAlpha=al;c.drawImage(src,x-a,y-b,a*2,b*2)};
  function shell([at,ux,uy,size,kind],k,t){
   const x=w*ux,y=h*uy,r=Math.min(w,h)*(small?.27:.25)*size,col=COL[k%6],two=COL[(k+2)%6],up=(t-at+.8)/.8;
   if(up>0&&up<1){const e=out(up),y0=S.Y(210),X=x+(1-e)*(rnd(k)-.5)*w*.06,Y=y0+(y-y0)*e;c.globalCompositeOperation='lighter';c.lineCap='round';for(let i=0;i<8;i++){c.globalAlpha=(1-i/8)*.7;c.strokeStyle=i<2?'#fff6d8':'#ffb45e';c.lineWidth=2.6-i*.25;const a=Y+i*h*.012*(1.3-e),b=a+h*.012;c.beginPath();c.moveTo(X,a);c.lineTo(X,b);c.stroke()}L(glow('#ffe6b0'),X,Y,14,14,.9)}
   const life=kind===2?2.7:2.1,p=(t-at)/life;if(p<=0||p>=1)return;
   c.globalCompositeOperation='lighter';L(glow(col),x,y,r*1.15,r*1.15,(1-p)**2*.55);L(glow(col),x,hy+(h-hy)*.3,r*1.3,(h-hy)*.34,(1-p)**2*.3);
   const n=(small?34:56)>>(eco?1:0),e=1-Math.exp(-p*5.2),drop=p*p*r*(kind===2?.95:.34);c.lineCap='round';
   for(let i=0;i<n;i++){const a=i*2.39996,z=kind===1?1:.45+.55*Math.sqrt(rnd(i+k*7)),d=r*e*z,X=Math.cos(a)*d,Y=Math.sin(a)*d*(kind===1?.94:1)+drop*(.6+.4*z),t0=kind===2?.42:.7-.25*p;
    c.globalAlpha=Math.min(1,(1-p)*1.7)*(p>.6?.55+.45*Math.sin(t*38+i*5):1);c.strokeStyle=kind===2?'#ffcf7a':i%3===0?two:col;c.lineWidth=kind===2?1.5:2.1;c.beginPath();c.moveTo(x+X*t0,y+Y*t0-(kind===2?drop*.25:0));c.lineTo(x+X,y+Y);c.stroke();
    if(i%3===0){c.fillStyle='#fff';c.fillRect(x+X-1.2,y+Y-1.2,2.4,2.4)}}
  }
  return t=>{
   const now=performance.now(),gap=now-lastAt;lastAt=now;if(gap>0&&gap<300){pace+=(gap-pace)*.08;held++;if(!eco&&held>25&&pace>27){eco=true;held=0}else if(eco&&held>150&&pace<17.6){eco=false;held=0}}
   const D=io(seg(t,22.4,27.4)),reach=out(seg(t,.1,2.4))*900;
   for(let i=0;i<90;i++){c.globalAlpha=(.25+.45*Math.abs(Math.sin(t*.9+i)))*(1-D);if(c.globalAlpha<.02)continue;c.fillStyle='#fff';const z=rnd(i+40)>.85?2:1.3;c.fillRect(rnd(i)*w,rnd(i+99)*hy*.92,z,z)}
   if(D>0){c.globalAlpha=D;c.fillStyle=g1;c.fillRect(0,0,w,hy+1);
    const rise=out(seg(t,23.4,28.6)),y=hy+R*1.15-(R*2.5)*rise;c.globalCompositeOperation='lighter';
    c.save();c.translate(sx,y);c.rotate(t*.05);for(let i=0;i<12;i++){c.rotate(TAU/12);c.globalAlpha=.075*rise*(1+.5*Math.sin(t*1.7+i*2));c.fillStyle='#ffe0a0';c.beginPath();c.moveTo(-R*.2,0);c.lineTo(-R*1.3,-Math.max(w,h));c.lineTo(R*1.3,-Math.max(w,h));c.lineTo(R*.2,0);c.fill()}c.restore();
    L(glow('#ffb45e'),sx,y,R*6.4,R*6.4,.35+.45*rise);L(glow('#ffe6b0'),sx,y,R*2.6,R*2.6,.8*rise);c.globalCompositeOperation='source-over';
    if(rise>0){c.globalAlpha=1;c.fillStyle='#fff3cf';c.beginPath();c.arc(sx,y,R,0,TAU);c.fill()}
    // birds cross once the sun is up
    const fly=seg(t,25.6,31);if(fly>0){c.strokeStyle='#2a1d4a';c.lineCap='round';c.lineWidth=small?1.6:2.2;for(let i=0;i<6;i++){const X=w*(.12+fly*.55)+[0,26,50,-24,-46,78][i]*(small?.6:1),Y=hy*.58-fly*h*.1+[0,12,26,14,30,38][i]*(small?.6:1),f=Math.sin(t*9+i*1.3)*4,z=small?6:9;c.globalAlpha=Math.min(1,fly*8);c.beginPath();c.moveTo(X-z,Y-3-f);c.quadraticCurveTo(X-z*.4,Y-4,X,Y);c.quadraticCurveTo(X+z*.4,Y-4,X+z,Y-3-f);c.stroke()}}
    c.globalAlpha=1}
   for(let k=0;k<SHELLS.length;k++){const q=t-SHELLS[k][0];if(q>-.8&&q<2.8)shell(SHELLS[k],k,t)}
   c.globalCompositeOperation='source-over';c.globalAlpha=1;
   S.draw(x=>clamp((reach-Math.abs(x-732))/80));
   if(D>0&&S.ready){warm||(warm=tint());c.globalAlpha=D*.34;c.drawImage(warm,S.x0,S.y0,S.sw,S.sh);
    c.globalCompositeOperation='lighter';for(let i=0;i<14;i++){const u=i/14,y=hy+3+u*(h-hy)*.92,q=R*(.35+u*1.5)*(.7+.3*Math.sin(t*2.6+i*2.1));c.globalAlpha=D*(1-u)*.5*seg(t,23.8,26);c.fillStyle='#ffd08a';c.fillRect(sx-q+Math.sin(t*1.3+i)*R*.12,y,q*2,Math.max(1.5,h*.0035))}
    // the first light runs along the solar roof
    const g=seg(t,25.2,28.4);if(g>0){c.save();c.beginPath();[[671,193],[685,169],[776,169],[763,193]].forEach(([x,y],i)=>c[i?'lineTo':'moveTo'](S.X(x),S.Y(y)));c.clip();c.globalAlpha=.32*g;c.fillStyle='#ffb45e';c.fillRect(S.X(660),S.Y(165),S.s*130,S.s*32);L(glow('#fff0c0'),S.X(650+150*io(g)),S.Y(181),S.s*36,S.s*36,1-.6*g);c.restore()}
    c.globalCompositeOperation='source-over';c.globalAlpha=1}
   // one soft glow at midnight, no strobing
   const f=seg(t,12,13.1);if(f>0&&f<1){c.globalCompositeOperation='lighter';const g=Math.max(w,h)*(.4+f*.5);L(glow('#ffd998'),bx,cy,g,g,(1-f)**2*.75);c.globalCompositeOperation='source-over'}
   if(t<25){
    let i=SEQ.length-1;while(i&&t<SEQ[i][1])i--;const B=points(SEQ[i][0]),A=i?points(SEQ[i-1][0]):null,p=t-SEQ[i][1],big=1+.055*Math.exp(-p*7)*(i&&i<11?1:0),go=t>21.9;
    const aura=(i===11?seg(p,.7,1.3):.6)*(1-seg(t,21.9,23));if(aura>0){c.globalCompositeOperation='lighter';L(glow('#ff9a3c'),bx,cy,fs*1.8,fs*.95,aura*.36);c.globalCompositeOperation='source-over'}
    for(let n=0;n<N;n+=eco?2:1){const r=rnd(n),b=B.A[n];let x,y,z=B.z,al=1;
     if(i===11){const a=A.A[n],an=r*TAU,d=Math.min(w,h)*(.2+.4*rnd(n+5)),q=out(seg(p,0,.42)),ex=a[0]+Math.cos(an)*d*q,ey=a[1]+Math.sin(an)*d*q+q*14,m=io(seg(p,.34+rnd(n+9)*.22,.98+rnd(n+9)*.22));x=ex+(b[0]-ex)*m;y=ey+(b[1]-ey)*m;z=A.z+(B.z-A.z)*m}
     else{const a=i?A.A[n]:[rnd(n+1)*w,rnd(n+2)*hy*.9],m=i?io(seg(p,r*.12,.36+r*.12)):io(seg(p,.1+r*.5,.8+r*.5)),s=Math.sin(Math.PI*m)*fs*.09*(rnd(n+7)-.5)*2;x=a[0]+(b[0]-a[0])*m+s;y=a[1]+(b[1]-a[1])*m-s;z=i?A.z+(B.z-A.z)*m:1.4+(B.z-1.4)*m;al=i?1:.35+.65*m}
     x=bx+(x-bx)*big;y=cy+(y-cy)*big;
     if(go){const m=io(seg(t,21.9+r*.75,23+r*1.1));if(m>=1)continue;const k=Math.sin(Math.PI*m)*h*.12;x+=(sx+(rnd(n+4)-.5)*R*1.4-x)*m;y+=(hy-y)*m-k;z*=1-.45*m;al=1-.55*m}
     c.globalAlpha=al*(.86+.14*Math.sin(t*12+n));c.fillStyle=n%7===0?'#fff':n%3?'#ffd76f':'#ffb347';if(eco)z*=1.32;c.fillRect(x-z/2,y-z/2,z,z)}
    c.globalAlpha=1}
  }};
 return true}
const cues=late=>[[0,'bye'],[2,'come'],[12.9,'happy','thanks'],[21.7,''],[late&&left()>86400?25:24.7,...(late&&left()>86400?['back','backSub']:['first','shine']),'sun']];
function play(at,late){
 if(film||!teach())return release();shown=true;
 film=document.createElement('dialog');film.id='ny-film';film.setAttribute('aria-label',say('film'));
 const box=document.createElement('div'),skip=document.createElement('button'),pet=document.createElement('div'),bubble=document.createElement('i'),cat=new Image();box.className='say';box.setAttribute('aria-live','polite');skip.type='button';skip.textContent=say('skip');
 pet.className='mochi';pet.setAttribute('aria-hidden','true');cat.src='/festival/joy/mochi.webp';cat.alt='';bubble.textContent=say('happy')+'！';if(tongue())bubble.textContent=say('happy')+'!';pet.append(cat,bubble);film.append(box,pet,skip);
 document.body.append(film);film.showModal();root.classList.add('ny-playing');release();
 const run=SpowerOpening.play(film,{theme:'newyear',skipTo:at});film.classList.remove('op31');film.style.paddingBottom='';
 const t0=performance.now()-at*1000,list=cues(late);let cue=-1,over=false,touched=false;
 const touch=()=>{touched=true;if((performance.now()-t0)/1000>23)keep()};['pointermove','pointerdown','keydown'].forEach(e=>addEventListener(e,touch,{passive:true}));
 function step(){const t=(performance.now()-t0)/1000;let n=list.length-1;while(n&&t<list[n][0])n--;
  if(n!==cue){cue=n;const [,a,b,sun]=list[n];box.className='say'+(sun?' sun':'');box.replaceChildren();if(sun){const logo=new Image();logo.src='/spower-opening-logo.png';logo.alt='SPOWER';box.append(logo)}if(a){const e=document.createElement('b');e.textContent=say(a);box.append(e)}if(b){const e=document.createElement('span');e.textContent=say(b);box.append(e)}void box.offsetWidth;box.classList.add('in')}
  pet.classList.toggle('up',t>14&&t<21.6);if(t>=END)close()}
 const beat=setInterval(step,60);step();
 function close(){if(over)return;over=true;clearInterval(beat);if(touched&&(performance.now()-t0)/1000>LEAD)keep();film.classList.add('off');root.classList.remove('ny-playing');setTimeout(()=>{run?.stop();film.close();film.remove();film=null;setTimeout(()=>['pointermove','pointerdown','keydown'].forEach(e=>removeEventListener(e,touch)),30000)},760)}
 skip.onclick=()=>{touched=true;close()};film.oncancel=e=>{e.preventDefault();touched=true;close()};
 window.SpowerNewYear.still=t=>{clearInterval(beat);run.still(t);const p=performance.now;const q=t;let n=list.length-1;while(n&&q<list[n][0])n--;cue=n===cue?cue:-1;const now=t0+q*1000;performance.now=()=>now;step();performance.now=p;clearInterval(beat)};
}
function release(){root.classList.remove('ny-wait')}

/* ---------- When to play it ---------- */
const still=matchMedia('(prefers-reduced-motion: reduce)');
const typing=()=>{const e=document.activeElement;return !!e&&e.matches?.('input,textarea,select,[contenteditable=true]')};
const home=()=>!document.body.classList.contains('workspace-active')&&!document.querySelector('.workspace-host iframe:not([hidden])')&&['','#','#home'].includes(location.hash);
const calm=()=>!document.hidden&&home()&&!document.querySelector('dialog[open]')&&!root.classList.contains('brand-opening-active')&&!typing();
let pill=null,dropped=false,busy=false;   // busy: another window was opened, so the late film waits for the next visit
function badge(m){
 if(dropped||film||shown||m<-60||m>40||calm()&&m>=0){pill?.remove();pill=null;return}
 if(calm()&&m<0){pill?.remove();pill=null;return}
 if(!pill){pill=document.createElement('div');pill.id='ny-pill';pill.setAttribute('role','status');pill.innerHTML='<span></span><b></b><button type="button" class="see" hidden></button><button type="button" class="x">×</button>';pill.querySelector('.x').onclick=()=>{dropped=true;pill.remove();pill=null};pill.querySelector('.see').onclick=()=>{pill.remove();pill=null;play(Math.min(left()+LEAD,LATE)>LEAD+4?LEAD-3:Math.max(0,left()+LEAD),false)};document.body.append(pill)}
 const rail=document.querySelector('#vrail')?.getBoundingClientRect();pill.style.setProperty('--ny-rail',rail&&rail.left<5&&rail.height>innerHeight*.6?rail.width+'px':'0px');
 const [a,b,see,x]=pill.children;a.textContent=m<0?say('until'):'2027';b.textContent=m<0?'0:'+String(Math.min(59,Math.ceil(-m))).padStart(2,'0'):say('happy');see.hidden=m<0||still.matches;see.textContent=say('watch');x.setAttribute('aria-label',say('close'));
 pill.setAttribute('aria-live',m<0?'off':'polite')}
function tick(){
 const m=left();
 if(!film&&!shown&&!still.matches&&m>=-LEAD&&m<29.3*86400&&calm()){if(m<LATE-LEAD)play(Math.max(0,m+LEAD),false);else if(!busy&&!seen())play(LATE,true)}
 if(!film&&document.querySelector('dialog[open]'))busy=true;
 badge(m)}
/* ---------- The banner on New Year's Eve: dusk by day, city lights and fireworks towards midnight ---------- */
const eve=()=>{const d=new Date(nyNow()+288e5);return d.getUTCMonth()===11&&d.getUTCDate()===31?d.getUTCHours()+d.getUTCMinutes()/60+d.getUTCSeconds()/3600:-1};
function paint(){
 const s=document.getElementById('vscene');if(!s||root.dataset.season!=='countdown')return;const h=eve();let a=s.querySelector('.ny-dusk'),b=s.querySelector('.ny-dim');
 if(h<0){a?.remove();b?.remove();return}
 if(!a){a=document.createElement('div');b=document.createElement('div');a.className='ny-dusk';b.className='ny-dim';a.setAttribute('aria-hidden','true');b.setAttribute('aria-hidden','true');s.prepend(a,b)}
 s.style.setProperty('--ny-high',getComputedStyle(s).backgroundSize.includes('150px')?'150px':'100%');
 a.style.opacity=h<6?0:h<8?(h-6)/2*.8:h<17?.8:h<18.6?1:Math.max(0,1-(h-18.6)/1.6);
 const lit=Math.max(0,Math.min(1,h-23));b.style.opacity=h<18?0:h<20?(h-18)/2*.55:Math.min(.55,(1-lit)*3);b.style.setProperty('--ny-lit',112-lit*56+'%')}
window.SpowerNewYear={play,eve,shells(){const h=eve();return h<0||h<6?7:h<18?1:h<23?2:3+Math.floor((h-23)*4.99)}};
if(nyFilm)root.classList.add('ny-wait');
function start(){
 const go=()=>{paint();tick();setInterval(tick,250);setInterval(paint,20000);new MutationObserver(paint).observe(document.body,{childList:true,subtree:false})};
 if(nyFilm){setTimeout(release,2500);tick();if(!film&&!document.hidden)release()}
 go();setTimeout(paint,1500);setTimeout(paint,4000);document.addEventListener('visibilitychange',tick)}
document.readyState==='loading'?document.addEventListener('DOMContentLoaded',start,{once:true}):start();
})();
