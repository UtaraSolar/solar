// Mochi for the 3.0 tour: one short act per station, then a quiet idle.
// Self-contained: no network, storage or messages. Driven by one clock so any frame can be reproduced.
export const ACT_MS=2800;
const NS='http://www.w3.org/2000/svg';
const c01=v=>Math.max(0,Math.min(1,v)),seg=(t,a,b)=>c01((t-a)/(b-a)),mix=(a,b,k)=>a+(b-a)*k;
const io=k=>k<.5?2*k*k:1-(2-2*k)**2/2,out=k=>1-(1-k)**3,back=k=>k<=0?0:k>=1?1:1+2.7*(k-1)**3+1.7*(k-1)**2;
let uid=0;
const body=id=>`<ellipse class="m-sh" cx="0" cy="62" rx="50" ry="8" fill="#02070c" opacity=".45"/><g class="m-b">
<path class="m-el" d="M-35-28Q-63-60-59-79Q-52-90-41-77L-15-40Z" fill="url(#${id})"/><path class="m-er" d="M30-32Q45-72 59-74Q74-70 63-49L49-25Z" fill="url(#${id})"/>
<path d="M-53 18Q-58-20-31-31Q-13-40 13-35Q49-36 54 0Q65 34 37 48Q7 65-30 51Q-55 45-53 18Z" fill="url(#${id})" stroke="#ffe8c8" stroke-width="2"/>
<ellipse cx="-33" cy="21" rx="10" ry="6" fill="#ee906f" opacity=".6"/><ellipse cx="34" cy="21" rx="10" ry="6" fill="#ee906f" opacity=".6"/>
<g class="m-ey" fill="#49323a"><ellipse cx="-20" cy="13" rx="4.8" ry="6"/><ellipse cx="20" cy="13" rx="4.8" ry="6"/></g>
<path class="m-mo" d="M-7 23Q0 31 7 23" fill="none" stroke="#49323a" stroke-width="3.4" stroke-linecap="round"/>
<path d="M-34 47Q0 55 37 45L31 55Q1 68-30 56Z" fill="#326d70"/><path class="m-sc" d="M30 50Q54 49 72 66L47 68L26 58Z" fill="#4b958c"/>
<g transform="rotate(-10 0 -29)"><path d="M-22-31Q-28-54 2-61Q33-60 38-33Z" fill="#ba473e"/><path d="M-20-33Q4-39 36-35Q52-35 46-27Q18-20-22-26Z" fill="#e8614d"/><text x="10" y="-41" font-size="8.5" fill="#fff4d9" text-anchor="middle" font-weight="900" font-family="system-ui">SPOWER</text></g>
<g fill="url(#${id})" stroke="#eebd8c" stroke-width="1.6"><ellipse class="m-pl" rx="10" ry="8.5"/><ellipse class="m-pr" rx="10" ry="8.5"/></g></g>`;
const coin=(x,y,r)=>`<g transform="translate(${x} ${y})"><circle r="${r}" fill="#f3c25b" stroke="#ffe7a6" stroke-width="2.4"/><circle r="${r*.7}" fill="none" stroke="#b97a24" stroke-width="1.4"/><text y="${r*.3}" font-size="${r*.8}" text-anchor="middle" font-weight="800" fill="#7a4c10" font-family="system-ui">RM</text></g>`;
const star=(x,y,s,c)=>`<path class="st" data-x="${x}" data-y="${y}" data-s="${s}" d="M0-9L2.4-2.4L9 0L2.4 2.4L0 9L-2.4 2.4L-9 0L-2.4-2.4Z" fill="${c}"/>`;
const curve=u=>[mix(66,330,u),mix(151,56,u*u*.55+u*.45)];
const curveD='M'+Array.from({length:25},(_,i)=>curve(i/24).map(v=>v.toFixed(1)).join(' ')).join('L');
const props={
 quotation:`<g class="card a"><rect x="-26" y="-34" width="52" height="68" rx="7" fill="#15283b" stroke="#6bd3ad" stroke-width="2"/><path d="M-14-12L0-23L14-12V3H-14Z" fill="none" stroke="#6bd3ad" stroke-width="2.6" stroke-linejoin="round"/><path d="M-14 14H14M-14 23H5" stroke="#8ba5b8" stroke-width="3" stroke-linecap="round"/></g>
 <g class="card b"><rect x="-26" y="-34" width="52" height="68" rx="7" fill="#2b2419" stroke="#f3c25b" stroke-width="2.4"/><rect x="-11" y="-22" width="22" height="26" rx="4" fill="none" stroke="#f3c25b" stroke-width="2.6"/><path d="M2-18L-5-8H1L-2 0L6-11H0Z" fill="#f3c25b"/><path d="M-14 14H14M-14 23H5" stroke="#c9ad7c" stroke-width="3" stroke-linecap="round"/></g>
 <g class="bill"><path d="M-22-28H22V24L15 29L7 24L0 29L-7 24L-15 29L-22 24Z" fill="#fff8ea" stroke="#d9c7a6" stroke-width="1.5"/><path d="M4-23L-8-4H0L-4 11L10-9H2Z" fill="#e8614d"/><path d="M-13 17H13" stroke="#b9ab93" stroke-width="3" stroke-linecap="round"/></g>`,
 roi:`<path d="M56 156H350M56 156V44" stroke="#4a647c" stroke-width="2.5" stroke-linecap="round" fill="none"/><path class="cv" d="${curveD}" fill="none" stroke="#66e2be" stroke-width="5" stroke-linecap="round" pathLength="1"/><g class="flag"><path d="M0 0V-40" stroke="#fff1cf" stroke-width="3" stroke-linecap="round"/><path d="M1-40L26-31L1-22Z" fill="#e8614d"/></g><g class="coin">${coin(0,0,17)}</g>`,
 credit:`<g class="big"><rect x="-46" y="-23" width="92" height="46" rx="9" fill="#2d5f8d" stroke="#8fc9f3" stroke-width="2.4"/><text y="8" font-size="22" text-anchor="middle" font-weight="800" fill="#eaf6ff" font-family="system-ui">RM</text></g>${[0,1,2,3,4].map(i=>`<g class="bit" data-i="${i}"><rect x="-15" y="-15" width="30" height="30" rx="7" fill="#2d5f8d" stroke="#8fc9f3" stroke-width="2"/><circle r="7" fill="#f3c25b"/></g>`).join('')}`,
 ag:`<g class="doc"><rect x="-37" y="-50" width="74" height="100" rx="7" fill="#fff8ea" stroke="#d9c7a6" stroke-width="1.5"/><path d="M-24-34H12" stroke="#8a78c9" stroke-width="5" stroke-linecap="round"/><path d="M-24-19H24M-24-8H24M-24 3H10" stroke="#c9bda6" stroke-width="3.4" stroke-linecap="round"/><g class="mark"><circle r="15" fill="none" stroke="#d2453b" stroke-width="3.4"/><path d="M-7 0L-2 6L8-6" fill="none" stroke="#d2453b" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g></g><g class="stamp"><rect x="-5" y="-26" width="10" height="17" rx="4" fill="#a8572f"/><circle cy="-28" r="8" fill="#c4703f"/><rect x="-15" y="-10" width="30" height="10" rx="3" fill="#7d3d20"/></g>`,
 done:[[70,52,1.1,'#f3c25b'],[118,26,.8,'#66e2be'],[156,58,.6,'#ffb4a6'],[262,56,.7,'#8fc9f3'],[306,28,1.1,'#f3c25b'],[352,58,.8,'#b8a0ff'],[210,14,.7,'#fff1cf']].map(a=>star(...a)).join('')
};
export function createMochi(host,{reduced=matchMedia('(prefers-reduced-motion: reduce)').matches}={}){
 const id='mochi-g'+(++uid),svg=document.createElementNS(NS,'svg');svg.setAttribute('viewBox','50 -36 334 208');svg.setAttribute('aria-hidden','true');svg.classList.add('mochi-act');
 svg.innerHTML=`<defs><linearGradient id="${id}"><stop stop-color="#fff1dc"/><stop offset="1" stop-color="#ffd4a3"/></linearGradient></defs><g class="pb"></g><g class="m">${body(id)}</g><g class="pf"></g>`;host.append(svg);
 const q=s=>svg.querySelector(s),pb=q('.pb'),pf=q('.pf');let act='',start=0,raf=0,quiet=!!reduced;
 const T=(e,x,y,r=0,sx=1,sy=sx)=>e&&e.setAttribute('transform',`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${r.toFixed(2)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)})`),O=(e,v)=>e&&e.setAttribute('opacity',v.toFixed(3));
 const G=101; // y of Mochi's centre when standing
 function pose({x,y=0,r=0,sq=0,face=1,ear=0,pl=[-40,40],pr=[40,40],smile=0,blink=0,s=1}){
  const m=q('.m');T(m,x,G+(1-s)*60,0,s);const h=Math.max(0,-y);
  T(q('.m-sh'),0,0);q('.m-sh').setAttribute('rx',(50-h*.28).toFixed(1));O(q('.m-sh'),.45-Math.min(.3,h*.005));
  q('.m-b').setAttribute('transform',`translate(0 ${(y+54*sq).toFixed(2)}) rotate(${r.toFixed(2)}) scale(${(face*(1+sq*.75)).toFixed(3)} ${(1-sq).toFixed(3)})`);
  q('.m-el').setAttribute('transform',`rotate(${(-ear).toFixed(2)} -30 -35)`);q('.m-er').setAttribute('transform',`rotate(${ear.toFixed(2)} 40 -32)`);q('.m-sc').setAttribute('transform',`rotate(${(ear*1.4).toFixed(2)} 28 52)`);
  q('.m-pl').setAttribute('cx',pl[0]);q('.m-pl').setAttribute('cy',pl[1]);q('.m-pr').setAttribute('cx',pr[0]);q('.m-pr').setAttribute('cy',pr[1]);
  q('.m-ey').setAttribute('transform',`translate(0 ${(13*blink).toFixed(2)}) scale(1 ${(1-blink).toFixed(3)})`);
  q('.m-mo').setAttribute('d',smile>.5?'M-9 21Q0 36 9 21Z':'M-7 23Q0 31 7 23');q('.m-mo').setAttribute('fill',smile>.5?'#a8443c':'none');
 }
 const idle=ms=>{const b=Math.sin(ms/620);const w=ms%3400;return{sq:.012+.014*b,ear:2.5*b,blink:w>3180?Math.sin((w-3180)/220*Math.PI):0}};
 const acts={
  quotation(t,i){const run=io(seg(t,0,.42)),x=mix(-60,128,run),hop=t<.42?Math.abs(Math.sin(t/.42*Math.PI*4)):0,toss=seg(t,.46,.68),pop=[back(seg(t,.62,.8)),back(seg(t,.7,.88))];
   pose({x,y:-hop*18-Math.sin(toss*Math.PI)*10,r:t<.42?5:0,sq:t<.42?.06*(1-hop):t<.5?.14*Math.sin(seg(t,.42,.5)*Math.PI):i.sq,ear:t<.42?hop*12:i.ear,pl:[-30,-22+22*out(toss)*2.6],pr:[30,-22+22*out(toss)*2.6],smile:t>.5?1:0,blink:t>.9?i.blink:0,s:.86});
   const by=G-66-hop*16;T(q('.bill'),mix(x+2,252,io(toss)),mix(by,78,io(toss))-Math.sin(toss*Math.PI)*34,t<.42?Math.sin(t*40)*5:toss*360,1-.5*seg(t,.62,.72));O(q('.bill'),1-seg(t,.62,.72));
   T(q('.a'),mix(252,238,pop[0]),88,-5*pop[0],Math.max(.001,pop[0]*1.12));T(q('.b'),mix(252,318,pop[1]),86,5*pop[1],Math.max(.001,pop[1]*1.12));},
  roi(t,i){const u=mix(.0,.86,io(seg(t,.12,.72))),[cx,cy]=curve(u),[ax,ay]=curve(Math.max(0,u-.02)),[bx,by]=curve(Math.min(1,u+.02)),a=Math.atan2(by-ay,bx-ax)*180/Math.PI,push=t>.12&&t<.72,step=push?Math.abs(Math.sin(t*46)):0,won=seg(t,.74,.9);
   const s=.62,mx=cx-46*Math.cos(a*Math.PI/180),my=cy-46*Math.sin(a*Math.PI/180);
   pose({x:mx,y:0,r:push?9:0,sq:push?.035*step:i.sq,ear:push?step*7:i.ear+won*(1-won)*30,pl:[push?20:-40,push?26:mix(26,40-60*won,won)],pr:[push?50:44,push?22:mix(22,-24,won)],smile:won,blink:t>.95?i.blink:0,s});
   const m=q('.m');T(m,mx,my-38-Math.sin(won*Math.PI)*20,push?a*.55:0,s);O(q('.m-sh'),0);
   T(q('.coin'),cx,cy-20,u/.86*720);q('.cv').setAttribute('stroke-dasharray','1');q('.cv').setAttribute('stroke-dashoffset',String(1-Math.max(seg(t,0,.16)*.12,Math.min(1,u+.1),won)));
   const f=curve(1);T(q('.flag'),f[0],f[1],0,Math.max(.001,back(won)));},
  credit(t,i){const drop=seg(t,0,.16),jump=seg(t,.26,.52),hit=t>=.5,sp=back(seg(t,.5,.74)),arc=Math.sin(jump*Math.PI),land=seg(t,.72,.86);
   const x=hit?mix(214,92,io(seg(t,.54,.76))):mix(92,214,io(jump)),y=hit?-46-Math.sin(seg(t,.54,.76)*Math.PI)*34+46*seg(t,.62,.76):-arc*62-46*jump;
   pose({x,y,r:jump>0&&!hit?jump*360:0,sq:t<.26?.2*Math.sin(seg(t,.14,.26)*Math.PI/1):land>0&&land<1?.16*Math.sin(land*Math.PI):i.sq,ear:arc*14+i.ear,pl:[-40,hit?40:40-50*arc],pr:[40,hit?40:40-50*arc],smile:hit?1:0,blink:t>.9?i.blink:0,s:.8});
   T(q('.big'),mix(214,214,1),mix(-40,138,out(drop))+(drop>=1&&t<.24?-Math.sin(seg(t,.16,.24)*Math.PI)*6:0));O(q('.big'),hit?0:1);
   svg.querySelectorAll('.bit').forEach(e=>{const n=+e.dataset.i,k=sp,late=seg(t,.5+n*.02,.76+n*.02);T(e,mix(214,196+n*42,k),142-Math.sin(late*Math.PI)*(38+n*5),(1-late)*(n%2?50:-50));O(e,hit?1:0);});},
  ag(t,i){const walk=io(seg(t,0,.26)),up=seg(t,.32,.54),down=seg(t,.54,.62),after=seg(t,.66,.84),x=mix(-50,150,walk),lift=t<.54?out(up):1-down*down,hop=t<.26?Math.abs(Math.sin(t/.26*Math.PI*3)):0,imp=down>=1?Math.sin(seg(t,.62,.74)*Math.PI):0;
   const rx=mix(x,mix(150,196,io(up)),t>.3?1:0),y=-hop*12-lift*50*(up>0?1:0);
   pose({x:mix(rx,132,io(after)),y,sq:down>=1&&t<.74?.17*imp:i.sq,ear:lift*(up>0?14:0)+hop*8+i.ear,pl:[-40,40],pr:[mix(48,40,after),mix(8,40,after)],smile:down>=1?1:0,blink:t>.9?i.blink:0,s:.82});
   T(q('.doc'),266,96+imp*3,mix(-4,0,down)+imp*1.5);T(q('.mark'),12,26,-12,down>=1?mix(1.35,1,out(seg(t,.62,.72))):.001);
   const sx=mix(mix(rx,132,io(after))+44,278,seg(t,.4,.54)*(1-after)),sy=mix(G+y+8,123,down*(1-after));T(q('.stamp'),sx,sy,mix(-14,0,down));O(q('.stamp'),1-seg(t,.7,.84));},
  done(t,i,ms){const j=seg(t,0,.3),wv=Math.sin(ms/115);pose({x:210,y:-Math.sin(j*Math.PI)*40-(t>.3&&t<.52?Math.sin(seg(t,.3,.52)*Math.PI)*16:0),sq:t>.52?i.sq:.03,ear:i.ear+wv*(t<1?4:2),pl:[-42,38],pr:[56+wv*7,-14-Math.abs(wv)*4],smile:1,blink:t>.9?i.blink:0,s:.98});
   svg.querySelectorAll('.st').forEach((e,n)=>{const k=back(seg(t,.08+n*.05,.3+n*.05)),s=+e.dataset.s*(1+.16*Math.sin(ms/300+n));T(e,mix(210,+e.dataset.x,k),mix(90,+e.dataset.y,k),ms/40*(n%2?1:-1),Math.max(.001,k*s));});}
 };
 function draw(ms){if(act)acts[act](c01(ms/ACT_MS),ms>ACT_MS*.9?idle(ms):{sq:0,ear:0,blink:0},ms)}
 let last=0;
 // Full rate while acting; about 30 fps while idling, to spare phone batteries.
 function loop(now){const ms=now-start;if(ms<ACT_MS||now-last>30){last=now;draw(ms)}raf=requestAnimationFrame(loop)}
 function stop(){cancelAnimationFrame(raf);raf=0}
 function play(name){if(!acts[name])return;stop();act=name;svg.style.visibility='';pb.innerHTML=props[name];pf.innerHTML='';if(name==='ag'){pf.append(q('.stamp'))}if(name==='quotation')pf.append(q('.bill'));start=performance.now();if(quiet)draw(ACT_MS);else raf=requestAnimationFrame(loop)}
 return{play,stop,mount:to=>to.append(svg),clear(){stop();act='';svg.style.visibility='hidden'},seek:(name,ms)=>{play(name);stop();draw(ms)},quiet(v){quiet=v;if(act){v?(stop(),draw(ACT_MS)):play(act)}},destroy(){stop();svg.remove()}};
}
