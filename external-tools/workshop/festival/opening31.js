/* SPOWER openings: one short story per theme. Canvas only, no libraries.
   original: sunrise over a solar roof / countdown: the city lights up, a rocket writes 2027
   cny: red doors open on a lantern street / raya: a ketupat is woven, oil lamps catch one by one
   merdeka: the city lights up and the flag unfurls / midautumn: the moon rises and a rabbit leaps across it
   haji: a rosette of light becomes the turning stars / wesak: a drop falls and a lotus opens */
(()=>{
const TAU=Math.PI*2,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),seg=(t,a,b)=>clamp((t-a)/(b-a));
const out=x=>1-(1-x)**3,io=x=>x<.5?4*x**3:1-(2-2*x)**3/2,back=x=>1+2.4*(x-1)**3+1.4*(x-1)**2,rnd=i=>{const v=Math.sin(i*127.1+11.7)*43758.5453;return v-Math.floor(v)};
const sheet=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
const glows={};
function glow(col){if(glows[col])return glows[col];const s=sheet(128,128),c=s.getContext('2d'),g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,col);g.addColorStop(.25,col+'88');g.addColorStop(1,col+'00');c.fillStyle=g;c.fillRect(0,0,128,128);return glows[col]=s}
const TIMES={original:{logo:1.15,text:1.45,end:2.9},countdown:{logo:2.75,text:3,end:5.6},cny:{logo:1.25,text:1.65,end:4.9},raya:{logo:1.75,text:2.1,end:5},merdeka:{logo:2.35,text:2.7,end:5.8},midautumn:{logo:2.3,text:2.65,end:5.8},haji:{logo:2.35,text:2.7,end:6},wesak:{logo:2.6,text:2.95,end:6.2}};
const SKY={original:['#050b1c','#0c1a36','#16294a'],countdown:['#050818','#0d1030','#1b1646'],cny:['#240511','#4d0d1b','#7d1a22'],raya:['#03151f','#07333a','#0d4d49'],merdeka:['#060a24','#131b52','#5a2a62'],midautumn:['#070c28','#18225a','#4a4a86'],haji:['#05121f','#0e3347','#5a5a5c'],wesak:['#120a26','#3a2158','#8a5684']};
const css=`.op31.brand-opening{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:clamp(6px,1.6vh,18px);box-sizing:border-box;overflow:hidden}
.op31>.op31-art{position:absolute;inset:0;width:100%;height:100%;z-index:0;pointer-events:none;margin:0}
.op31>:not(.op31-art,.opening-skip){position:relative;z-index:2}
.op31.brand-opening>.xmas26-logo,.op31.brand-opening>.opening-mark{animation:op31-logo .85s cubic-bezier(.16,.84,.28,1) var(--op-logo) both!important}
.op31.brand-opening>.greeting,.op31.brand-opening>.opening-caption{animation:op31-text .7s cubic-bezier(.16,.84,.28,1) var(--op-text) both!important}
.op31 .opening-orbit,.op31 .opening-flare,.op31 .opening-line,.op31::before,.op31::after{display:none!important}
.op31>.opening-skip{z-index:3}
html .op31>.greeting :is(b,span,small){text-wrap:balance;max-width:88vw}
@keyframes op31-logo{from{opacity:0;transform:scale(.86)}to{opacity:1;transform:none}}
@keyframes op31-text{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}`;

