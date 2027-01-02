import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {RectAreaLightUniformsLib} from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
RectAreaLightUniformsLib.init();
const W=1080,H=1920,r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(W,H,false);r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.05;document.body.append(r.domElement);
const s=new T.Scene();s.background=new T.Color('#05070d');s.fog=new T.Fog('#05070d',9,22);
const cam=new T.PerspectiveCamera(38,W/H,.1,60);
s.add(new T.HemisphereLight('#6d86b8','#1a1420',.55));const key=new T.DirectionalLight('#ffcf9a',.55);key.position.set(-4,6,3);s.add(key);const rim=new T.DirectionalLight('#7aa0ff',.7);rim.position.set(4,3,-5);s.add(rim);
const alu=new T.MeshStandardMaterial({color:'#8d939d',metalness:.75,roughness:.42}),dark=new T.MeshStandardMaterial({color:'#0b0c10',roughness:.5});
// desk with a little grain
const dc=document.createElement('canvas');dc.width=dc.height=1024;const d=dc.getContext('2d');d.fillStyle='#4a3324';d.fillRect(0,0,1024,1024);let sd=7;const rnd=()=>(sd=sd*16807%2147483647)/2147483647;for(let i=0;i<900;i++){d.strokeStyle=`rgba(${rnd()>.5?'20,12,8':'120,84,58'},${.05+rnd()*.10})`;d.lineWidth=1+rnd()*3;const y=rnd()*1024;d.beginPath();d.moveTo(0,y);d.bezierCurveTo(340,y+rnd()*14-7,680,y+rnd()*14-7,1024,y);d.stroke()}
const dt=new T.CanvasTexture(dc);dt.colorSpace=T.SRGBColorSpace;dt.wrapS=dt.wrapT=T.RepeatWrapping;dt.repeat.set(2,3);dt.anisotropy=8;
const desk=new T.Mesh(new T.PlaneGeometry(26,16),new T.MeshStandardMaterial({map:dt,roughness:.38,metalness:.05}));desk.rotation.x=-Math.PI/2;desk.position.z=-1;s.add(desk);
// soft shadow under the laptop
const sc=document.createElement('canvas');sc.width=sc.height=256;const g2=sc.getContext('2d');g2.filter='blur(16px)';g2.fillStyle='#000';g2.fillRect(44,44,168,168);const sh=new T.Mesh(new T.PlaneGeometry(4.7,3.3),new T.MeshBasicMaterial({map:new T.CanvasTexture(sc),transparent:true,opacity:.75,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.position.y=.004;s.add(sh);
const lap=new T.Group();s.add(lap);
const base=new T.Mesh(new RoundedBoxGeometry(3.24,.1,2.2,6,.05),alu);base.position.y=.07;lap.add(base);
const well=new T.Mesh(new RoundedBoxGeometry(2.86,.012,1.04,3,.006),dark);well.position.set(0,.118,-.34);lap.add(well);
const km=new T.MeshStandardMaterial({color:'#1b1d24',roughness:.6}),keys=[];const add=(x,z,w,h)=>{const k=new T.Mesh(new RoundedBoxGeometry(w,.026,h,2,.012),km);k.position.set(x,.132,z);lap.add(k)};
for(let q=0;q<5;q++)for(let i=0;i<14;i++)add(-1.3+i*.2,-.755+q*.178,.176,q?.154:.1);
[[-1.3,.176],[-1.1,.176],[-.9,.176],[-.665,.25],[.0,1.02],[.665,.25],[.9,.176],[1.1,.176],[1.3,.176]].forEach(([x,w])=>add(x,.135,w,.154));
const pad=new T.Mesh(new RoundedBoxGeometry(1.15,.008,.66,3,.004),new T.MeshStandardMaterial({color:'#7b818b',metalness:.5,roughness:.35}));pad.position.set(0,.12,.62);lap.add(pad);
const lid=new T.Group();lid.position.set(0,.12,-1.08);lap.add(lid);
const back=new T.Mesh(new RoundedBoxGeometry(3.24,2.16,.055,6,.027),alu);back.position.set(0,1.09,-.01);lid.add(back);
const bez=new T.Mesh(new RoundedBoxGeometry(3.18,2.1,.012,4,.006),new T.MeshStandardMaterial({color:'#030305',roughness:.25}));bez.position.set(0,1.09,.02);lid.add(bez);
const cv=document.createElement('canvas');cv.width=1800;cv.height=1125;const cx=cv.getContext('2d'),tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;
const SW=3.04,SH=1.9,scr=new T.Mesh(new T.PlaneGeometry(SW,SH),new T.MeshBasicMaterial({map:tex,toneMapped:false}));scr.position.set(0,1.1,.0275);lid.add(scr);
const glow=new T.RectAreaLight('#fff',0,SW,SH);glow.position.set(0,1.1,.04);glow.rotation.y=Math.PI;lid.add(glow);
// mug
const mug=new T.Group(),cer=new T.MeshStandardMaterial({color:'#d9d2c6',roughness:.35});const cup=new T.Mesh(new T.CylinderGeometry(.27,.24,.6,48,1,true),new T.MeshStandardMaterial({color:'#d9d2c6',roughness:.35,side:T.DoubleSide}));cup.position.y=.3;const cof=new T.Mesh(new T.CircleGeometry(.255,48),new T.MeshStandardMaterial({color:'#24120a',roughness:.2}));cof.rotation.x=-Math.PI/2;cof.position.y=.5;const han=new T.Mesh(new T.TorusGeometry(.16,.035,14,40),cer);han.position.set(.27,.3,0);mug.add(cup,cof,han);mug.position.set(1.02,0,1.95);mug.rotation.y=.3;s.add(mug);
// out-of-focus fairy lights behind
const bc=document.createElement('canvas');bc.width=bc.height=128;const b2=bc.getContext('2d');const gr=b2.createRadialGradient(64,64,0,64,64,62);gr.addColorStop(0,'rgba(255,255,255,.55)');gr.addColorStop(.8,'rgba(255,255,255,.62)');gr.addColorStop(.9,'rgba(255,255,255,.75)');gr.addColorStop(1,'rgba(255,255,255,0)');b2.fillStyle=gr;b2.fillRect(0,0,128,128);const bt=new T.CanvasTexture(bc),bok=[];
for(let i=0;i<60;i++){const row=i%3,u=rnd(),x=-6+12*u,y=3.4+row*1.15-Math.sin(((u*3+row*.3)%1)*Math.PI)*.75+rnd()*.2;const m=new T.Sprite(new T.SpriteMaterial({map:bt,color:['#ffb45c','#ffd38a','#ff8d6a','#ffc87a','#8fc4ff'][i%5],transparent:true,opacity:.3,blending:T.AdditiveBlending,depthWrite:false,fog:false}));const z=.38+rnd()*.42;m.scale.set(z,z,1);m.position.set(x,y,-6.5-rnd()*1.5);s.add(m);bok.push([m,rnd()*6.28,.12+rnd()*.24])}
const sm=(a,b,t)=>{const x=Math.min(1,Math.max(0,(t-a)/(b-a)));return x*x*x*(x*(x*6-15)+10)},mix=(a,b,t)=>a+(b-a)*t;
const tiny=document.createElement('canvas');tiny.width=tiny.height=4;const tc=tiny.getContext('2d',{willReadFrequently:true});
window.draw=async(t,src,on,A)=>{ // on: screen brightness, A: timeline
 if(src){const im=new Image();im.src=src;await im.decode();cx.globalAlpha=1;cx.drawImage(im,0,0,1800,1125)}else{cx.fillStyle='#000';cx.fillRect(0,0,1800,1125)}
 if(on<1){cx.globalAlpha=1-on;cx.fillStyle='#000';cx.fillRect(0,0,1800,1125);cx.globalAlpha=1}tex.needsUpdate=true;
 tc.drawImage(cv,0,0,4,4);const p=tc.getImageData(0,0,4,4).data;let R=0,G=0,B=0;for(let i=0;i<64;i+=4){R+=p[i];G+=p[i+1];B+=p[i+2]}R/=4080;G/=4080;B/=4080;const m=Math.max(R,G,B,.001);glow.color.setRGB(R/m,G/m,B/m,T.SRGBColorSpace);glow.intensity=7.5*Math.pow(m,1.25);
 const open=sm(0,1.25,t)*(1-sm(A.close,A.close+.95,t));lid.rotation.x=mix(Math.PI/2-.015,-.27,open);
 const near=sm(.5,3.2,t)*(1-sm(A.wide,A.wide+1.9,t)),sway=Math.sin(t*.42-.8);
 const D=mix(9.9,8.25,near);cam.position.set(sway*mix(.8,.34,near),mix(3.3,2.15,near),D-.9);cam.lookAt(sway*.04,mix(.92,1.02,near),-.75);
 for(const [q,ph,o] of bok)q.material.opacity=o*(.75+.25*Math.sin(t*1.3+ph));
 r.render(s,cam);return r.domElement.toDataURL('image/jpeg',.93)};
window.ready=1;
