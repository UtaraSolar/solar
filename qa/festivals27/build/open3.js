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