const SETS={};
/* ---- everyday: sunrise over a solar roof ---- */
SETS.original=v=>{
  const {w,h,c}=v,hy=h*.64,cols=w<600?6:12,rows=4,vx=w/2,sx=w/2,sy=v.cy,R=Math.min(w,h)*.2;
  const dawn=sheet(w,h),d=dawn.getContext('2d');let g=d.createLinearGradient(0,0,0,hy);g.addColorStop(0,'#142a55');g.addColorStop(.55,'#7a4d74');g.addColorStop(.84,'#f0955a');g.addColorStop(1,'#ffd98f');d.fillStyle=g;d.fillRect(0,0,w,h);
  const dusk=c.createLinearGradient(0,0,0,hy);dusk.addColorStop(0,'#081330');dusk.addColorStop(.72,'#0d1a3c');dusk.addColorStop(1,'#2a2348');
  const town=sheet(w,h),q=town.getContext('2d');const win=[];
  for(let k=0;k<2;k++){q.fillStyle=k?'#0a1530':'#14234a';let x=-20,i=0;while(x<w+20){const hw=(w<600?52:86)*(1+rnd(i+k*50)*.5),hh=(k?20:34)*(w<600?.8:1.1)*(1+rnd(i+k*31)*.6),y=hy+8;q.beginPath();q.moveTo(x,y);q.lineTo(x,y-hh);q.lineTo(x+hw*.5,y-hh-hw*.24);q.lineTo(x+hw,y-hh);q.lineTo(x+hw,y);q.fill();if(k&&rnd(i+7)>.25)win.push([x+hw*.3,y-hh*.72],[x+hw*.58,y-hh*.72]);x+=hw*(.9+rnd(i+3)*.35);i++}}
  const pt=(u,r)=>{const z=r/rows,p=.22+.78*z**1.35;return [vx+(u-.5)*w*2.3*p,hy+8+(h*1.03-hy)*((p-.22)/.78)]};
  const roof=sheet(w,h),r=roof.getContext('2d');r.fillStyle='#070e20';r.fillRect(0,hy+6,w,h);const cells=[];
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const m=.05/cols*3,a=pt(i/cols+m/3,j+.05),b=pt((i+1)/cols-m/3,j+.05),e=pt((i+1)/cols-m/3,j+.95),f=pt(i/cols+m/3,j+.95);const P=new Path2D;P.moveTo(...a);P.lineTo(...b);P.lineTo(...e);P.lineTo(...f);P.closePath();
    g=r.createLinearGradient(0,a[1],0,f[1]);g.addColorStop(0,'#24558c');g.addColorStop(1,'#0e274d');r.fillStyle=g;r.fill(P);r.strokeStyle='#8db7e0';r.lineWidth=1.4;r.stroke(P);r.strokeStyle='#6f9dd055';r.lineWidth=1;r.beginPath();for(let k=1;k<4;k++){const A=[a[0]+(b[0]-a[0])*k/4,a[1]],B=[f[0]+(e[0]-f[0])*k/4,f[1]];r.moveTo(...A);r.lineTo(...B)}for(let k=1;k<3;k++){const y=k/3;r.moveTo(a[0]+(f[0]-a[0])*y,a[1]+(f[1]-a[1])*y);r.lineTo(b[0]+(e[0]-b[0])*y,b[1]+(e[1]-b[1])*y)}r.stroke();cells.push([P,(i+.5)/cols,j])}
  return t=>{
    const up=io(seg(t,.05,1.35)),y=hy+R*.5+(sy-hy-R*.5)*up;
    c.globalAlpha=up;c.drawImage(dawn,0,0,w,h);c.globalAlpha=1;
    c.globalAlpha=(1-up)*.8;for(let i=0;i<70;i++){c.fillStyle='#fff';c.fillRect(rnd(i)*w,rnd(i+99)*hy*.8,1.4,1.4)}
    c.globalCompositeOperation='lighter';
    c.save();c.translate(sx,y);c.rotate(t*.12);for(let i=0;i<14;i++){c.rotate(TAU/14);c.globalAlpha=.09*up*(1+.5*Math.sin(t*3+i*2));c.fillStyle='#ffd98a';c.beginPath();c.moveTo(-R*.12,0);c.lineTo(-R*.5,-Math.max(w,h));c.lineTo(R*.5,-Math.max(w,h));c.lineTo(R*.12,0);c.fill()}c.restore();
    c.globalAlpha=.35+.45*up;c.drawImage(glow('#ffb45e'),sx-R*3.4,y-R*3.4,R*6.8,R*6.8);c.globalCompositeOperation='source-over';
    /* the disc softens into a dark halo so the gold logo stays readable */
    const k=seg(t,.95,1.5);c.globalAlpha=1-k;c.fillStyle='#fff0c4';c.beginPath();c.arc(sx,y,R*.62*(1+k*1.6),0,TAU);c.fill();
    c.globalAlpha=k*.74;c.fillStyle=dusk;c.fillRect(0,0,w,h);c.globalAlpha=k*.5;c.globalCompositeOperation='lighter';c.drawImage(glow('#e08a3a'),sx-R*3.2,hy-R*1.1,R*6.4,R*2.2);c.globalCompositeOperation='source-over';c.globalAlpha=1;
    c.drawImage(town,0,0,w,h);
    const lit=seg(t,.7,1.6);win.forEach(([x,yy],i)=>{const a=clamp(lit*win.length-i*.9);if(a>0){c.globalAlpha=a;c.fillStyle='#ffd98a';c.fillRect(x,yy,w<600?5:8,w<600?5:7)}});c.globalAlpha=1;
    c.drawImage(roof,0,0,w,h);
    c.globalCompositeOperation='lighter';const s=-.25+1.6*io(seg(t,.55,2.1));for(const [P,u,j] of cells){const a=Math.exp(-(((u+j*.05-s)/.13)**2));if(a>.02){c.globalAlpha=a*.75;c.fillStyle='#ffc56b';c.fill(P)}else if(u<s){c.globalAlpha=.13;c.fillStyle='#ffb45e';c.fill(P)}}
    c.globalCompositeOperation='source-over';c.globalAlpha=1};
};
/* ---- scenes with a street, harbour or kampung: dim copy first, lit copy revealed ---- */
function stageScene(v,name){
  const {w,h,c,dpr}=v,sw=Math.max(w,Math.min(1150,h*1.15)),s=sw/900,sh=260*s,x0=w-sw,y0=h-sh,o={s,x0,y0,sw,sh,X:x=>x0+x*s,Y:y=>y0+y*s,ready:false};
  const img=new Image();img.onload=()=>{const lit=sheet(sw*dpr,sh*dpr),dim=sheet(sw*dpr,sh*dpr),d=dim.getContext('2d');lit.getContext('2d').drawImage(img,0,0,lit.width,lit.height);d.drawImage(lit,0,0);d.globalCompositeOperation='source-atop';d.fillStyle=SKY[v.theme][0]+'cc';d.fillRect(0,0,dim.width,dim.height);o.lit=lit;o.dim=dim;o.ready=true};
  img.src='/festival/art/'+name+'-open.svg';
  /* on(x) 0..1 = how lit the column at scene x is */
  o.draw=on=>{if(!o.ready)return;const n=36,A=[];let lo=1,hi=0;for(let i=0;i<=n;i++){const a=Math.max(0,Math.min(1,on(i*900/n)));A.push(a);lo=Math.min(lo,a);hi=Math.max(hi,a)}c.drawImage(o.dim,x0,y0,sw,sh);if(hi<=0)return;if(hi-lo<.004){c.globalAlpha=hi;c.drawImage(o.lit,x0,y0,sw,sh);c.globalAlpha=1;return}/* one soft mask, so no strip edges show */const L=o.lit,m=o.mix||(o.mix=sheet(L.width,L.height)),k=m.getContext('2d'),g=k.createLinearGradient(0,0,m.width,0);A.forEach((a,i)=>g.addColorStop(i/n,'rgba(0,0,0,'+a+')'));k.globalCompositeOperation='copy';k.drawImage(L,0,0);k.globalCompositeOperation='destination-in';k.fillStyle=g;k.fillRect(0,0,m.width,m.height);c.drawImage(m,x0,y0,sw,sh)};
  return o}
