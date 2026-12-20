// Drawing primitives shared with the Beta 8 festival scenes.
const palette=['#ffcf71','#ba94ff','#8ce6ff','#ff8aa9'];
 function disc(c,x,y,r,color){
   c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
 }
 function star(c,x,y,r,col){
   c.beginPath();c.fillStyle=col;
   for(let i=0;i<8;i++){const a=i*Math.PI/4;c.lineTo(x+Math.cos(a)*r*(i%2?.26:1),y+Math.sin(a)*r*(i%2?.26:1))}
   c.fill()
 }
 function moon(c,x,y,r){
   c.save();c.translate(x,y);c.rotate(-.45);
   c.fillStyle='#ffe5a2';c.beginPath();c.arc(0,0,r,-.93,Math.PI+.93);
   c.bezierCurveTo(-r*.53,r*.62,r*.53,r*.62,r*.6,-r*.8);c.fill();
   star(c,0,-r*.35,r*.36,'#ffeaac');c.restore();
 }
 function lantern(c,x,y,r,angle){
   c.save();c.translate(x,y);c.rotate(angle);c.scale(r,r);
   c.strokeStyle='#f3b658';c.lineWidth=.035;c.beginPath();c.moveTo(0,-15);c.lineTo(0,1.7);c.stroke();
   const g=c.createRadialGradient(-.15,0,.1,0,0,1);
   g.addColorStop(0,'#ffc25e');g.addColorStop(.5,'#f53616');g.addColorStop(1,'#840417');
   c.fillStyle=g;c.beginPath();c.ellipse(0,0,1,.83,0,0,7);c.fill();
   for(const width of [.32,.7,.98]){
    c.beginPath();c.ellipse(0,0,width,.82,0,0,Math.PI*2);c.stroke()
   }
   c.fillStyle='#ffd480';for(const h of [-.89,.74])c.fillRect(-.37,h,.74,.15);
   disc(c,0,1.07,.105,'#ffe88d');c.fillStyle='#eb5525';c.fillRect(-.09,1.21,.18,.57);
   c.restore()
 }
 function burst(c,x,y,r,q,index){
   c.save();c.translate(x,y);c.lineWidth=1.4;c.lineCap='round';
   const fade=c.globalAlpha;
   for(let i=0;i<62;i++){
    const a=i*2.4,d=r*(1-(1-q)**3)*(.58+.42*Math.cos(17*i)**2);
    const dx=Math.cos(a)*d,dy=Math.sin(a)*d+q*q*r*.42;
    c.strokeStyle=palette[(index+i%2)%palette.length];c.globalAlpha=fade*(1-q)**1.25;
    c.beginPath();c.moveTo(dx*.84,dy*.84);c.lineTo(dx,dy);c.stroke();
    if(i%4===0)star(c,dx,dy,2.4,'#fff2b9');
   }
   c.restore()
 }
export function paintFestival(scene,theme,playing){
 const canvas=scene.ownerDocument.createElement('canvas');
 scene.append(canvas);
 const c=canvas.getContext('2d');
 const resize=new ResizeObserver(render);
 resize.observe(scene);
 function render(){
   const w=scene.clientWidth,h=scene.clientHeight;
   if(!w||!h)return;
   if(canvas.width!==w*2||canvas.height!==h*2){
     canvas.width=w*2;
     canvas.height=h*2;
   }
   c.setTransform(2,0,0,2,0,0);
   c.clearRect(0,0,w,h);
   const t=performance.now()/1000;
   const unit=Math.min(h,w*.4);
   for(let i=1;i<=65;i++){
     c.globalAlpha=.48+.32*Math.sin(t+i);
     star(c,w*((i*.618)%1),h*((i*.413)%1),i%5?1.5:3,'#ffe7ab');
   }
   c.globalAlpha=1;
   if(theme==='cny'){
     lantern(c,w*.58,h*.32,unit*.14,.06*Math.sin(t));
     lantern(c,w*.78,h*.44,unit*.22,.045*Math.sin(t+.7));
     lantern(c,w*.93,h*.21,unit*.09,.05*Math.sin(t+1));
   }else if(theme==='raya'){
     c.shadowColor='#ffe596';c.shadowBlur=14;
     moon(c,w*.73,h*.45,unit*.28);
     c.shadowBlur=0;
     for(const x of [.5,.9]){
       const y=h*.35+Math.sin(t+x*7)*3;
       c.strokeStyle='#efce87';c.beginPath();c.moveTo(w*x,0);c.lineTo(w*x,y);c.stroke();
       star(c,w*x,y,unit*.06,'#ffe7a3');
     }
   }else{
     for(let i=0;i<3;i++)burst(c,w*(.49+i*.2),h*(i===1?.28:.51),unit*.45,((t*.45+i*.35)%1),i);
     c.textAlign='center';c.font='bold '+unit*(w<500?.24:.31)+'px Georgia';c.fillStyle='#ffdfa2';
     c.fillText('2027',w*(w<500?.8:.7),h*.76);
   }
 }
 render();
 const timer=setInterval(()=>{if(playing())render()},65);
 return ()=>{resize.disconnect();clearInterval(timer)};
}

