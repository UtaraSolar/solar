const windows=[["christmas","2026-12-15","2026-12-26"],["countdown","2026-12-26","2027-01-04"],["cny","2027-01-30","2027-02-21"],["raya","2027-03-08","2027-03-13"],["haji","2027-05-12","2027-05-19"],["wesak","2027-05-19","2027-05-21"],["merdeka","2027-08-24","2027-09-01"],["midautumn","2027-09-08","2027-09-16"]];
function seasonal(date=new Date()){
 const day=new Date(date.getTime()+28800000).toISOString().slice(0,10);
 return windows.find(([,from,to])=>day>=from&&day<to)?.[0]||'original';
}
function lunarIndex(d=new Date()){
 const ms=d.getTime()-Date.parse('2027-02-05T00:00:00+08:00');
 const day=Math.floor(ms/86400000);
 if(day===8&&ms%86400000>=18*3600000)return 17;
 return Math.max(0,Math.min(16,day+1));
}
function createScene({theme,signal,overlay,showing=false,remaining=()=>0,say=(cn,en)=>en,lunarDay=lunarIndex()}){
 const cny=theme==='cny',raya=theme==='raya',newYear=Date.parse('2027-01-01T00:00:00+08:00');
 const palette=cny?['#ffb52d','#ffebad','#ff7463']:raya?['#95f0cc','#ffde80','#fffbcc']:['#ffcf71','#ba94ff','#8ce6ff','#ff8aa9'];
 const motion=matchMedia('(prefers-reduced-motion: reduce)');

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

  function customs(c,w,h,size,t){
  if(lunarDay===1){
   for(let i=0;i<26;i++){
    const x=i*w/25,y=h-size*(.04+.07*(1+Math.sin(i*12.7)));
    c.fillStyle='#400d1b';c.fillRect(x,y,w/23,h-y);
    for(let j=0;j<5;j++)if(t>i*.07+j*.12){
     c.fillStyle=j%2?'#ffd56f':'#ff974c';c.fillRect(x+3,y+5+j*12,Math.max(3,w/52),5)
    }
   }
  }
  if(lunarDay===2){
   c.save();const z=size/630;
   c.translate(w/2+Math.sin(t*5)*16,h*.822-Math.abs(Math.sin(t*4))*16*z);c.scale(z,z);c.rotate(Math.sin(t*5)*.1);
   c.fillStyle='#ab0c13';c.strokeStyle='#ffda7c';c.lineWidth=3;c.fillRect(-106,30,212,43);c.strokeRect(-106,30,212,43);
   c.fillStyle='#ffd566';c.font='bold 21px serif';c.textAlign='center';c.fillText(say('SPOWER  贺岁','SPOWER'),0,59);
   disc(c,0,-11,56,'#e43118');
   for(let i=0;i<15;i++)disc(c,Math.cos(i*.44)*63,Math.sin(i*.44)*42-9,11,'#fff1bc');
   for(const side of [-1,1]){
    const x=side*34;
    disc(c,side*60,-28,22,'#fff2c4');disc(c,side*60,-28,15,'#ee3923');
    disc(c,x,-13,30,'#ffce46');disc(c,x,-13,25,'#b91c24');disc(c,x,-13,20,'#fffaf0');
    c.save();c.translate(x,-13);c.scale(1,.12+.88*Math.min(1,Math.abs(Math.sin(t*3))*6));disc(c,Math.sin(t*5)*5,0,14,'#151528');disc(c,4,-6,5,'white');c.restore();
    c.strokeStyle='#fffee1';c.lineWidth=10;c.beginPath();c.arc(x,-9,32,3.53,5.87);c.stroke()
   }
   disc(c,0,-49,18,'#ffd363');disc(c,0,-49,12,'#09957c');star(c,0,-49,10,'white');
   c.fillStyle='#360b12';c.beginPath();c.ellipse(0,23,40,9+5*Math.sin(11*t),0,0,Math.PI*2);c.fill();
   c.fillStyle='#fff9d5';c.fillRect(-22,15,44,7);disc(c,0,7,14,'#f34b28');disc(c,0,5,7,'#ffc751');
   c.restore()
  }
  if(lunarDay===8){
   c.save();c.translate(w*.5,h*.89);
   for(let j=0;j<2;j++){c.beginPath();c.ellipse(0,0,size*(.26-.02*j),size*(.064-.009*j),0,0,Math.PI*2);c.fillStyle=j?'#fff2cb':'#dfad54';c.fill()}
   for(let i=0;i<90;i++){
    const q=(t*.65+i*.121)%1;
    c.save();c.translate(Math.sin(i*12)*size*.19,-4*q*(1-q)*size*(.06+.15*(i%8)/8));c.rotate(i+t*5);
    c.fillStyle=['#ed4634','#ff9f16','#85b94a','#f9d789'][i%4];c.fillRect(-2,-8,4,17);c.restore()
   }
   c.restore()
  }
  if(lunarDay===16)for(let i=0;i<12;i++){
   const p=(i*.27+t*.15)%1,x=w*((i%2?.85:.09)+.06*Math.sin(i+t)),y=h*(1-p);
   c.save();c.globalAlpha=Math.sin(Math.PI*p);c.shadowColor='#ffb44e';c.shadowBlur=14;
   c.fillStyle='#ff8737';c.fillRect(x-8,y,16,21);disc(c,x,y+16,5,'#fff5ab');c.restore()
  }
 }
 function scene(parent,intro){
   const canvas=document.createElement('canvas');canvas.className='fest-canvas';canvas.setAttribute('aria-hidden','true');parent.prepend(canvas);
   const c=canvas.getContext('2d');let w,h,size,last=-100,hit=-9;
   const start=performance.now();
   function fit(){
     w=innerWidth;h=innerHeight;size=Math.min(w,h);const d=Math.min(devicePixelRatio,2);
     canvas.width=w*d;canvas.height=h*d;c.setTransform(d,0,0,d,0,0);
   }
   fit();
   const logo=intro&&parent.querySelector('img');
   const tap=()=>{hit=(performance.now()-start)/1000};
   if(logo)logo.addEventListener('pointerdown',tap);
   let frame=0;
   function dispose(){cancelAnimationFrame(frame);canvas.remove();if(logo)logo.removeEventListener('pointerdown',tap)}
   signal?.addEventListener('abort',dispose,{once:true});
   function paint(now){
     if(!canvas.isConnected)return dispose();
     frame=requestAnimationFrame(paint);
     if(now-last<(intro?28:60)||(!intro&&(overlay?.isConnected&&showing||document.documentElement.classList.contains('off'))))return;
     const changed=w!==innerWidth||h!==innerHeight;
     if(changed)fit();
     if(motion.matches&&last>=0&&!changed)return;
     last=now;
     const t=(now-start)/1000;
     c.clearRect(0,0,w,h);
     for(let i=1;i<155;i++){
       c.globalAlpha=.46+.34*Math.sin(t*1.4+i);
       star(c,w*(i*.61803%1),((i*.4157%1)*h+t*(i%5+2))%h,i%12?1.3:3,palette[i%3])
     }
     c.globalAlpha=1;
     if(cny){
       customs(c,w,h,size,t);
       if(lunarDay>=14&&lunarDay<=16||lunarDay===1){
         const x=w/2,y=h*.16,r=size*.095;
         c.save();c.shadowColor='#fdda7a';c.shadowBlur=36;disc(c,x,y,r,'#ffdb85');c.restore();
         for(let i=0;i<9;i++)lantern(c,w*(i+.5)/9,h*(.9+.055*Math.sin(i+t*.7)),size*.026,Math.sin(t+i)*.16);
       }
       if([2,3,7,9].includes(lunarDay)){
         for(let i=0;i<4;i++)burst(c,w*[.2,.86,.77,.14][i],h*[.33,.6,.27,.74][i],size*.18,(t*.6+i*.25)%1,i);
       }
       if(lunarDay===17||lunarDay===10){
         for(const side of [-1,1]){
           c.save();c.translate(w*(side===1?.94:.06),h);c.rotate(.08*side);
           for(let j=0;j<8;j++){
             c.fillStyle='#afb753';c.fillRect(-4,-j*h*.067,8,h*.063);
             c.fillStyle='#e9d68b';c.fillRect(-5,-j*h*.067,10,2);
           }
           for(let j=-2;j<=2;j++){
             c.save();c.translate(0,-h*.46);c.rotate(j*.5);c.fillStyle='#b7c86c';c.beginPath();c.ellipse(0,-size*.078,4,size*.085,0,0,Math.PI*2);c.fill();c.restore()
           }
           c.restore()
         }
       }
       if([2,5,6,8,9].includes(lunarDay)){
         for(let i=0;i<15;i++){
           const x=w*(i*.618%1),y=h*((i*.37+t*.11)%1);
           if(x>w*.18&&x<w*.82&&y>h*.2&&y<h*.8)continue;
           c.save();c.translate(x,y);c.rotate(Math.sin(i+t)*.4);
           if(lunarDay===2){c.fillStyle='#cd1f22';c.fillRect(-10,-15,20,30);c.strokeStyle='#ffcd67';c.strokeRect(-10,-15,20,30);disc(c,0,-3,4,'#ffd266')}
           else if(lunarDay===8){c.fillStyle=palette[i%3];c.fillRect(-2,-10,4,20)}
           else{disc(c,0,0,9,'#ffd269');c.fillStyle='#ab5518';c.fillRect(-3,-3,6,6)}
           c.restore()
         }
       }
       for(const side of [-1,1])for(let i=0;i<2;i++){
        const r=size*(i?.041:.069),x=w*.5+side*w*(i?.29:.405);
        lantern(c,x,h*(i?.105:.205)+Math.sin(t+i)*4,r,Math.sin(t*1.6+side+i)*.08);
       }
       for(let j=0;j<4;j++){
         const x=j%2?w:0,y=h*(.97-.055*j);
         c.strokeStyle='#ffba5577';c.lineWidth=1.2;
         const after=-((intro?remaining():newYear-Date.now())/1000);
       if(after<0&&intro){
         c.strokeStyle='#fddc8b';c.lineWidth=2;c.globalAlpha=.62;
         const radius=size*.39;
         c.beginPath();c.arc(w/2,h/2,radius,-Math.PI/2,-Math.PI/2+Math.PI*2*(1-(-after%1)));c.stroke();
         c.globalAlpha=1;
       }
       for(let i=0;i<(after<0&&intro?0:7);i++){c.beginPath();c.arc(x,y,size*(.12+i*.016),0,Math.PI*2);c.stroke()}
       }
     }else if(raya){
       moon(c,w*.8,h*.19,size*.078);
       for(let i=0;i<4;i++){const x=w*[.08,.15,.89,.95][i],y=h*(.12+.15*(i%2))+4*Math.sin(t+i);c.strokeStyle='#f8d99180';c.beginPath();c.moveTo(x,0);c.lineTo(x,y);c.stroke();star(c,x,y,size*.021,'#ffe7aa')}
     }else{
       const after=-((intro?remaining():newYear-Date.now())/1000);
       if(after<0&&intro){
         c.strokeStyle='#fddc8b';c.lineWidth=2;c.globalAlpha=.62;
         const radius=size*.39;
         c.beginPath();c.arc(w/2,h/2,radius,-Math.PI/2,-Math.PI/2+Math.PI*2*(1-(-after%1)));c.stroke();
         c.globalAlpha=1;
       }
       for(let i=0;i<(after<0&&intro?0:7);i++){
         const q=((t*(intro?.75:.33)+i*.394)%1.6);
         if(q<1)burst(c,w*[.15,.76,.34,.88,.09,.58,.69][i],h*[.2,.23,.8,.6,.69,.1,.85][i],size*.23,q,i)
       }
       if(after>=0&&after<3.5)for(const x of [.22,.78])burst(c,w*x,h*.39,size*.34,(after%1.75)/1.75,0);
     }
     if(t-hit<1)burst(c,w/2,h*.36,size*.32,t-hit,0);
   }
   frame=requestAnimationFrame(paint);return dispose;
 }

 return {scene,burst,lantern,moon,star};
}
function mountScene(container,options){
 if(options.signal?.aborted||!['cny','raya','countdown'].includes(options.theme)||matchMedia('(prefers-reduced-motion: reduce)').matches)return ()=>{};
 return createScene(options).scene(container,true);
}
export {seasonal,lunarIndex,mountScene,createScene};