function spark(c,x,y,r){c.beginPath();c.moveTo(x-r,y);c.lineTo(x+r,y);c.moveTo(x,y-r*1.3);c.lineTo(x,y+r*1.3);c.stroke()}
/* ---- countdown ---- */
SETS.countdown=v=>{
  const {w,h,c}=v,S=stageScene(v,'countdown'),hx=S.X(732),hyy=S.Y(172),bx=w/2,by=v.cy,cols=['#ffd37a','#8ce6ff','#ff9f9f','#fff0bf','#c6a6ff'];
  const fs=Math.min(w*.3,h*.27),tx=sheet(fs*2.8,fs*1.2),q=tx.getContext('2d');q.font='800 '+fs+'px system-ui,sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillText('2027',tx.width/2,tx.height/2);
  const D=q.getImageData(0,0,tx.width,tx.height).data,pts=[],st=Math.max(3,fs/30);for(let y=0;y<tx.height;y+=st)for(let x=0;x<tx.width;x+=st)if(D[((y|0)*tx.width+(x|0))*4+3]>130)pts.push([bx-tx.width/2+x,by-tx.height/2+y]);
  const size=st*.8;
  function burst(x,y,r,p,k){if(p<=0||p>=1)return;c.save();c.translate(x,y);c.lineWidth=2.4;c.lineCap='round';c.globalCompositeOperation='lighter';c.globalAlpha=(1-p)*.45;c.drawImage(glow(cols[k%5]),-r,-r,r*2,r*2);for(let i=0;i<58;i++){const a=i*2.4,d=r*out(p)*(.55+.45*rnd(i+k)),X=Math.cos(a)*d,Y=Math.sin(a)*d+p*p*r*.4;c.globalAlpha=Math.min(1,(1-p)*1.5);c.strokeStyle=cols[(k+i%2)%5];c.beginPath();c.moveTo(X*.62,Y*.62);c.lineTo(X,Y);c.stroke();if(i%4==0){c.fillStyle='#fff';c.fillRect(X-1.2,Y-1.2,2.4,2.4)}}c.restore();c.globalAlpha=1}
  return (t,o)=>{
    c.globalAlpha=.7;c.fillStyle='#fff';for(let i=0;i<80;i++){c.globalAlpha=.25+.4*Math.abs(Math.sin(t+i));c.fillRect(rnd(i)*w,rnd(i+99)*h*.6,1.3,1.3)}c.globalAlpha=1;
    /* light spreads out from the solar roof */
    const reach=out(seg(t,.12,1.25))*810;S.draw(x=>clamp((reach-Math.abs(x-732))/70));
    if(t<1.3){c.globalCompositeOperation='lighter';c.globalAlpha=1-seg(t,.7,1.3);const g=70*S.s*(.4+seg(t,0,.5));c.drawImage(glow('#8ce6ff'),hx-g*1.6,hyy-g*.5,g*3.2,g);c.globalCompositeOperation='source-over';c.globalAlpha=1}
    const p=seg(t,.72,1.38);
    if(p>0&&p<1){const e=out(p),X=hx+(bx-hx)*e,Y=hyy+(by-hyy)*e;c.lineCap='round';for(let i=0;i<16;i++){const k=out(clamp(p-i*.018));c.globalAlpha=(1-i/16)*.9;c.strokeStyle=i<4?'#fff6d8':'#ffb45e';c.lineWidth=3.4-i*.16;const x1=hx+(bx-hx)*k,y1=hyy+(by-hyy)*k,k2=out(clamp(p-(i+1)*.018));c.beginPath();c.moveTo(x1,y1);c.lineTo(hx+(bx-hx)*k2,hyy+(by-hyy)*k2);c.stroke()}c.globalAlpha=1;c.drawImage(glow('#ffe6b0'),X-26,Y-26,52,52)}
    if(t>1.38&&t<3.5){const f=seg(t,1.38,1.62);if(f<1){c.globalCompositeOperation='lighter';c.globalAlpha=(1-f)*.9;const g=Math.min(w,h)*(.4+f);c.drawImage(glow('#ffe6b0'),bx-g,by-g,g*2,g*2);c.globalCompositeOperation='source-over'}
      const fall=seg(t,2.55,3.45);{const gl=seg(t,1.75,2.15)*(1-fall)*.42;if(gl>0){c.globalCompositeOperation='lighter';c.globalAlpha=gl;c.drawImage(glow('#ff9a3c'),bx-fs*1.9,by-fs*.95,fs*3.8,fs*1.9);c.globalCompositeOperation='source-over'}}pts.forEach(([x,y],i)=>{const a=rnd(i)*TAU,d=Math.min(w,h)*(.18+.34*rnd(i+5)),q=seg(t,1.38,1.75),m=io(seg(t,1.62+rnd(i+9)*.2,2.12+rnd(i+9)*.2)),ex=bx+Math.cos(a)*d*out(q),ey=by+Math.sin(a)*d*out(q)+q*18;
        c.globalAlpha=(1-fall)*(.86+.14*Math.sin(t*14+i));c.fillStyle=i%7===0?'#fff':i%3?'#ffd76f':'#ffb347';c.fillRect(ex+(x-ex)*m+(rnd(i+3)-.5)*40*fall,ey+(y-ey)*m+fall*fall*h*.3*(.4+rnd(i+4)),size,size)});c.globalAlpha=1}
    if(t>2.2)for(let i=0;i<5;i++){const q=(t-2.2+i*.42)/2.1;const cyc=q%1;if(q>=i*.2)burst(w*[.13,.87,.3,.11,.9][i],h*[.17,.15,.05,.6,.62][i],Math.min(w,h)*.23,cyc,i)}
    if(o.after>=0&&o.after<4)for(const x of [.22,.5,.78])burst(w*x,h*.32,Math.min(w,h)*.34,(o.after%1.75)/1.75,Math.round(x*9));
  };
};
/* ---- lunar new year ---- */
SETS.cny=v=>{
  const {w,h,c,dpr}=v,S=stageScene(v,'cny'),dw=w/2,door=[0,1].map(side=>{const s=sheet(dw*dpr,h*dpr),d=s.getContext('2d');d.scale(dpr,dpr);let g=d.createLinearGradient(0,0,dw,0);const cs=side?['#8d1119','#b81a20','#7a0d15']:['#7a0d15','#b81a20','#8d1119'];cs.forEach((x,i)=>g.addColorStop(i/2,x));d.fillStyle=g;d.fillRect(0,0,dw,h);
    d.strokeStyle='#e7b45a';d.lineWidth=3;d.strokeRect(9,9,dw-18,h-18);d.lineWidth=1;d.strokeRect(16,16,dw-32,h-32);
    const n=Math.max(3,Math.round(dw/104)),m=Math.max(6,Math.round(h/104)),r=Math.min(15,dw/n*.17);for(let i=0;i<n;i++)for(let j=0;j<m;j++){const x=dw*(i+.5)/n,y=h*(j+.5)/m,inner=side?i<1:i>n-2;if(inner&&Math.abs(y-h/2)<h*.2)continue;const k=d.createRadialGradient(x-r*.35,y-r*.4,1,x,y,r);k.addColorStop(0,'#fff0bd');k.addColorStop(.5,'#e2a63f');k.addColorStop(1,'#7c4a12');d.fillStyle='#4a060c77';d.beginPath();d.arc(x+2,y+3,r,0,TAU);d.fill();d.fillStyle=k;d.beginPath();d.arc(x,y,r,0,TAU);d.fill()}
    const F=Math.min(w*.3,h*.2),X=side?0:dw;d.save();d.translate(X,h/2);d.rotate(Math.PI/4);d.fillStyle='#d9281f';d.fillRect(-F/2,-F/2,F,F);d.strokeStyle='#ffd98a';d.lineWidth=3;d.strokeRect(-F/2+6,-F/2+6,F-12,F-12);d.rotate(-Math.PI/4);d.fillStyle='#ffe09a';d.font='700 '+F*.62+'px "Kaiti SC","STKaiti","KaiTi","Noto Serif CJK SC","Songti SC",serif';d.textAlign='center';d.textBaseline='middle';d.fillText('福',0,F*.03);d.restore();return s});
  function doors(a){const N=26;for(let side=0;side<2;side++){const T=door[side];for(let i=0;i<N;i++){const u0=i/N,u1=(i+1)/N,f=u=>1/(1+u*Math.sin(a)*.95),px=u=>u*dw*Math.cos(a)*f(u),x0=px(u0),x1=px(u1),k=f((u0+u1)/2),H=h*k;const sx=side?T.width*(1-u1):T.width*u0;const X=side?w-x1:x0;c.drawImage(T,sx,0,T.width/N,T.height,X-.5,h/2-H/2,x1-x0+1,H);}}
    if(a>0){c.fillStyle='rgba(30,2,8,'+(.62*Math.sin(a)).toFixed(3)+')';const e=dw*Math.cos(a)/(1+Math.sin(a)*.95);c.fillRect(0,0,e,h);c.fillRect(w-e,0,e,h)}}
  const L=[[470,46,14],[540,70,17],[612,74,15],[684,56,18],[756,46,14],[826,56,16]];
  function lantern(x,y,r,on,sw){c.save();c.translate(x,y);c.rotate(sw);if(on>0){c.globalCompositeOperation='lighter';c.globalAlpha=on*.8;c.drawImage(glow('#ff8a3a'),-r*2.7,-r*2.7,r*5.4,r*5.4);c.globalCompositeOperation='source-over';c.globalAlpha=1}
    c.fillStyle='#7c0f18';c.beginPath();c.ellipse(0,0,r,r*.82,0,0,TAU);c.fill();if(on>0){const g=c.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,'#ffd67c');g.addColorStop(.5,'#f4441f');g.addColorStop(1,'#a50f1a');c.globalAlpha=on;c.fillStyle=g;c.fill();c.globalAlpha=1}
    c.strokeStyle='#ffc861';c.lineWidth=Math.max(.8,r*.05);for(const k of[.35,.72]){c.beginPath();c.ellipse(0,0,r*k,r*.82,0,0,TAU);c.stroke()}c.fillStyle='#ffd67c';c.fillRect(-r*.36,-r*.98,r*.72,r*.2);c.fillRect(-r*.36,r*.78,r*.72,r*.2);c.strokeStyle='#ffd67c';c.beginPath();c.moveTo(0,r*.95);c.lineTo(0,r*1.3);c.stroke();c.fillStyle='#f0532d';c.fillRect(-r*.13,r*1.3,r*.26,r*.65);c.restore()}
  const big=[[.09,.17,.052],[.91,.17,.052],[.2,.09,.034],[.8,.09,.034]],m=Math.min(w,h);
  function cracker(X,t){const n=22,top=h*.02,step=h*.021;c.strokeStyle='#e7b45a';c.lineWidth=1.4;for(let i=0;i<n;i++){const at=2+(n-1-i)*.085,y=top+i*step,left=t<at;if(left){c.fillStyle=i%2?'#e0312a':'#c21f22';c.save();c.translate(X,y);c.rotate(.5);c.fillRect(1,-3,12,5);c.rotate(-1);c.fillRect(-13,-3,12,5);c.restore();continue}
      const q=(t-at)/.22;if(q<1){c.globalCompositeOperation='lighter';c.globalAlpha=1-q;const g=46+30*q;c.drawImage(glow('#ffd37a'),X-g,y-g,g*2,g*2);c.strokeStyle='#fff3c4';for(let k=0;k<5;k++){const a=rnd(i*7+k)*TAU,d=10+q*40;spark(c,X+Math.cos(a)*d,y+Math.sin(a)*d,4*(1-q))}c.globalCompositeOperation='source-over';c.globalAlpha=1}
      const f=t-at;if(f<2.4)for(let k=0;k<3;k++){const s=i*13+k,dx=(rnd(s)-.5)*170*out(clamp(f*1.3)),yy=y+(-50*rnd(s+2)*f+150*f*f*.6);c.globalAlpha=clamp(1.5-f*.7);c.fillStyle=k?'#e0312a':'#ffb45e';c.save();c.translate(X+dx,yy);c.rotate(f*6+s);c.fillRect(-4,-2.5,8,5);c.restore()}c.globalAlpha=1}}
  return (t,o)=>{
    const a=io(seg(t,.42,1.5))*1.5;
    if(a>0){c.globalAlpha=.5;for(let i=0;i<60;i++){c.fillStyle='#ffe0a0';c.fillRect(rnd(i)*w,rnd(i+99)*h*.5,1.4,1.4)}c.globalAlpha=1;
      const g=m*.95;c.globalAlpha=.55;c.drawImage(glow('#d9402a'),w/2-g,v.cy-g*.8,g*2,g*1.6);c.globalAlpha=1;
      S.draw(x=>seg(t,1.1+(x-420)/480*.95,1.45+(x-420)/480*.95));
      if(o.extra)o.extra(c,w,h,m,t);
      c.strokeStyle='#f3c26a';c.lineWidth=1.4;c.beginPath();c.moveTo(S.X(410),S.Y(0));c.quadraticCurveTo(S.X(560),S.Y(88),S.X(720),S.Y(26));c.quadraticCurveTo(S.X(880),S.Y(-20),S.X(900),S.Y(40));c.stroke();
      L.forEach(([x,y,r],i)=>lantern(S.X(x),S.Y(y),r*S.s,out(seg(t,1.25+i*.17,1.5+i*.17)),Math.sin(t*1.7+i)*.07));
      big.forEach(([x,y,r],i)=>{const d=back(seg(t,1.05+i*.14,1.75+i*.14)),Y=h*y*d-m*.25*(1-d),X=w*x;c.strokeStyle='#f3b658';c.beginPath();c.moveTo(X,0);c.lineTo(X,Y);c.stroke();lantern(X,Y,m*r*1.25,out(seg(t,1.7+i*.16,2+i*.16)),Math.sin(t*1.6+i)*.07)});
      const e=w<600?.035:.03;if(t>1.5){const s=out(seg(t,1.5,1.9));c.save();c.translate(0,-h*.5*(1-s));cracker(w*e,t);cracker(w*(1-e),t);c.restore()}}
    if(a<1.49)doors(a);
    const l=seg(t,.36,.6)*(1-seg(t,.9,1.6));if(l>0){c.globalCompositeOperation='lighter';c.globalAlpha=l*.85;const W=w*(.05+seg(t,.4,1.3)*.9);c.drawImage(glow('#ffb45e'),w/2-W/2,-h*.15,W,h*1.3);c.globalCompositeOperation='source-over';c.globalAlpha=1}
  };
};
/* ---- raya ---- */
SETS.raya=v=>{
  const {w,h,c}=v,S=stageScene(v,'raya'),m=Math.min(w,h),R=m*.17,n=5,cw=R*2/n;
  const lamps=[560,592,624,656,830,862],moon=new Path2D('M618 32A32 32 0 1 0 640 80A26 26 0 1 1 618 32Z'),star=new Path2D('M650 42l2.6 7 7.4.3-5.8 4.6 2 7.1-6.2-4.1-6.2 4.1 2-7.1-5.8-4.6 7.4-.3Z');
  function strip(x,y,W,H,col,rib){c.fillStyle=col;c.fillRect(x,y,W,H);c.fillStyle=rib;if(W>H)c.fillRect(x,y+H*.46,W,Math.max(1,H*.08));else c.fillRect(x+W*.46,y,Math.max(1,W*.08),H)}
  function weave(t){for(let j=0;j<n;j++){const e=out(seg(t,.02+j*.09,.42+j*.09)),dx=(1-e)*(j%2?1:-1)*R*7;if(e>0)strip(-R-R*.12*(1-e)+dx,-R+j*cw+cw*.04,R*2,cw*.92,'#d5e88f','#a9c75c')}
    for(let i=0;i<n;i++){const e=out(seg(t,.4+i*.09,.8+i*.09)),dy=(1-e)*(i%2?1:-1)*R*7;if(e<=0)continue;strip(-R+i*cw+cw*.04,-R+dy,cw*.92,R*2,'#4f9d54','#357a40');
      for(let j=0;j<n;j++)if((i+j)%2===0&&e>.55)strip(-R+i*cw,-R+j*cw+cw*.04,cw,cw*.92,'#d5e88f','#a9c75c')}}
  function tails(k){c.strokeStyle='#a8cf6c';c.lineWidth=Math.max(2,R*.045);c.lineCap='round';for(const s of[-1,0,1]){c.beginPath();c.moveTo(0,R*1.38);c.quadraticCurveTo(s*R*.1,R*(1.38+.35*k),s*R*.3*k,R*(1.38+.75*k));c.stroke()}}
  function ket(x,y,s,t,rot,done){c.strokeStyle='#e8c877';c.lineWidth=1.2;c.beginPath();c.moveTo(x,done?0:y-R*s*1.4-h*.0);c.lineTo(x,y-R*s*1.35);if(done)c.stroke();c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);if(done)tails(seg(t,1.05,1.4));c.rotate(Math.PI/4);weave(t);c.restore()}
  const side=[[.09,.2,.36],[.91,.13,.3],[.8,.07,.24]];
  return t=>{
    for(let i=0;i<80;i++){c.globalAlpha=.2+.45*Math.abs(Math.sin(t*.9+i));c.fillStyle='#fff6d6';c.fillRect(rnd(i)*w,rnd(i+99)*h*.55,1.4,1.4)}c.globalAlpha=1;
    const mu=out(seg(t,1.2,2.5)),ms=m/300,mx=w*(w<600?.74:.72),my=h*.16+h*.3*(1-mu);
    if(mu>0){c.globalCompositeOperation='lighter';c.globalAlpha=mu*.5;const g=100*ms*1.6;c.drawImage(glow('#ffdf9a'),mx-g/2,my-g/2,g,g);c.globalCompositeOperation='source-over';c.globalAlpha=mu;c.save();c.translate(mx,my);c.scale(ms*.62,ms*.62);c.translate(-622,-57);c.fillStyle='#ffe7a6';c.fill(moon);c.fillStyle='#fff3c9';c.fill(star);c.restore();c.globalAlpha=1}
    S.draw(x=>.0+seg(t,1.35+(x-520)/380*1.05,1.75+(x-520)/380*1.05));
    lamps.forEach((x,i)=>{const at=1.35+(x-520)/380*1.05,q=seg(t,at,at+.3);if(q<=0)return;c.globalCompositeOperation='lighter';const f=1+.12*Math.sin(t*9+i*2),g=(26+34*(1-out(q)))*S.s*f;c.globalAlpha=.75;c.drawImage(glow('#ffb84a'),S.X(x)-g,S.Y(208)-g,g*2,g*2);c.globalCompositeOperation='source-over';c.globalAlpha=1});
    const mv=io(seg(t,1.2,1.85)),done=t>1.1;ket(w/2+(w*(w<600?.24:.2)-w/2)*mv,v.cy+(h*.11-v.cy)*mv,1-.68*mv,t,Math.sin(t*2)*.06*mv,done);
    side.forEach(([x,y,s],i)=>{const d=back(seg(t,1.6+i*.15,2.3+i*.15));if(d>0)ket(w*x,h*y*d-R*(1-d),s,9,Math.sin(t*1.7+i)*.08,true)});
    if(t>1.5){c.globalCompositeOperation='lighter';for(let i=0;i<24;i++){const a=seg(t,1.5+rnd(i)*.9,2.4+rnd(i)*.9)*(.35+.65*Math.abs(Math.sin(t*1.6+i*1.9)));c.globalAlpha=a*.8;const x=w*rnd(i+4)+Math.sin(t*.7+i)*26,y=h*(.55+.4*rnd(i+8))+Math.cos(t*.9+i)*16;c.drawImage(glow('#d8ff9f'),x-8,y-8,16,16)}c.globalCompositeOperation='source-over';c.globalAlpha=1}
  };
};
/* ---- national day ---- */
function flagSheet(){
  const s=sheet(840,420),c=s.getContext('2d'),q=30;for(let i=0;i<14;i++){c.fillStyle=i%2?'#ffffff':'#d8202f';c.fillRect(0,i*q,840,q+.5)}
  c.fillStyle='#16247c';c.fillRect(0,0,420,8*q);c.fillStyle='#ffcc00';const cx=168,cy=4*q,r=3.1*q;c.beginPath();c.arc(cx,cy,r,0,TAU);c.arc(cx+r*.27,cy,r*.86,0,TAU,true);c.fill('evenodd');c.fillStyle='#16247c';c.beginPath();c.arc(cx+r*.27,cy,r*.86,0,TAU);c.fill();
  c.fillStyle='#ffcc00';c.beginPath();for(let i=0;i<28;i++){const a=i*Math.PI/14,k=2.5*q*(i%2?.55:1);c.lineTo(260+Math.sin(a)*k,cy-Math.cos(a)*k)}c.fill();return s}
