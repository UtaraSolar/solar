/* From Christmas to the New Year: the first opening someone sees between 26 and 30 December.
   The tree's lights leave the tree, land in the city, and its star lands on the solar roof, where the ordinary
   countdown opening (opening31.js) takes over in the same picture. Once per person; boot.js decides when. */
(()=>{
const K=window.SpowerOpening?.kit;if(!K)return;
const {SETS,TIMES,sheet,glow,seg,clamp,out,io,rnd,TAU}=K,LEN=7.2,KEY='spower:bridge26',root=document.documentElement;
const W={bye:['晚安，圣诞','Good Night, Christmas','Selamat Malam, Krismas'],byeSub:['这一年，辛苦了','Thank you for all you did this year','Terima kasih untuk usaha tahun ini'],
 come:['迎接 2027','Ring in 2027','Menyambut 2027'],comeSub:['把圣诞的灯，带进新的一年','We are taking the lights with us','Kita bawa cahayanya bersama']};
const say=k=>W[k][({ms:2,en:1})[(root.dataset.locale||window.workshopRequested||root.lang||'zh').slice(0,2)]??0];
const css=document.createElement('style');css.textContent=`
@font-face{font-family:"Bridge Zh";src:url(/festival/bridge-zh.woff2) format("woff2");font-display:swap}
@font-face{font-family:"Bridge Latin";src:url(/festival/xmas26/noel-latin.woff2) format("woff2");font-display:swap}
.op31.brand-opening>.bridge-say{position:absolute!important;left:0;right:0;top:clamp(56px,11vh,120px);display:grid;justify-items:center;gap:clamp(4px,1vh,12px);text-align:center;padding:0 20px;pointer-events:none}
.bridge-say>*{opacity:0;animation:bridge-say var(--for) var(--at) both}.bridge-say>span{animation-delay:calc(var(--at) + .25s)}
.bridge-say b{font:400 clamp(32px,min(9.4vw,8.6vh),80px)/1.2 "Bridge Zh","Bridge Latin",Georgia,serif;color:#fff0cc;text-shadow:0 0 22px #ffc76a80,0 2px 16px #04121fcc}
.bridge-say span{font:500 clamp(15px,min(4vw,2.4vh),21px)/1.5 system-ui,sans-serif;color:#fff6ea;text-shadow:0 1px 10px #04121f,0 0 3px #04121f}
@keyframes bridge-say{0%{opacity:0;transform:translateY(16px)}22%,82%{opacity:1;transform:none}100%{opacity:0;transform:translateY(-10px)}}`;
document.head.append(css);

const city=SETS.countdown;
for(const k of ['logo','text','end'])TIMES.countdown[k]+=LEN;
SETS.countdown=v=>{
 const {w,h,c}=v,rest=city(v),small=w<600,m=Math.min(w,h);
 // Same placing as the city picture in opening31.js: the solar roof is at 732,172.
 const sw=Math.max(w,Math.min(1150,h*1.15)),s=sw/900,x0=w-sw,y0=h-260*s,rx=x0+732*s,ry=y0+172*s;
 const cx=w/2,base=Math.min(h*.8,y0+150*s),H=Math.min(h*.5,w*1.02,base-h*(small?.31:.37)),R=H*.37,top=base-H;
 const sky=c.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#04202c');sky.addColorStop(.45,'#0a4a52');sky.addColorStop(.8,'#0a2c3f');sky.addColorStop(1,'#04121f00');
 const cone=(q,a,k=1)=>{const r=(1-q)*R*k+H*.006,z=Math.sin(a);return [cx+Math.cos(a)*r,base-q*H+z*r*.2,z]};
 const LIGHTS=['#ffd37a','#ff8f86','#8ce6ff','#ffe9b8','#9df0c4'],nL=small?120:170,nP=small?1000:1700,nS=small?90:150;
 const lights=Array.from({length:nL},(_,i)=>{const q=1-Math.sqrt(1-(i+.5)/nL*.995);return {q,a:q*TAU*5.4+.4,col:LIGHTS[i%5],go:3.15+q*1.35+rnd(i)*.12,fly:1.15+rnd(i+3)*.35,tx:w*(.02+.96*rnd(i+7)),ty:y0+(118+92*rnd(i+11))*s,up:H*(.12+.3*rnd(i+17)),z:(small?9:8.5)*(.8+.5*rnd(i+5))}});
 const pine=Array.from({length:nP},(_,i)=>{const q=1-Math.sqrt(rnd(i+200)*.995);return {q,a:rnd(i+900)*TAU,k:.35+.65*Math.sqrt(rnd(i+1500)),col:['#1fa588','#35c79a','#8ae8c6','#e2fff5'][Math.floor(rnd(i+2100)**1.7*4)],z:rnd(i+2700)}});
 const mound=sheet(R*4,H*.2),d=mound.getContext('2d');d.scale(mound.width/2,mound.height/2);d.translate(1,1);const g=d.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'#eafcffcc');g.addColorStop(.4,'#b4e8ec66');g.addColorStop(1,'#9fdce200');d.fillStyle=g;d.fillRect(-1,-1,2,2);
 const starAt=t=>{const p=io(seg(t,5.35,LEN)),k=1-p;return p<=0?[cx,top-H*.02]:[k*k*cx+2*k*p*(cx+(rx-cx)*.35)+p*p*rx,k*k*(top-H*.02)+2*k*p*(top-h*.1)+p*p*ry]};
 function star(x,y,r,a){c.globalCompositeOperation='lighter';c.globalAlpha=a*.8;c.drawImage(glow('#ffd98a'),x-r*4,y-r*4,r*8,r*8);c.globalCompositeOperation='source-over';c.globalAlpha=a;c.fillStyle='#fff3cf';c.beginPath();for(let i=0;i<10;i++){const q=i*Math.PI/5-Math.PI/2,k=i%2?r*.42:r;c.lineTo(x+Math.cos(q)*k,y+Math.sin(q)*k)}c.fill();c.globalAlpha=1}
 return (t,o)=>{
  rest(t-LEN,o);
  if(t>LEN+1.4)return;
  const cold=1-io(seg(t,3,5.6));
  if(cold>0){c.globalCompositeOperation='screen';c.globalAlpha=cold*.85;c.fillStyle=sky;c.fillRect(0,0,w,h);
   for(let i=0;i<3;i++){const X=w*(.2+.32*i)+Math.sin(t*.35+i*2)*w*.1,Y=h*(.16+.07*i);c.globalAlpha=cold*(.2+.08*Math.sin(t*.8+i));c.drawImage(glow(['#2fe0b8','#38a8e0','#6fe08a'][i]),X-w*.42,Y-h*.2,w*.84,h*.4)}
   c.globalCompositeOperation='source-over';c.globalAlpha=1}
  /* the tree grows from the ground, turns, then lets go */
  const grow=out(seg(t,.1,1.25))*1.04,turn=t*.55,leave=seg(t,3.35,4.9);
  if(leave<1){c.globalAlpha=seg(t,0,.7)*(1-leave)*.9;c.drawImage(mound,cx-mound.width/2,base-H*.08);
   for(const p of pine){if(p.q>grow)continue;const e=clamp(leave*1.7-p.z*.7);if(e>=1)continue;const [x,y,z]=cone(p.q,p.a+turn*.7,p.k);c.globalAlpha=(.62+.33*z)*(1-e);c.fillStyle=p.col;const r=(small?1.9:2.5)*(.8+.6*p.z);c.fillRect(x+Math.sin(p.a*3+t)*e*40,y-e*H*.35,r,r*1.5)}
   c.globalAlpha=1}
  /* the lights fly into the city and wait there as windows */
  const fade=1-seg(t,LEN+.2,LEN+1.4);
  c.globalCompositeOperation='lighter';
  for(const l of lights){
   if(l.q>grow)continue;const [ax,ay,z]=cone(l.q,l.a+turn),p=io(seg(t,l.go,l.go+l.fly)),k=1-p;
   if(p<=0){c.globalAlpha=(.62+.38*z)*(.7+.3*Math.sin(t*5+l.q*90));c.drawImage(glow(l.col),ax-l.z,ay-l.z,l.z*2,l.z*2);c.globalAlpha*=.9;c.fillStyle='#fff';c.fillRect(ax-1,ay-1,2,2);continue}
   if(p<1)for(let j=0;j<5;j++){const q=clamp(p-j*.022),n=1-q,x=n*n*ax+2*n*q*(ax+(l.tx-ax)*.4)+q*q*l.tx,y=n*n*ay+2*n*q*(Math.min(ay,l.ty)-l.up)+q*q*l.ty,r=l.z*(1-j*.15);c.globalAlpha=.85-j*.16;c.drawImage(glow(l.col),x-r,y-r,r*2,r*2)}
   else{const pop=1-seg(t,l.go+l.fly,l.go+l.fly+.45),r=l.z*(.55+pop*1.1);c.globalAlpha=fade*(.75+.2*Math.sin(t*3+l.q*70));c.drawImage(glow('#ffd98a'),l.tx-r,l.ty-r,r*2,r*2);c.fillStyle='#fff0c4';c.fillRect(l.tx-1.2,l.ty-1.2,2.4,2.8)}
  }
  c.globalCompositeOperation='source-over';
  /* snow stops as the year turns warm */
  const snow=1-seg(t,3.2,5);if(snow>0){c.fillStyle='#fff';for(let i=0;i<nS;i++){const f=(rnd(i+50)+t*(.05+.07*rnd(i+60)))%1;c.globalAlpha=snow*(.35+.5*rnd(i+70));c.beginPath();c.arc(w*rnd(i+80)+Math.sin(t*.8+i)*14,h*f,.9+1.9*rnd(i+90)**2,0,TAU);c.fill()}}
  /* the star goes last, down to the solar roof */
  if(t<LEN){const pop=seg(t,1.05,1.5),a=clamp(pop*2),r=m*.03*(pop<1?1+.6*Math.sin(pop*Math.PI):1);
   if(t>5.35)for(let j=14;j>0;j--){const [x,y]=starAt(t-j*.028),q=r*(1.5-j*.09);c.globalCompositeOperation='lighter';c.globalAlpha=(1-j/15)*.5;c.drawImage(glow('#ffc76a'),x-q,y-q,q*2,q*2)}
   const [x,y]=starAt(t);star(x,y,r*(1-.45*seg(t,5.35,LEN)),a)}
  c.globalAlpha=1;c.globalCompositeOperation='source-over';
 };
};

/* Words, and remembering that this person has seen it. A screen nobody is sitting at does not count. */
const stage=document.querySelector('.brand-opening');
if(!stage||!root.classList.contains('brand-opening-active'))return;
for(const [k,at,len] of [['bye',.7,2.9],['come',4.1,3]]){const d=document.createElement('div');d.className='bridge-say';d.style.setProperty('--at',at+'s');d.style.setProperty('--for',len+'s');for(const [tag,key] of [['b',k],['span',k+'Sub']]){const e=document.createElement(tag);e.textContent=say(key);d.append(e)}stage.append(d);setTimeout(()=>d.remove(),(at+len+.4)*1000)}
const began=Date.now(),events=['pointerdown','pointermove','keydown','touchstart','wheel','blur'];
function here(e){
 // A click inside the guide's frame only shows up here as this page losing focus to it.
 if(!e.isTrusted||e.type==='blur'&&document.activeElement?.tagName!=='IFRAME')return;for(const n of events)removeEventListener(n,here,true);
 if(bridgeTest)return;
 // Back at a screen that played to an empty room: play it again, if nothing is being used.
 const idle=!document.body.classList.contains('workspace-active')&&!document.querySelector('.workspace-host iframe,dialog[open]')&&['','#','#home'].includes(location.hash)&&![...document.querySelectorAll('textarea,input')].some(el=>el===document.activeElement);
 if(Date.now()-began>3e5&&idle){try{sessionStorage.removeItem('spower-intro-tab-countdown')}catch{}location.reload();return}
 try{localStorage.setItem(KEY,'1')}catch{}
}
for(const n of events)addEventListener(n,here,{capture:true,passive:true});
})();
