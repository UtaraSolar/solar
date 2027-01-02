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