SETS.merdeka=v=>{
  const {w,h,c}=v,S=stageScene(v,'merdeka'),F=flagSheet(),m=Math.min(w,h),big=Math.min(w*.74,h*.62),cols=['#ff5a5f','#ffffff','#6f92ff','#ffd36b'];
  function wave(x,y,fw,t,open,alpha){const n=70,fh=fw/2,cw=fw/n;c.save();c.globalAlpha=alpha;for(let i=0;i<n;i++){const u=i/n;if(u>open)break;const p=u*7-t*4.2,dy=Math.sin(p)*fw*.030*Math.sqrt(u)+Math.sin(p*1.9)*fw*.008*u,curl=clamp((open-u)*9),H=fh*(.86+.14*curl);const a=Math.round((x+i*cw)*2)/2,b=Math.round((x+(i+1)*cw)*2)/2;c.drawImage(F,i*840/n,0,840/n,420,a,y+dy+(fh-H)/2,b-a,H);const lit=Math.cos(p+.5)*Math.min(1,u*4);c.fillStyle=lit>0?'rgba(255,255,255,'+(lit*.16).toFixed(3)+')':'rgba(4,6,30,'+(-lit*.34).toFixed(3)+')';c.fillRect(a,y+dy+(fh-H)/2,b-a,H)}c.restore()}
  function burst(x,y,r,p,k){if(p<=0||p>=1)return;c.save();c.translate(x,y);c.globalCompositeOperation='lighter';c.lineWidth=2;c.lineCap='round';c.globalAlpha=(1-p)*.4;c.drawImage(glow(cols[k%4]),-r,-r,r*2,r*2);for(let i=0;i<48;i++){const a=i*2.4,d=r*out(p)*(.55+.45*rnd(i+k)),X=Math.cos(a)*d,Y=Math.sin(a)*d+p*p*r*.4;c.globalAlpha=Math.min(1,(1-p)*1.5);c.strokeStyle=cols[(k+i%2)%4];c.beginPath();c.moveTo(X*.66,Y*.66);c.lineTo(X,Y);c.stroke()}c.restore();c.globalAlpha=1}
  return t=>{
    for(let i=0;i<80;i++){c.globalAlpha=.2+.45*Math.abs(Math.sin(t+i));c.fillStyle='#fff';c.fillRect(rnd(i)*w,rnd(i+99)*h*.55,1.4,1.4)}c.globalAlpha=1;
    /* lights spread through the city from the twin towers */
    const reach=out(seg(t,.05,1.3))*700;S.draw(x=>clamp((reach-Math.abs(x-631))/60));
    if(t<1.2){c.globalCompositeOperation='lighter';c.globalAlpha=(1-seg(t,.5,1.2))*.9;const g=150*S.s*(.3+seg(t,0,.5));c.drawImage(glow('#cfe0ff'),S.X(631)-g*.5,S.Y(150)-g*1.6,g,g*3.2);c.globalCompositeOperation='source-over';c.globalAlpha=1}
    for(let i=0;i<4;i++){const s=2.5+i*.42;if(t>s)burst(w*[.14,.88,.3,.72][i],h*[.17,.2,.07,.06][i],m*.2,((t-s)/2)%1,i)}
    /* the flag unfurls in the middle, then flies to its pole */
    const open=io(seg(t,.55,1.55)),go=io(seg(t,1.95,2.7)),fw=big+(156*S.s-big)*go,x0=w/2-big/2,y0=v.cy-big/4,x=x0+(S.X(697.4)-x0)*go,y=y0+(S.Y(34)-y0)*go;
    if(open>0){c.globalCompositeOperation='lighter';c.globalAlpha=.30*open*(1-go);const g=big*1.5;c.drawImage(glow('#7f9bff'),w/2-g/2,v.cy-g*.35,g,g*.7);c.globalCompositeOperation='source-over';c.globalAlpha=1;
      if(go<.6){c.globalAlpha=(1-go/.6)*open;c.fillStyle='#dfe7f8';c.fillRect(x-4,y-14,4,fw*.5+big*.18);c.beginPath();c.arc(x-2,y-16,5,0,TAU);c.fillStyle='#ffd36b';c.fill();c.globalAlpha=1}
      wave(x,y,fw,t,open,1)}
    /* red, white and blue petals of light */
    if(t>1){c.globalCompositeOperation='lighter';for(let i=0;i<46;i++){const f=((t-1)*(.12+.1*rnd(i))+rnd(i+30))%1,a=seg(t,1+rnd(i)*.7,1.8+rnd(i)*.7);c.globalAlpha=a*Math.sin(f*Math.PI)*.75;c.fillStyle=cols[i%4];c.save();c.translate(w*rnd(i+7)+Math.sin(t+i)*20,h*(f*1.05-.05));c.rotate(t*2+i);c.fillRect(-2,-5,4,10);c.restore()}c.globalCompositeOperation='source-over';c.globalAlpha=1}
  };
};
/* ---- mid-autumn ---- */
SETS.midautumn=v=>{
  const {w,h,c}=v,S=stageScene(v,'midautumn'),m=Math.min(w,h),R0=m*.27,small=w<600,hare=new Path2D('M-20 12C-24 2 -14 -9 0 -8C5 -8 8 -10 10 -14C5 -22 -4 -34 -1 -39C4 -41 11 -28 14 -20C15 -30 17 -40 21 -40C26 -38 21 -24 19 -18C27 -16 32 -9 29 -4C26 0 20 0 17 2C18 7 17 12 14 14H20Q23 17 20 18H-14C-19 18 -20 15 -20 12Z');
  const disc=sheet(400,400),d=disc.getContext('2d'),g=d.createRadialGradient(200,200,10,200,200,198);g.addColorStop(0,'#fffbe6');g.addColorStop(.7,'#ffeeb8');g.addColorStop(1,'#ffd98a');d.fillStyle=g;d.beginPath();d.arc(200,200,198,0,TAU);d.fill();d.globalCompositeOperation='source-atop';d.fillStyle='#eec87866';for(const [x,y,a,b] of [[-.38,-.3,.26,.2],[.1,-.5,.16,.1],[.42,.05,.24,.3],[-.2,.38,.3,.18],[-.6,.12,.12,.16]]){d.beginPath();d.ellipse(200+x*198,200+y*198,a*198,b*198,0,0,TAU);d.fill()}
  const mist=sheet(500,120),q=mist.getContext('2d');for(let i=0;i<22;i++){const k=q.createRadialGradient(0,0,0,0,0,1);k.addColorStop(0,'#dfe4ff3d');k.addColorStop(.5,'#dfe4ff1c');k.addColorStop(1,'#dfe4ff00');q.save();q.translate(60+i*18.5,64+Math.sin(i*1.7)*9);q.scale(60,20+16*rnd(i));q.fillStyle=k;q.fillRect(-1,-1,2,2);q.restore()}
  function lamp(x,y,r,col,on,sw){c.save();c.translate(x,y);c.rotate(sw);c.strokeStyle='#f0cf8a';c.lineWidth=1.2;c.beginPath();c.moveTo(0,-h);c.lineTo(0,-r);c.stroke();if(on>0){c.globalCompositeOperation='lighter';c.globalAlpha=on*.7;c.drawImage(glow(col),-r*2.6,-r*2.6,r*5.2,r*5.2);c.globalCompositeOperation='source-over';c.globalAlpha=1}
    c.fillStyle='#4a2a3c';c.beginPath();c.ellipse(0,0,r,r*.86,0,0,TAU);c.fill();c.globalAlpha=on;c.fillStyle=col;c.fill();c.fillStyle='#fff0c4';c.globalAlpha=on*.5;c.beginPath();c.ellipse(0,0,r*.5,r*.64,0,0,TAU);c.fill();c.globalAlpha=1;c.strokeStyle='#fff0c4aa';c.lineWidth=Math.max(.8,r*.045);for(const k of[.35,.72]){c.beginPath();c.ellipse(0,0,r*k,r*.86,0,0,TAU);c.stroke()}c.fillStyle='#ffd67c';c.fillRect(-r*.34,-r,r*.68,r*.18);c.fillRect(-r*.34,r*.8,r*.68,r*.18);c.strokeStyle=col;c.lineWidth=Math.max(1,r*.09);for(const s of[-1,0,1]){c.beginPath();c.moveTo(s*2,r);c.quadraticCurveTo(s*r*.12,r*1.5,s*r*.24,r*1.9);c.stroke()}c.restore()}
  const lamps=[[.08,.20,.050,'#ff6a4a'],[.20,.10,.034,'#ffc04d'],[.34,.055,.026,'#6fd0bb'],[small?.93:.90,small?.33:.36,.040,'#ffb04a']];
  return t=>{
    for(let i=0;i<90;i++){c.globalAlpha=.2+.45*Math.abs(Math.sin(t*.9+i));c.fillStyle='#eef2ff';c.fillRect(rnd(i)*w,rnd(i+99)*h*.6,1.4,1.4)}c.globalAlpha=1;
    const up=out(seg(t,.02,1.15)),go=io(seg(t,1.95,2.75)),R=R0+(m*(small?.105:.115)-R0)*go,x=w/2+(w*(small?.78:.76)-w/2)*go,y0=h*.86+(v.cy-h*.86)*up,y=y0+(h*(small?.13:.17)-y0)*go;
    c.globalCompositeOperation='lighter';c.globalAlpha=.55*up;const g=R*6;c.drawImage(glow('#ffdf9a'),x-g/2,y-g/2,g,g);c.globalCompositeOperation='source-over';c.globalAlpha=1;c.drawImage(disc,x-R,y-R,R*2,R*2);
    /* the rabbit leaps across the moon */
    const j=seg(t,.95,2.05);if(j>0&&j<1){const e=j,X=x+(e*2-1)*R0*1.75,Y=y-Math.sin(e*Math.PI)*R0*.62+R0*.42,s=R0/58;c.save();c.translate(X,Y);c.rotate((e-.5)*1.15);c.scale(s,s);const over=clamp(1.15-Math.hypot(X-x,Y-y)/R0);c.shadowColor='#ffe9b0';c.shadowBlur=14;c.globalAlpha=Math.min(1,j*8,(1-j)*8);c.fillStyle='#fff3d2';c.fill(hare);c.shadowBlur=0;c.globalAlpha*=clamp(over*3);c.fillStyle='#8a4f2c';c.fill(hare);c.restore();c.globalAlpha=1;
      c.globalCompositeOperation='lighter';for(let i=0;i<26;i++){const k=j-i*.013;if(k<=0)continue;const px=x+(k*2-1)*R0*1.75,py=y-Math.sin(k*Math.PI)*R0*.62+R0*.5+(rnd(i)-.5)*R0*.3;c.globalAlpha=(1-i/26)*.7;c.drawImage(glow('#ffd98a'),px-7,py-7,14,14)}c.globalCompositeOperation='source-over';c.globalAlpha=1}
    c.globalAlpha=.9*(1-go*.6);const drift=t*w*.018;c.drawImage(mist,x-R*2.5-drift+seg(t,0,1)*-R*.3,y+R*.30,R*3.1,R*.78);c.drawImage(mist,x-R*.3+drift+seg(t,0,1)*R*.3,y+R*.02,R*2.7,R*.66);c.globalAlpha=1;
    S.draw(k=>seg(t,.7+Math.abs(k-624)/560*.95,1.15+Math.abs(k-624)/560*.95));
    lamps.forEach(([a,b,r,col],i)=>{const k=back(seg(t,1.5+i*.15,2.25+i*.15));if(k>0)lamp(w*a,h*b*k-m*.3*(1-k),m*r,col,out(seg(t,2.05+i*.16,2.4+i*.16)),Math.sin(t*1.6+i)*.06)});
    /* sky lanterns climb, osmanthus falls */
    if(t>1.6){c.globalCompositeOperation='lighter';for(let i=0;i<9;i++){const f=((t-1.6)*(.09+.05*rnd(i))+rnd(i+3)*.5)%1,a=seg(t,1.6+rnd(i)*.8,2.6+rnd(i)*.8)*Math.sin(Math.min(1,f*1.1)*Math.PI),z=m*(.030+.022*rnd(i+5))*(1-.4*f),X=w*(.06+.88*rnd(i+12))+Math.sin(t*.6+i)*12,Y=h*(.86-.8*f);c.globalAlpha=a*.6;c.drawImage(glow('#ff9a3c'),X-z*1.8,Y-z*1.8,z*3.6,z*3.6);c.globalAlpha=a*.9;c.fillStyle='#ffc56b';c.beginPath();c.moveTo(X-z*.42,Y-z*.6);c.quadraticCurveTo(X,Y-z*.95,X+z*.42,Y-z*.6);c.lineTo(X+z*.3,Y+z*.5);c.lineTo(X-z*.3,Y+z*.5);c.fill()}c.globalCompositeOperation='source-over';
      for(let i=0;i<34;i++){const f=((t-1.6)*(.13+.08*rnd(i))+rnd(i+40))%1;c.globalAlpha=seg(t,1.6+rnd(i)*.6,2.4+rnd(i)*.6)*Math.sin(f*Math.PI)*.9;c.fillStyle=i%3?'#ffc95c':'#ffe9b8';c.beginPath();c.ellipse(w*rnd(i+60)-f*50+Math.sin(t*1.3+i)*16,h*f,3.4,2.2,t+i,0,TAU);c.fill()}c.globalAlpha=1}
  };
};

/* ---- hari raya haji ---- */
SETS.haji=v=>{
  const {w,h,c}=v,S=stageScene(v,'haji'),m=Math.min(w,h),small=w<600,cy=v.cy,R=Math.min(m*.36,cy*.80);
  /* the lines of an eight-pointed rosette: two squares, an outer star and its links */
  const at=(r,a)=>[Math.cos(a)*r,Math.sin(a)*r],L=[];for(let i=0;i<8;i++){const a=i*Math.PI/4+Math.PI/8;L.push([at(1,a),at(1,a+Math.PI/2)],[at(1,a),at(.62,a+Math.PI/8)],[at(1,a),at(.62,a-Math.PI/8)],[at(.62,a+Math.PI/8),at(.30,a)],[at(.62,a-Math.PI/8),at(.30,a)])}
  const N=small?150:240,P=Array.from({length:N},(_,i)=>{const l=L[i%L.length],k=rnd(i+3);return{x:l[0][0]+(l[1][0]-l[0][0])*k,y:l[0][1]+(l[1][1]-l[0][1])*k,r:Math.max(w,h)*(.10+.75*Math.sqrt(rnd(i+90))),a:rnd(i+400)*TAU,z:.9+1.7*rnd(i+700)}}),sx=S.X(636),sy=S.Y(100);
  const road=s=>[S.X(450+186*s+36*Math.sin(s*6)*(1-s)),S.Y(266-Math.pow(s,.62)*69)];
  return t=>{
    const dawn=io(seg(t,1.4,3.2));c.globalCompositeOperation='lighter';c.globalAlpha=.5*dawn;c.drawImage(glow('#e8965a'),S.X(636)-S.sw*.6,S.Y(196)-S.sh*.75,S.sw*1.2,S.sh*1.5);c.globalCompositeOperation='source-over';c.globalAlpha=1;
    /* the rosette is drawn, then every point leaves it to become a star that keeps turning */
    const go=io(seg(t,1.35,2.45)),gone=1-seg(t,1.35,1.95),spin=t*.16;
    if(gone>0){c.save();c.translate(w/2,cy);c.rotate(spin);c.scale(1+go*.35,1+go*.35);c.globalCompositeOperation='lighter';c.lineCap='round';for(const pass of [[5,'#ffb45e',.20],[1.5,'#ffe9b8',.95]]){c.lineWidth=pass[0];c.strokeStyle=pass[1];c.globalAlpha=pass[2]*gone;c.beginPath();L.forEach(([a,b],i)=>{const k=io(seg(t,.05+(i/L.length)*.45,.50+(i/L.length)*.45));if(k<=0)return;c.moveTo(a[0]*R,a[1]*R);c.lineTo((a[0]+(b[0]-a[0])*k)*R,(a[1]+(b[1]-a[1])*k)*R)});c.stroke()}c.restore();c.globalCompositeOperation='source-over';c.globalAlpha=1}
    c.globalCompositeOperation='lighter';for(let i=0;i<N;i++){const q=P[i],on=seg(t,.35+rnd(i)*.6,.9+rnd(i)*.6);if(on<=0)continue;const cs=Math.cos(spin),sn=Math.sin(spin),x0=w/2+(q.x*cs-q.y*sn)*R,y0=cy+(q.x*sn+q.y*cs)*R;for(let j=0;j<(go>.6?4:1);j++){const a=q.a+t*.10-j*.022,x1=sx+Math.cos(a)*q.r,y1=sy+Math.sin(a)*q.r,x=x0+(x1-x0)*go,y=y0+(y1-y0)*go;c.globalAlpha=on*(1-j*.24)*(.55+.4*Math.sin(t*3+i))*(1-seg(y,S.Y(168),S.Y(196)));if(c.globalAlpha<=.01)continue;c.fillStyle=i%4?'#ffeec4':'#a9dcf0';const z=q.z*(1-j*.16);c.fillRect(x-z/2,y-z/2,z,z)}}c.globalCompositeOperation='source-over';c.globalAlpha=1;
    /* light spreads from the gate */
    const reach=out(seg(t,1.5,3))*700;S.draw(x=>clamp((reach-Math.abs(x-636))/80));
    /* lanterns gather and walk the road */
    c.globalCompositeOperation='lighter';for(let i=0;i<64;i++){const s=(rnd(i)+t*.055)%1,on=seg(t,1.9+rnd(i+9)*1.1,2.5+rnd(i+9)*1.1);if(on<=0)continue;const [x,y]=road(s),k=1-s,X=x+(rnd(i+20)-.5)*46*S.s*k,z=(2.4+7*k)*Math.min(1.4,S.s);c.globalAlpha=on*Math.sin(Math.min(1,s*12,(1-s)*12)*Math.PI/2)*(.7+.3*Math.sin(t*5+i));c.drawImage(glow('#ffc76a'),X-z,y-z,z*2,z*2);c.fillStyle='#fff3cf';c.fillRect(X-.9,y-.9,1.8,1.8)}c.globalCompositeOperation='source-over';c.globalAlpha=1;
  };
};
/* ---- wesak ---- */
SETS.wesak=v=>{
  const {w,h,c}=v,S=stageScene(v,'wesak'),m=Math.min(w,h),small=w<600,R0=m*(small?.36:.31),cy=v.cy;
  const leaf=(L,W,cols)=>{const s=sheet(W*2+8,L+8),q=s.getContext('2d'),g=q.createLinearGradient(0,0,0,L);cols.forEach((x,i)=>g.addColorStop(i/(cols.length-1),x));q.translate(W+4,L+4);q.beginPath();q.moveTo(0,0);q.bezierCurveTo(-W*1.15,-L*.28,-W*.95,-L*.74,0,-L);q.bezierCurveTo(W*.95,-L*.74,W*1.15,-L*.28,0,0);q.translate(0,-L);q.fillStyle=g;q.fill();q.strokeStyle='#ffffff66';q.lineWidth=1.4;q.stroke();return[s,L,W]};
  const rows=[[[-1.32,-.90,-.45,0,.45,.90,1.32],leaf(230,58,['#fff0f6','#f7a8c8','#b5487f'])],[[-1.08,-.63,-.21,.21,.63,1.08],leaf(196,58,['#ffffff','#ffc4da','#d0648f'])],[[-.72,-.25,.25,.72],leaf(150,52,['#ffffff','#ffdbe7','#e88fb2'])]];
  function lotus(x,y,s,open,alpha){c.save();c.translate(x,y);c.scale(s,s);c.globalCompositeOperation='lighter';c.globalAlpha=alpha*.55*open;c.drawImage(glow('#ff9fc4'),-330,-360,660,560);c.globalCompositeOperation='source-over';rows.forEach(([angles,[img,L,W]],n)=>{const o=back(clamp(open*1.25-n*.12));for(const a of [...angles].sort((p,q)=>Math.abs(q)-Math.abs(p))){c.save();c.rotate(a*Math.max(.05,o));c.globalAlpha=alpha;c.scale(.5+.5*Math.min(1,o),.72+.28*Math.min(1,o));c.drawImage(img,-W-4,-L-4);c.restore()}});c.globalAlpha=alpha*open;c.fillStyle='#ffd66b';c.beginPath();c.ellipse(0,-10,40,16,0,0,TAU);c.fill();c.restore()}
  return t=>{
    c.fillStyle='#fff';for(let i=0;i<80;i++){c.globalAlpha=.2+.4*Math.abs(Math.sin(t*.9+i));c.fillRect(rnd(i)*w,rnd(i+99)*h*.5,1.4,1.4)}c.globalAlpha=1;
    const go=io(seg(t,1.95,2.8)),open=io(seg(t,.55,1.65)),s0=R0/230,x=w/2+(S.X(580)-w/2)*go,y=cy+R0*.55+(S.Y(250)-cy-R0*.55)*go,s=s0+(.17*S.s-s0)*go;
    /* one drop, then rings over still water */
    const fall=seg(t,0,.42);if(fall<1){const Y=h*.06+(cy+R0*.55-h*.06)*fall*fall;c.globalCompositeOperation='lighter';c.drawImage(glow('#ffe6f0'),w/2-14,Y-22,28,44);c.globalCompositeOperation='source-over'}
    c.lineWidth=1.6;for(let i=0;i<5;i++){const q=(t-.42-i*.34)/1.9;if(q<=0||q>=1)continue;c.globalAlpha=(1-q)*(1-q)*.7*(1-go);c.strokeStyle=i%2?'#ffc4da':'#ffe9c0';c.beginPath();c.ellipse(w/2,cy+R0*.55,m*.62*out(q),m*.15*out(q),0,0,TAU);c.stroke()}c.globalAlpha=1;
    S.draw(k=>seg(t,1.7+Math.abs(k-628)/560*.9,2.2+Math.abs(k-628)/560*.9));
    if(t>.35&&go<1)lotus(x,y,s*(.35+.65*out(seg(t,.35,1.1))),open,seg(t,.35,.7)*(1-seg(go,.85,1)));
    /* gold dust rises, petals drift */
    c.globalCompositeOperation='lighter';if(t>.9)for(let i=0;i<46;i++){const f=((t-.9)*(.22+.2*rnd(i))+rnd(i+30))%1,a=seg(t,.9+rnd(i)*.6,1.6+rnd(i)*.6);c.globalAlpha=a*(1-f)*Math.min(1,f*8)*.9;const X=x+(rnd(i+7)-.5)*R0*1.8*(1-go*.7)+Math.sin(t*1.4+i)*8,Y=y-R0*.3*(1-go)-f*h*.34,z=2+4*rnd(i+3);c.drawImage(glow('#ffd98a'),X-z,Y-z,z*2,z*2)}c.globalCompositeOperation='source-over';
    if(t>1.5)for(let i=0;i<30;i++){const f=((t-1.5)*(.11+.08*rnd(i+2))+rnd(i+50))%1;c.globalAlpha=seg(t,1.5+rnd(i)*.7,2.3+rnd(i)*.7)*Math.sin(f*Math.PI)*.95;c.fillStyle=i%3?'#ffb3cf':'#ffe1ec';c.save();c.translate(w*(rnd(i+60)*1.1)-f*60+Math.sin(t*1.2+i)*18,h*(f*1.05-.04));c.rotate(t*.9+i);c.scale(1,.55+.45*Math.sin(t*2+i));c.beginPath();c.moveTo(-6,0);c.quadraticCurveTo(0,-5,7,0);c.quadraticCurveTo(0,5,-6,0);c.fill();c.restore()}c.globalAlpha=1;
  };
};

function play(stage,{theme,extra,after=()=>-1,skipTo=0}={}){
  if(!SETS[theme]||!stage)return null;
  if(!document.getElementById('op31-css')){const s=document.createElement('style');s.id='op31-css';s.textContent=css;document.head.append(s)}
  const T=TIMES[theme],art=document.createElement('canvas'),c=art.getContext('2d');art.className='op31-art';art.setAttribute('aria-hidden','true');stage.prepend(art);stage.classList.add('op31');
  stage.style.setProperty('--op-logo',Math.max(0,T.logo-skipTo)+'s');stage.style.setProperty('--op-text',Math.max(0,T.text-skipTo)+'s');
  let v,draw,frame=0,start=0,dead=false;
  function fit(){const w=stage.clientWidth||innerWidth,h=stage.clientHeight||innerHeight,dpr=Math.min(devicePixelRatio||1,w<600?2:1.5);art.width=w*dpr;art.height=h*dpr;c.setTransform(dpr,0,0,dpr,0,0);const pad=theme==='original'?h*.3:Math.min(h*.4,Math.max(w,Math.min(1150,h*1.15))*.26);stage.style.paddingBottom=pad+'px';v={w,h,c,dpr,theme,cy:(h-pad)/2};const g=c.createLinearGradient(0,0,0,h);SKY[theme].forEach((x,i)=>g.addColorStop(i/2,x));v.sky=g;draw=SETS[theme](v)}
  fit();
  function paint(now){if(dead||!art.isConnected)return;frame=requestAnimationFrame(paint);if(!start)start=now;if(v.w!==stage.clientWidth||v.h!==stage.clientHeight)fit();one((now-start)/1000+skipTo)}
  function one(t){c.globalAlpha=1;c.globalCompositeOperation='source-over';c.fillStyle=v.sky;c.fillRect(0,0,v.w,v.h);draw(t,{extra,after:after()})}
  one(skipTo);frame=requestAnimationFrame(paint);
  return {end:(T.end-skipTo)*1000,stop(){dead=true;cancelAnimationFrame(frame);art.remove()},still(t){dead=true;cancelAnimationFrame(frame);one(t)}};
}
window.SpowerOpening={play,TIMES,kit:{SETS,TIMES,SKY,stageScene,glow,sheet,seg,clamp,out,io,rnd,TAU}};
})();
