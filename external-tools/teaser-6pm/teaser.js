'use strict';
(()=>{
// SPOWER 3.0 opening film. One real-time WebGL2 diorama, no libraries, no network, no storage.
// Every frame is a pure function of `time`, so seeking, resuming and testing always match.
const $=i=>document.getElementById(i),root=document.documentElement,q=new URLSearchParams(location.search);
const guided=q.get('mode')==='guide'&&parent!==window,DUR=20,CUTS=[0,3.8,8.6,12.8,17.4];
if(guided)root.classList.add('guided');
// Hub: the same world, used between tour stations. No words or controls of its own.
const HUB=q.get('mode')==='hub'&&parent!==window;let fly=null,party=null,D={};if(HUB)root.classList.add('hub');
const still=matchMedia('(prefers-reduced-motion: reduce)');
const LANG=['zh','en','ms'];let lang=LANG.includes(q.get('lang'))?q.get('lang'):'zh';
const T={
 zh:{play:'播放',pause:'暂停',replay:'重播',on:'开启音乐',off:'关闭音乐',hint:'拖动画面，转一转',
  k:['虚构案例','虚构案例 · 11.135 kWp','虚构案例 · 含电池的方案','',''],
  l:['每个月，电费单都会来。','<b>{n}</b> 片太阳能板，铺上屋顶。','每月电费，剩下 <b>RM {b}</b>。',['以前，协议在另一个网站。','现在，全部连在一起。'],'从电费单到协议，一个工作台。']},
 en:{play:'Play',pause:'Pause',replay:'Replay',on:'Music on',off:'Music off',hint:'Drag to look around',
  k:['Fictional case','Fictional case · 11.135 kWp','Fictional case · battery option','',''],
  l:['Every month, the bill arrives.','<b>{n}</b> solar panels take the roof.','The monthly bill drops to <b>RM {b}</b>.',['Agreements used to live on another site.','Now everything connects.'],'From bill to agreement, in one workspace.']},
 ms:{play:'Main',pause:'Jeda',replay:'Main semula',on:'Buka muzik',off:'Tutup muzik',hint:'Seret untuk melihat sekeliling',
  k:['Kes rekaan','Kes rekaan · 11.135 kWp','Kes rekaan · pilihan bateri','',''],
  l:['Setiap bulan, bil elektrik tiba.','<b>{n}</b> panel solar naik ke bumbung.','Bil bulanan tinggal <b>RM {b}</b>.',['Dulu, perjanjian di laman lain.','Kini semuanya bersambung.'],'Daripada bil hingga perjanjian, satu ruang kerja.']}
};
// ---------- maths
const c01=v=>v<0?0:v>1?1:v,sg=(t,a,b)=>c01((t-a)/(b-a)),mix=(a,b,k)=>a+(b-a)*k,sm=k=>k*k*(3-2*k),io=k=>k<.5?4*k*k*k:1-(2-2*k)**3/2,out=k=>1-(1-k)**3,bk=k=>k<=0?0:k>=1?1:1+2.2*(k-1)**3+1.2*(k-1)**2;
const PI=Math.PI,mul=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o};
const I=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
function trs(x,y,z,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx){const a=Math.cos(rx),b=Math.sin(rx),c=Math.cos(ry),d=Math.sin(ry),e=Math.cos(rz),f=Math.sin(rz);
 return new Float32Array([(c*e+d*b*f)*sx,a*f*sx,(-d*e+c*b*f)*sx,0,(-c*f+d*b*e)*sy,a*e*sy,(d*f+c*b*e)*sy,0,d*a*sz,-b*sz,c*a*sz,0,x,y,z,1])}
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],nrm=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)};
function look(e,t){const z=nrm(sub(e,t)),x=nrm(cross([0,1,0],z)),y=cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,e),-dot(y,e),-dot(z,e),1])}
const persp=(f,a,n,r)=>{const t=1/Math.tan(f/2);return new Float32Array([t/a,0,0,0,0,t,0,0,0,0,(r+n)/(n-r),-1,0,0,2*r*n/(n-r),0])};
const ortho=(s,n,f)=>new Float32Array([1/s,0,0,0,0,1/s,0,0,0,0,2/(n-f),0,0,0,(f+n)/(n-f),1]);
const lin=h=>[16,8,0].map(s=>((h>>s&255)/255)**2.2),lerp3=(a,b,k)=>[mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k)];
const rnd=i=>{const s=Math.sin(i*127.1+311.7)*43758.5453;return s-Math.floor(s)};
// ---------- meshes: [pos,normal] triangles
function box(ch=.045){const p=[],h=.5,i=.5-ch,F=[[0,1,2],[1,2,0],[2,0,1]];
 const tri=(a,b,c)=>{let n=nrm(cross(sub(b,a),sub(c,a)));const m=[(a[0]+b[0]+c[0]),(a[1]+b[1]+c[1]),(a[2]+b[2]+c[2])];if(dot(n,m)<0){[b,c]=[c,b];n=n.map(v=>-v)}p.push(...a,...n,...b,...n,...c,...n)},quad=(a,b,c,d)=>{tri(a,b,c);tri(a,c,d)};
 for(const [u,v,w] of F)for(const s of [1,-1]){const m=(a,b)=>{const r=[0,0,0];r[u]=s*h;r[v]=a*i;r[w]=b*i;return r};quad(m(-1,-1),m(1,-1),m(1,1),m(-1,1));
  for(const t of [1,-1]){const e=(o,k)=>{const r=[0,0,0];r[w]=k*i;if(o){r[u]=s*h;r[v]=t*i}else{r[u]=s*i;r[v]=t*h}return r};quad(e(1,-1),e(1,1),e(0,1),e(0,-1))}}
 for(const x of [1,-1])for(const y of [1,-1])for(const z of [1,-1])tri([x*h,y*i,z*i],[x*i,y*h,z*i],[x*i,y*i,z*h]);return p}
function ball(n=20,m=14){const p=[],v=(a,b)=>{const t=b/m*PI,f=a/n*2*PI;return[Math.sin(t)*Math.cos(f)*.5,Math.cos(t)*.5,Math.sin(t)*Math.sin(f)*.5]};for(let a=0;a<n;a++)for(let b=0;b<m;b++){const A=v(a,b),B=v(a+1,b),C=v(a+1,b+1),D=v(a,b+1);for(const x of [A,B,C,A,C,D])p.push(...x,...nrm(x))}return p}
function cone(n,top,smooth){const p=[],r=a=>[Math.cos(a/n*2*PI)*.5,Math.sin(a/n*2*PI)*.5];for(let a=0;a<n;a++){const [x,z]=r(a),[X,Z]=r(a+1),A=[x,-.5,z],B=[X,-.5,Z],C=[X*top,.5,Z*top],D=[x*top,.5,z*top],f=nrm([x+X,(1-top)*.5,z+Z]),n1=smooth?nrm([x,(1-top)*.25,z]):f,n2=smooth?nrm([X,(1-top)*.25,Z]):f;p.push(...A,...n1,...C,...n2,...B,...n2,...A,...n1,...D,...n1,...C,...n2);p.push(0,.5,0,0,1,0,...C,0,1,0,...D,0,1,0,0,-.5,0,0,-1,0,...A,0,-1,0,...B,0,-1,0)}return p}
function prism(){const a=[-.5,0,-.5],b=[-.5,0,.5],c=[-.5,1,0],A=[.5,0,-.5],B=[.5,0,.5],C=[.5,1,0],p=[],t=(x,y,z,n)=>p.push(...x,...n,...y,...n,...z,...n);t(a,b,c,[-1,0,0]);t(A,C,B,[1,0,0]);const f=nrm([0,.5,1]),k=nrm([0,.5,-1]);t(b,B,C,f);t(b,C,c,f);t(A,a,c,k);t(A,c,C,k);return p}
const MESH={box:box(),ball:ball(),cyl:cone(40,1,true),rock:cone(9,.0,false),tree:cone(8,.12,false),pole:cone(10,1,true),prism:prism()},NAMES=Object.keys(MESH);
// ---------- GL
const canvas=$('view');let gl=null;try{gl=canvas.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'})}catch{}
if(q.get('gl')==='0')gl=null;
const COMMON=`#version 300 es
precision highp float;`;
const VS=COMMON+`
layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec4 m0;layout(location=3)in vec4 m1;layout(location=4)in vec4 m2;layout(location=5)in vec4 m3;layout(location=6)in vec4 col;layout(location=7)in vec4 mat;
uniform mat4 vp,lvp;uniform float nb;out vec3 N,W,L;out vec4 C,M;out vec4 S;
void main(){mat4 m=mat4(m0,m1,m2,m3);vec4 w=m*vec4(p,1.);vec3 s=vec3(dot(m0.xyz,m0.xyz),dot(m1.xyz,m1.xyz),dot(m2.xyz,m2.xyz))+1e-6;N=mat3(m)*(n/s);W=w.xyz;L=p;C=col;M=mat;S=lvp*(w+vec4(normalize(N)*nb,0.));gl_Position=vp*w;}`;
const FS=COMMON+`
in vec3 N,W,L;in vec4 C,M;in vec4 S;uniform vec3 eye,sun,sunC,sky,gnd,fog;uniform float fogD,sweep;uniform highp sampler2DShadow sh;uniform sampler2D atlas;out vec4 o;
float shade(){vec3 c=S.xyz/S.w*.5+.5;if(any(lessThan(c,vec3(0.)))||any(greaterThan(c,vec3(1.))))return 1.;float a=0.;vec2 t=1./vec2(textureSize(sh,0));for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)a+=texture(sh,vec3(c.xy+vec2(x,y)*t*1.3,c.z-.0016));return a/9.;}
void main(){vec3 n=normalize(N),v=normalize(eye-W),h=normalize(sun+v);vec3 b=C.rgb;float sp=M.x,em=C.a;
 if(M.y>1.5){if(L.y>.3){vec2 q=(L.xz+.5)*vec2(4.,6.),g=abs(fract(q)-.5),aa=fwidth(q);float e=max(smoothstep(.47-aa.x,.48+aa.x*.5,g.x),smoothstep(.47-aa.y,.48+aa.y*.5,g.y))*clamp(1.4-max(aa.x,aa.y)*3.2,0.,1.);b=mix(b,vec3(.20,.30,.42),e*.55);vec2 f=abs(L.xz);if(max(f.x,f.y)>.465)b=vec3(.62,.66,.70);float d=abs(W.x*.8+W.y-sweep);em+=.55*exp(-d*d*5.);}}
 else if(M.y>.5&&L.z>.4){float i=floor(M.z+.5);vec2 u=vec2(L.x+.5,.5-L.y);u=(u+vec2(mod(i,4.),floor(i/4.)))/4.;vec4 t=texture(atlas,u);vec3 tc=pow(t.rgb,vec3(2.2));b=mix(b,tc,t.a);}
 float d=max(dot(n,sun),0.)*shade(),r=pow(1.-max(dot(n,v),0.),3.);
 vec3 amb=mix(gnd,sky,n.y*.5+.5);vec3 c=b*(amb+sunC*d)+sunC*pow(max(dot(n,h),0.),mix(18.,120.,sp))*sp*d*1.5+sky*r*(.18+sp*.75)+b*em*2.2;
 float f=1.-exp(-pow(length(eye-W)/fogD,2.6));c=mix(c,fog,clamp(f,0.,1.));
 c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);o=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1.);}`;
const DV=COMMON+`
layout(location=0)in vec3 p;layout(location=2)in vec4 m0;layout(location=3)in vec4 m1;layout(location=4)in vec4 m2;layout(location=5)in vec4 m3;uniform mat4 lvp;void main(){gl_Position=lvp*mat4(m0,m1,m2,m3)*vec4(p,1.);}`;
const DF=COMMON+`void main(){}`;
const SV=COMMON+`out vec2 u;void main(){u=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.;gl_Position=vec4(u,1.,1.);}`;
const SF=COMMON+`in vec2 u;uniform vec3 fx,fy,fz,sun,top,mid,low,sunG;uniform float night,disc;out vec4 o;
float H(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*45758.5);}
void main(){vec3 d=normalize(fx*u.x+fy*u.y-fz);float y=d.y;vec3 c=mix(mid,top,smoothstep(0.,.62,y));c=mix(low,c,smoothstep(-.42,.08,y));float s=max(dot(d,sun),0.);c+=sunG*(pow(s,9.)*.42+pow(s,60.)*.5+smoothstep(.9962,.9975,s)*2.2*disc);
 vec2 g=vec2(atan(d.x,-d.z)*46.,y*60.);vec2 k=floor(g);float r=H(k);float z=length(fract(g)-.5-.3*(vec2(H(k+7.),H(k+3.))-.5));c+=step(.955,r)*smoothstep(.13,.02,z)*night*smoothstep(.02,.3,y)*vec3(1.,.93,.8);
 c+=(H(u*913.)-.5)*.006;c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);o=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1.);}`;
const GV=COMMON+`layout(location=0)in vec2 p;layout(location=1)in vec4 a;layout(location=2)in vec4 c;uniform mat4 vp;uniform vec3 rx,ry;out vec2 u;out vec4 C;void main(){u=p;C=c;gl_Position=vp*vec4(a.xyz+(rx*p.x+ry*p.y)*a.w,1.);}`;
const GF=COMMON+`in vec2 u;in vec4 C;out vec4 o;void main(){float r=length(u);float a=pow(max(1.-r,0.),2.6)*.75+smoothstep(.22,.08,r)*.9;o=vec4(C.rgb*a*C.a,0.);}`;
let P={},buf={},inst=new Float32Array(24*1400),glow=new Float32Array(8*420),gn=0,shadowT,shadowF,SH=2048,list,ready=false;
function prog(v,f){const p=gl.createProgram();for(const [t,s] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(p,i).name;u[a]=gl.getUniformLocation(p,a)}return{p,u}}
function atlas(){const c=document.createElement('canvas');c.width=c.height=1024;const x=c.getContext('2d'),R=(a,b,w,h,r,f)=>{x.fillStyle=f;x.beginPath();x.roundRect(a,b,w,h,r);x.fill()},cell=(i,f)=>{x.save();x.translate(i%4*256,(i>>2)*256);f();x.restore()},tx=(s,a,b,z,f,al='left')=>{x.fillStyle=f;x.font=`800 ${z}px system-ui,sans-serif`;x.textAlign=al;x.fillText(s,a,b)};
 const bolt=(a,b,s,f)=>{x.fillStyle=f;x.beginPath();[[10,0],[0,18],[8,18],[4,34],[20,13],[11,13],[16,0]].forEach(([u,v],i)=>x[i?'lineTo':'moveTo'](a+u*s,b+v*s));x.fill()};
 cell(0,()=>{R(0,0,256,256,0,'#fff6e4');R(0,0,256,58,0,'#e2553f');bolt(18,11,1.05,'#fff');tx('RM 650',128,142,54,'#33241c','center');[172,194,216].forEach((v,i)=>R(30,v,[196,160,120][i],9,4,'#d8c8ae'))});
 cell(1,()=>{R(0,0,256,256,0,'#fff6e4');R(0,0,256,58,0,'#2c9a78');bolt(18,11,1.05,'#fff');tx('RM 132',128,142,54,'#1f5a46','center');[172,194].forEach((v,i)=>R(30,v,[120,80][i],9,4,'#cfd8bf'))});
 cell(2,()=>{R(0,0,256,256,0,'#0f2f3b');x.strokeStyle='#66e2be';x.lineWidth=15;x.lineJoin='round';x.beginPath();x.moveTo(62,112);x.lineTo(128,54);x.lineTo(194,112);x.lineTo(194,186);x.lineTo(62,186);x.closePath();x.stroke();R(62,214,132,13,6,'#66e2be')});
 cell(3,()=>{R(0,0,256,256,0,'#33240f');x.strokeStyle='#ffd37d';x.lineWidth=15;x.beginPath();x.roundRect(76,54,104,132,18);x.stroke();bolt(104,78,2.4,'#ffd37d');R(62,214,132,13,6,'#ffd37d')});
 cell(4,()=>{R(0,0,256,256,0,'#fffaf0');R(28,30,120,20,8,'#7b62c9');[78,104,130,156].forEach((v,i)=>R(28,v,[200,184,200,120][i],11,5,'#d5cbb8'))});
 cell(5,()=>{x.strokeStyle='#d2453b';x.lineWidth=20;x.beginPath();x.arc(128,128,92,0,7);x.stroke();x.lineWidth=26;x.lineCap=x.lineJoin='round';x.beginPath();x.moveTo(82,130);x.lineTo(116,164);x.lineTo(178,96);x.stroke()});
 cell(6,()=>{R(0,0,256,256,0,'#2d6fa8');R(0,52,256,44,0,'#173b5c');R(28,140,56,42,8,'#ffd37d');R(28,206,150,14,6,'#bfe0fb')});
 cell(7,()=>{x.fillStyle='#fff4d9';x.font='900 58px system-ui,sans-serif';x.textAlign='center';x.fillText('SPOWER',128,150)});
 const t=gl.createTexture();gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)}
function setup(){
 P={main:prog(VS,FS),depth:prog(DV,DF),sky:prog(SV,SF),glow:prog(GV,GF)};buf.inst=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf.inst);gl.bufferData(gl.ARRAY_BUFFER,inst.byteLength,gl.DYNAMIC_DRAW);
 buf.vao={};for(const k of NAMES){const v=gl.createVertexArray(),b=gl.createBuffer(),d=new Float32Array(MESH[k]);gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);for(const i of [0,1]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,24,i*12)}for(let i=2;i<8;i++){gl.enableVertexAttribArray(i);gl.vertexAttribDivisor(i,1)}buf.vao[k]={v,n:d.length/6}}
 const gv=gl.createVertexArray();gl.bindVertexArray(gv);const qb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,qb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);buf.glow=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf.glow);gl.bufferData(gl.ARRAY_BUFFER,glow.byteLength,gl.DYNAMIC_DRAW);for(const i of [1,2]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,32,(i-1)*16);gl.vertexAttribDivisor(i,1)}buf.gv=gv;buf.empty=gl.createVertexArray();
 SH=Math.min(screen.width,screen.height)<700?1024:2048;shadowT=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,shadowT);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,SH,SH);for(const [a,b] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE]])gl.texParameteri(gl.TEXTURE_2D,a,b);
 shadowF=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,shadowF);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,shadowT,0);gl.drawBuffers([gl.NONE]);gl.bindFramebuffer(gl.FRAMEBUFFER,null);atlas();gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.enable(gl.CULL_FACE);gl.disable(gl.CULL_FACE);ready=true}
// ---------- drawing vocabulary
const col={};const K=h=>col[h]||(col[h]=lin(h));
function put(k,m,c,{e=0,s=.06,kind=0,tex=0}={}){list[k].push(m,typeof c==='number'?K(c):c,e,s,kind,tex)}
function spark(x,y,z,r,c,a=1){if(gn>=420||a<=.003)return;const p=typeof c==='number'?K(c):c;glow.set([x,y,z,r,p[0],p[1],p[2],a],gn*8);gn++}
const G={grass:0x6fae5c,grass2:0x5a9950,dirt:0x9a6f4c,dirt2:0x7d5639,wall:0xfff1da,trim:0xe6cfa9,roof:0xb4553d,wood:0x8a5a3b,panel:0x14304f,cream:0xffe3bd,cream2:0xffd5a6,red:0xdc4f3f,teal:0x3c8a86,gold:0xffc760};
function island(m,r,seed,lift=1){put('cyl',mul(m,trs(0,-.25,0,0,0,0,r*2,.5,r*2)),G.grass);put('cyl',mul(m,trs(0,-.62,0,0,0,0,r*1.93,.3,r*1.93)),G.dirt);put('rock',mul(m,trs(0,-.7-r*.42,0,PI,seed,0,r*1.8,r*.86,r*1.8)),G.dirt2);for(let i=0;i<5;i++){const a=seed+i*1.3,d=r*(.5+.28*rnd(seed+i));const h=r*.42*(.6+rnd(i+seed));put('rock',mul(m,trs(Math.cos(a)*d,-.72-h/2,Math.sin(a)*d,PI,a,0,r*.62,h,r*.62)),G.dirt)}}
function tree(m,x,z,s,seed,sway){const M=mul(m,trs(x,0,z,sway*.03,seed,sway*.04,s));put('pole',mul(M,trs(0,.35,0,0,0,0,.16,.7,.16)),G.wood);[[0,1.05,0,1.15],[.32,.82,.12,.72],[-.28,.86,-.18,.76]].forEach(([a,b,c,d],i)=>put('ball',mul(M,trs(a,b,c,0,0,0,d,d*.9,d)),i?G.grass2:0x4f9152))}
function mochi(m,t,{look=0,ear=0,armL=0,armR=0,sq=0,joy=0,blink=0,sad=0}){
 const b=mul(m,trs(0,.58*(1-sq),0,0,0,0,1+sq*.5,1-sq,1+sq*.5));
 put('ball',mul(b,trs(0,0,0,0,0,0,1.42,1.16,1.24)),G.cream,{s:.12});put('ball',mul(b,trs(0,-.18,.02,0,0,0,1.5,.84,1.28)),G.cream2,{s:.1});
 for(const s of [-1,1]){const d=.32+ear*.25+sad*.95;put('ball',mul(b,trs(s*(.4+sad*.2),.78-sad*.22,-.05,0,0,-s*d,.36,.98,.26)),G.cream,{s:.1});put('ball',mul(b,trs(s*(.42+sad*.2),.8-sad*.22,.05,0,0,-s*d,.2,.7,.14)),0xffb79a);
  put('ball',mul(b,trs(s*.25+look*.05,.1,.575,0,0,0,.125,.165*(1-blink*.9),.09)),0x3b2429,{s:.9});if(blink<.4)put('ball',mul(b,trs(s*.25+look*.05+.028,.145,.625,0,0,0,.042,.042,.03)),0xffffff,{e:.7});
  put('ball',mul(b,trs(s*.45,-.07,.47,0,s*.5,0,.2,.12,.08)),0xff9576);}
 put('ball',mul(b,trs(0,-.08+sad*-.02,.62,0,0,0,joy?.17:.1,joy?.13:.045,.06)),joy?0xa8443c:0x3b2429);
 const arm=(s,a)=>{const y=mix(-.16,.42,a),x=s*mix(.66,.78,a);put('ball',mul(b,trs(x,y,.3,0,0,s*(.5+a),.27,.3,.27)),G.cream,{s:.1})};arm(-1,armL);arm(1,armR);
 put('cyl',mul(b,trs(0,-.39,0,0,0,0,1.24,.17,1.1)),G.teal);put('ball',mul(b,trs(.5,-.46,.42,.3,.3,-.5+Math.sin(t*3)*.12,.2,.44,.12)),0x4fa39d);
 const h=mul(b,trs(0,.42,.03,-.12,0,-.08));put('ball',mul(h,trs(0,.05,0,0,0,0,.92,.62,.88)),G.red,{s:.1});put('ball',mul(h,trs(0,.0,.42,.12,0,0,.74,.09,.56)),0xc13f33);put('ball',mul(h,trs(0,.36,0,0,0,0,.1)),0xffe8c0);put('box',mul(h,trs(0,.15,.43,-.32,0,0,.5,.3,.02)),G.red,{kind:1,tex:7})}
function house(m,t,o){
 put('box',mul(m,trs(0,.08,0,0,0,0,5.3,.16,4.1)),0xcdb48e);put('box',mul(m,trs(0,1.15,0,0,0,0,4.7,2.15,3.5)),G.wall);put('prism',mul(m,trs(0,2.18,0,0,0,0,4.66,1.5,3.9)),G.wall);
 const a=Math.atan2(1.6,2.15);for(const s of [1,-1])put('box',mul(m,trs(0,2.93,s*1.09,s*a,0,0,5.4,.15,2.82)),G.roof,{s:.08});put('box',mul(m,trs(0,3.76,0,0,0,0,5.46,.16,.26)),0x94432f);
 const w=lerp3(K(0x31485e),K(0xffd48a),o.light);for(const x of [-1.5,1.55]){put('box',mul(m,trs(x,1.3,1.76,0,0,0,1.02,.98,.08)),G.trim);put('box',mul(m,trs(x,1.3,1.81,0,0,0,.84,.8,.05)),w,{e:o.light*.75,s:.5});put('box',mul(m,trs(x,1.3,1.85,0,0,0,.06,.8,.04)),G.trim);put('box',mul(m,trs(x,.76,1.88,0,0,0,1.1,.1,.24)),0xb98a5c)}
 for(const z of [-.7,.7]){put('box',mul(m,trs(-2.38,1.3,z,0,0,0,.05,.8,.8)),w,{e:o.light*.7,s:.5})}
 put('box',mul(m,trs(0,.82,1.77,0,0,0,.86,1.48,.1)),0x8c5335);put('ball',mul(m,trs(.29,.82,1.85,0,0,0,.08)),G.gold,{e:.2});put('box',mul(m,trs(0,.12,2.3,0,0,0,1.2,.16,.7)),0xd8c4a0);
 put('box',mul(m,trs(0,1.75,2.05,.18,0,0,1.3,.08,.7)),0x94432f);
 // battery on the right-hand wall
 if(o.batt>0){const B=mul(m,trs(2.62,.95,.75,0,0,0,bk(o.batt)));put('box',mul(B,trs(0,0,0,0,0,0,.42,1.5,.95)),0xf3f6f8,{s:.5});put('box',mul(B,trs(.0,.0,.49,0,0,0,.26,1.16,.03)),0x203040);const f=o.fill;put('box',mul(B,trs(0,-.55+.55*f,.515,0,0,0,.18,1.08*f+.01,.03)),0x5fe6b0,{e:1.1*f});put('box',mul(B,trs(.225,.4,0,0,0,0,.02,.2,.4)),G.gold,{e:.4*f})}
}
const roofA=Math.atan2(1.6,2.15),roofM=trs(0,2.93,1.09,roofA),SEATS=[];for(let r=0;r<3;r++)for(let c=0;c<(r===2?5:6);c++)SEATS.push([(c-((r===2?5:6)-1)/2)*.86,.12,(r-1)*.86]);
function panels(m,t,t0,sweepOn){let n=0;SEATS.forEach((s,i)=>{const a=t0+i*.17,k=sg(t,a,a+.75);if(k<=0)return;const e=io(k),land=k>=1?Math.exp(-(t-a-.75)*7)*Math.sin((t-a-.75)*26)*.06:0,hM=mul(m,roofM),ang=i*1.1+2;
  const fx=mix(5+Math.cos(ang)*3,s[0],e),fy=mix(6+Math.sin(ang)*1.5,s[1],e)+Math.sin(k*PI)*1.2,fz=mix(-6+Math.sin(ang*1.7)*2,s[2],e);if(k>=1)n++;
  put('box',mul(hM,trs(fx,fy+land,fz,(1-e)*4.2,(1-e)*3,(1-e)*2.4,.8,.055,.8)),G.panel,{s:1,kind:2});
  if(k>.92&&t<a+1.15){const f=1-sg(t,a+.68,a+1.15),w=mul(hM,trs(...s));spark(w[12],w[13]+.15,w[14],1.25,0xfff0c0,f*.55)}});return n}
const ISL=[[-10.2,0,2.6],[-5.3,0,9.6],[5.3,0,9.6],[10.2,0,2.6]],ISP=[[-4.5,0,-9.6],[4.5,0,-9.6],[-4.4,0,9.4],[4.4,0,9.4]],TONE=[0x66e2be,0xffc760,0x7cc4ff,0xc0a6ff];
function station(i,m,t,on){const y=Math.sin(t*1.3+i*1.7)*.05;
 if(i===0){put('box',mul(m,trs(-.72,1.15+y,0,0,.22,0,1.25,1.75,.12)),0x0f2f3b,{kind:1,tex:2,e:on*.12});put('box',mul(m,trs(.76,1.3-y,.12,0,-.22,0,1.25,1.75,.12)),0x33240f,{kind:1,tex:3,e:on*.2})}
 if(i===1){for(let b=0;b<5;b++){const h=.35+b*.42;put('box',mul(m,trs(-1.12+b*.56,h/2*on+.02,-.1,0,0,0,.42,h*on+.03,.42)),lerp3(K(0x2f8f77),K(0x7ff0c6),b/4),{e:.12*on})}const c=mul(m,trs(1.12,2.72+y*2,-.1,PI/2,0,t*1.6,.8,.14,.8));put('cyl',c,G.gold,{s:.8,e:.25*on});put('cyl',mul(c,trs(0,.1,0,0,0,0,.7,1,.7)),0xe39a35,{s:.6})}
 if(i===2){put('box',mul(m,trs(-.35,1.25+y,-.3,-.25,.3,.08,2.05,1.3,.1)),0x2d6fa8,{kind:1,tex:6,s:.6});for(let b=0;b<5;b++)put('box',mul(m,trs(-.95+b*.52,.24+Math.max(0,Math.sin(t*3-b*.6))*.12*on,1.02,0,.1,0,.4)),0x7cc4ff,{e:.2*on,s:.4})}
 if(i===3){put('box',mul(m,trs(-.1,1.25+y,0,-.08,-.18,0,1.6,2.1,.1)),0xfffaf0,{kind:1,tex:4});const k=on;if(k>.02)put('box',mul(m,trs(.3,.72+y,.12,-.08,-.18,-.2,.72*mix(1.5,1,k),.72*mix(1.5,1,k),.02)),0xfffaf0,{kind:1,tex:5});const d=mix(1.5,.95,Math.min(1,k*1.2));put('pole',mul(m,trs(1.05,d-.35,.65,0,0,.12,.17,.55,.17)),G.wood);put('ball',mul(m,trs(1.02,d-.02,.65,0,0,0,.34)),0xc4703f);put('box',mul(m,trs(1.09,d-.66,.65,0,0,.12,.56,.16,.42)),0x7d3d20)}}
// ---------- light and camera
const SKY=[[0,0x12294a,0x3d5f8c,0x1a2f4a,0x9db8e0,.62,.62,1],[3.2,0x25507c,0xf0a58a,0x4a5a78,0xffc49a,1.15,.62,.55],[5.4,0x3f8cc4,0xffdcb0,0x7fa3bd,0xffdcae,1.95,.36,0],[10,0x3390d6,0xcfeefc,0x86bbd8,0xffecc8,2.1,.3,0],[14,0x2a83cb,0xc4e6f8,0x80b6d6,0xffebc8,2.1,.3,0],[17.4,0x2f6ea6,0xffd3a0,0x7896b2,0xffd29c,2.0,.36,0],[20,0x1d3f66,0xf59a6a,0x3a4c6c,0xffb27a,1.5,.6,.35],[23,0x0c1a38,0x8a4f72,0x1a2444,0xffb98c,.95,.62,1]];
function skyAt(t){let i=0;while(i<SKY.length-2&&t>SKY[i+1][0])i++;const a=SKY[i],b=SKY[i+1],k=sm(sg(t,a[0],b[0]));return{top:lerp3(K(a[1]),K(b[1]),k),mid:lerp3(K(a[2]),K(b[2]),k),low:lerp3(K(a[3]),K(b[3]),k),sun:lerp3(K(a[4]),K(b[4]),k),pow:mix(a[5],b[5],k),amb:mix(a[6],b[6],k),night:mix(a[7],b[7],k)}}
//        t   yaw  pitch dist  tx  ty  tz
const CAML=[[0,-.40,.08,12.6,-1.9,1.9,1.6],[3.6,-.26,.11,11.8,-1.7,2.0,1.6],[5.4,.30,.40,16.2,.1,1.7,.6],[8.4,.60,.44,14.8,.2,1.7,.6],[10.2,.66,.20,13.2,.2,1.6,1.1],[12.5,.46,.18,13.4,-.2,1.7,1.2],[14.6,.10,.60,39,0,.4,3.2],[17.2,-.12,.56,36,0,.4,3.2],[20,-.34,.07,13.4,-1.7,2.1,1.4]];
const CAMP=[[0,-.36,.08,19.5,-2.7,1.8,1.4],[3.6,-.24,.11,19,-2.5,1.9,1.4],[5.4,.22,.40,29,-.5,1.5,.6],[8.4,.40,.44,28,-.4,1.4,.6],[10.2,.46,.22,27,-.5,1.7,.8],[12.5,.32,.20,27,-.6,1.7,1],[14.6,.06,.86,57,.2,-1,.4],[17.2,-.08,.82,54,.2,-1,.4],[20,-.28,.08,25,-.7,1.7,1.2]];
function cam(t,port){const C=port?CAMP:CAML;let i=0;while(i<C.length-2&&t>C[i+1][0])i++;const a=C[i],b=C[i+1],k=(t-a[0])/(b[0]-a[0]),pa=C[Math.max(0,i-1)],nb=C[Math.min(C.length-1,i+2)];
 return a.map((v,j)=>{if(!j)return 0;const dt=b[0]-a[0],m0=i?(b[j]-pa[j])/(b[0]-pa[0])*dt*.55:0,m1=i<C.length-2?(nb[j]-v)/(nb[0]-a[0])*dt*.55:0,k2=k*k,k3=k2*k;return(2*k3-3*k2+1)*v+(k3-2*k2+k)*m0+(-2*k3+3*k2)*b[j]+(k3-k2)*m1})}
function hubcam(port){
 if(party){const e=party.e,s=Math.sin(party.s*.22)*.12;return[0,-.30*e+.12*(1-e)+s,mix(port?.42:.3,port?.17:.13,e),mix(port?17:12.5,port?25:14.5,e),mix(-2.35,port?-1.2:-.9,e),mix(1.3,port?3.1:2.7,e),mix(3,1.9,e)]}
 const p=fly.path(fly.k),m=Math.sin(fly.k*PI),near=port?17:12.5;return[0,mix(.12,-.05,m),mix(port?.42:.3,port?.86:.46,m),near+m*(port?17:9),p[0]*(1-m*.35)+(port?.2:.5),1.3-m*.6,p[1]-(port?.6:1.6)-m*(port?-.4:1.5)]}
let yaw=0,pitch=0,ty=0,tp=0,hop=-9,count=0,bill=650;
const seatOf=(i,port)=>i>3?[-2.55,3.55]:(s=>[s[0]+(port?-.2:0),s[2]+2.05])((port?ISP:ISL)[i]);
// Mochi runs home over one bridge and out over the next.
function route(port){const a=seatOf(fly.from,port),b=seatOf(fly.to,port),S=port?ISP:ISL,edge=i=>{if(i>3)return[-1.4,4.4];const s=S[i],l=Math.hypot(s[0],s[2]);return[s[0]/l*4.9,s[2]/l*4.9+.25]},A=edge(fly.from),B=edge(fly.to),ga=Math.atan2(A[0],A[1]);let dg=Math.atan2(B[0],B[1])-ga;while(dg>PI)dg-=2*PI;while(dg<-PI)dg+=2*PI;const pts=[a,...Array.from({length:7},(_,i)=>{const g=ga+dg*i/6;return[Math.sin(g)*4.7,Math.cos(g)*4.7]}),b].filter((p,i,A)=>!i||Math.hypot(p[0]-A[i-1][0],p[1]-A[i-1][1])>.4);
 const L=[0];for(let i=1;i<pts.length;i++)L.push(L[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));const at=u=>{const d=c01(u)*L.at(-1);let i=1;while(i<L.length-1&&d>L[i])i++;const k=(d-L[i-1])/(L[i]-L[i-1]);return[mix(pts[i-1][0],pts[i][0],k),mix(pts[i-1][1],pts[i][1],k)]};
 return u=>{let x=0,z=0;for(let j=-3;j<=3;j++){const p=at(u+j*.022);x+=p[0]/7;z+=p[1]/7}return[x,z]}}
const BURST=[0xffd37d,0x7ff0c6,0xff9d8a,0x9fd0ff,0xd6b4ff];
function fireworks(s){for(let i=0;i<14;i++){const t0=.5+i*.95+rnd(i)*.4,a=s-t0;if(a<0||a>2.5)continue;const side=i%2?1:-1,cx=innerWidth<innerHeight?side*(2.2+rnd(i+3)*4.6)-.6:-6-rnd(i+3)*7+(i%3===2?13:0),cy=(innerWidth<innerHeight?8.2:4.6)+rnd(i+7)*2.6,cz=-6-rnd(i)*3,c=BURST[i%5];
  if(a<.55){const k=out(a/.55);spark(cx,mix(1,cy,k),cz,.42,0xffe9c0,.9);continue}
  const b=a-.55,R=(2.3+rnd(i+1))*out(Math.min(1,b/.9)),f=(1-sg(b,.7,1.95));for(let j=0;j<26;j++){const y=1-2*(j+.5)/26,q=Math.sqrt(1-y*y),g=j*2.399+i;spark(cx+Math.cos(g)*q*R,cy+y*R-b*b*.55,cz+Math.sin(g)*q*R,.42+.14*f,c,f*1.5*(.7+.3*Math.sin(b*24+j)))}if(b<.18)spark(cx,cy,cz,4.4,c,(1-b/.18)*.7)}
 for(const p of party.taps){const a=s-p.s;if(a<0||a>1.3)continue;const f=1-a/1.3;for(let j=0;j<18;j++){const g=j*2.399;spark(-2.55+Math.cos(g)*(.5+j*.09)*out(a/1.3)*2.1,1.6+2.4*out(a/1.3)*(.4+.6*rnd(j+p.n))-a*a*1.1,3.9+Math.sin(g)*1.2*out(a/1.3),.26,BURST[(j+p.n)%5],f)}}}
function confetti(s){for(let i=0;i<46;i++){const a=s-.15-rnd(i)*.5;if(a<0||a>4.2)continue;const g=i*2.399,k=out(Math.min(1,a/1.1)),x=-1.2+Math.cos(g)*(1.2+rnd(i+2)*4.2)*k,z=3.2+Math.sin(g)*1.6*k,y=.6+6.2*k*(.55+.45*rnd(i+5))-Math.max(0,a-.55)*1.55;if(y<.02)continue;put('box',trs(x+Math.sin(a*3+i)*.2,y,z,a*4+i,a*3,i,.17,.025,.11),BURST[i%5],{e:.35})}}
function build(t,port){
 list={};NAMES.forEach(k=>list[k]=[]);gn=0;
 const home=trs(0,Math.sin(t*.8)*.08,0),wide=sg(t,12.6,13.6)*(1-sg(t,18.1,19.2))*(D.wide??1),light=D.light??Math.max(.0,sm(sg(t,9.4,10.4))),fill=sm(sg(t,9.2,11.6));
 island(home,5.6,1.2);[[-4.3,-1.6,1.25,.3],[-3.5,-3.3,1.0,1.9],[3.9,-2.7,1.3,2.6],[4.6,.9-2.0,.85,4]].forEach(([x,z,s,r],i)=>tree(home,x,z,s,r,Math.sin(t*1.5+i)));
 for(let i=0;i<7;i++)put('box',mul(home,trs(Math.sin(i*.55)*.35,.02,2.95+i*.36,0,i*.4,0,.62,.06,.24)),0xe2d2b4);
 for(let i=0;i<16;i++){const a=i*2.399,r=3.6+rnd(i)*1.6,x=Math.cos(a)*r,z=Math.sin(a)*r;if(z>1.2||Math.abs(x)>3.1)put('ball',mul(home,trs(x,.08,z,0,0,0,.14)),[0xffe08a,0xff9d8a,0xffffff][i%3])}
 house(home,t,{light,batt:sg(t,8.4,9.1),fill});count=panels(home,t,4.05);
 // bill: a looming sheet that becomes a slip in Mochi's paw
 const drop=bk(sg(t,.35,1.05)),shrink=io(sg(t,9.7,11.3)),bs=mix(mix(.01,3.3,drop),1.45,shrink),bx=mix(-4.1,-2.5,shrink),by=mix(2.05+Math.sin(t*1.7)*.07,3.05+(t>11.2?Math.abs(Math.sin((t-11.2)*6))*.45:0),shrink),bz=mix(1.35,3.5,shrink),flip=io(sg(t,10.1,10.9))*PI*2;
 const show=1-sg(t,12.3,12.7);if(t>.3&&show>0){const fall=sm(sg(t,3.9,4.7))*(1-shrink);put('box',mul(home,trs(bx-fall*.5,by-fall*.0,bz-fall*.7,-.05,mix(.05,.5,shrink)+flip,-.03+Math.sin(t*1.3)*.02,bs*show,bs*show*1.02,.07)),0xfff6e4,{kind:1,tex:t>10.5?1:0});}
 bill=Math.round(mix(650,132,out(sg(t,8.9,11.2))));
 // Mochi
 const hp=c01((t-hop)/.7),tap=hp<1&&hop>=0?Math.sin(hp*PI)*1.1:0,cheer=t>4&&t<8.2?Math.abs(Math.sin((t-4)*5.2))*.22:t>11.2&&t<12.7?Math.abs(Math.sin((t-11.2)*6))*.45:t>18.2?Math.abs(Math.sin((t-18.2)*4))*.16:0,joy=t>4.2,wave=t>18.4||(t>13&&t<17.4),w=(t%3.1)>2.98?1:0;
 let mm=mul(home,trs(-2.55,tap+cheer,3.55,0,joy?(t>9.5&&t<12.8?.45:.05+.18*Math.sin(t*.7)):-.2,0,1.12)),run=0;
 if(fly){const p=fly.path(fly.k),n=fly.path(Math.min(1,fly.k+.03)),o=fly.path(Math.max(0,fly.k-.03));run=Math.sin(fly.k*PI);const face=Math.atan2(n[0]-o[0],n[1]-o[1]);mm=trs(p[0],.02+Math.abs(Math.sin(fly.k*PI*9))*.55*Math.min(1,run*3),p[1],0,mix(.05,Math.max(-1.25,Math.min(1.25,face)),Math.min(1,run*2)),0,1.12);
  if(party){const s=Math.max(0,party.s),l=party.taps.at(-1),h=l?c01((s-l.s)/.7):1,j=s<2.6?Math.abs(Math.sin(s*4.6))*.75*(1-s/2.9):Math.abs(Math.sin(s*2.1))*.1;mm=trs(-2.55,j+(h<1?Math.sin(h*PI)*1.3:0),3.55,0,.02+.16*Math.sin(s*.9),Math.sin(s*2.1)*.04,1.12);if(party.s>0){confetti(s);fireworks(s)}}}
 mochi(mm,t,{sad:1-sm(sg(t,3.6,4.3)),ear:joy?.25+cheer*1.4+tap*.5:0,armL:t>4.1&&t<8.4?.6+.4*Math.sin(t*5.2):t>9.9&&t<12.7?1.25:wave?.2:0,armR:wave?.85+.15*Math.sin(t*9):t>4.1&&t<8.4?.6-.4*Math.sin(t*5.2):t>9.9&&t<12.7?1.25:0,sq:tap||cheer?0:.03*Math.sin(t*2.6),joy,blink:w,look:t<3.6?-1:Math.sin(t*.8)*.6});
 // electricity: roof, wall, battery, garden
 if(t>8.5&&t<13.4){const Q=[[-1.8,3.5,1.6],[1.6,3.1,1.8],[2.5,2.3,1.7],[2.75,1.4,1.3],[2.75,.5,1.3],[1.6,.2,2.3],[-.2,.2,2.7],[-1.6,1.3,1.95]],a=sg(t,8.5,9)*(1-sg(t,12.9,13.4));for(let i=0;i<26;i++){const u=((t*.42+i/26)%1)*(Q.length-1),j=Math.min(Q.length-2,u|0),k=u-j,p=lerp3(Q[j],Q[j+1],k);spark(p[0],p[1]+home[13],p[2],.3+.12*Math.sin(i*2+t*6),i%3?0xffc45a:0x7ff0c6,a*.75)}}
 if(light>0)for(const x of [-1.5,1.55])spark(x,1.35,2.0,1.7,0xffb85a,light*.13);
 // satellites
 const seat=port?ISP:ISL;if(wide>0)for(let i=0;i<4;i++){const s=seat[i],a=bk(sg(t,12.7+i*.16,13.5+i*.16)),join=io(sg(t,14.7,15.6)),far=i===3?mix(1,0,join):0,on=sm(sg(t,15.1+i*.14,15.8+i*.14)),v=wide*a;if(v<=.01)continue;const dx=port?1.4:1.55,x=s[0]*(1+far*(dx-1)),z=s[2]-far*(port?2.5:5),y=-6*(1-a)+Math.sin(t*.9+i*2)*.12+far*1.4,m=trs(x,y,z,0,0,0,(port?1.12:1.18)*Math.max(.01,Math.min(1,v)));island(m,2.35,i*2+3);station(i,m,t,on);
   const L=Math.hypot(s[0],s[2]),n=nrm([s[0],0,s[2]]),A=5.3,B=L-2.6,N=9,ang=Math.atan2(n[0],n[2]);for(let b=0;b<N;b++){const k=sg(t,(i===3?15.5:14.5+i*.12)+b*.045,(i===3?15.5:14.5+i*.12)+b*.045+.3),h=bk(k);if(k<=0)continue;const d=mix(A,B,(b+.5)/N);put('box',mul(I,trs(n[0]*d,-.12-(1-h)*2+Math.sin(b/N*PI)*.18,n[2]*d,0,ang,0,1.15*h*wide+.01,.13,.32)),0xf6e2bd,{e:.12})}
   if(t>15.2){for(let b=0;b<4;b++){const d=mix(A-1,B+1,((t*.55+b/4+i*.1)%1));spark(n[0]*d,.35,n[2]*d,.62,TONE[i],on*wide*.9)}spark(x,1.6,z,3.6,TONE[i],on*wide*.13)}}
 // drifting clouds below
 for(let i=0;i<20;i++){const a=i*2.399+t*.012,r=9+rnd(i)*17,x=Math.cos(a)*r,z=Math.sin(a)*r-3,y=-5.6-rnd(i+9)*3.2;for(let j=0;j<3;j++)put('ball',trs(x+(j-1)*1.5,y+(j===1?.35:0),z+j*.3,0,0,0,2.6+rnd(i*3+j)*1.4,1.15,2),0xffffff)}
 for(let i=0;i<34;i++){const a=i*2.4+t*.1;spark(Math.cos(a)*(4+rnd(i)*7),.6+rnd(i+5)*6+Math.sin(t+i)*.3,Math.sin(a)*(3+rnd(i+2)*6)+2,.07+.05*rnd(i),0xffe2a4,.35+.35*Math.sin(t*2+i))}
}
let scale=1,W=0,H=0;function size(){const d=Math.min(devicePixelRatio||1,2)*scale,w=Math.max(2,Math.round(innerWidth*d)),h=Math.max(2,Math.round(innerHeight*d));if(w!==W||h!==H){canvas.width=W=w;canvas.height=H=h}}
function draw(t){
 if(!ready)return;size();const port=W/H<.85,A=W/H;build(t,port);const T=D.sky??t,s=skyAt(T),c=D.cam?[0,...D.cam]:cam(t,port),fit=port?Math.max(1,.5/A):A<1.35?1.35/A:1,y=c[1]+yaw,p=Math.max(.02,Math.min(1.25,c[2]+pitch)),d=c[3]*fit,tg=[c[4],c[5],c[6]],_=0,eye=[tg[0]+Math.sin(y)*Math.cos(p)*d,tg[1]+Math.sin(p)*d,tg[2]+Math.cos(y)*Math.cos(p)*d];
 const fov=port?.62:.58,V=look(eye,tg),PR=persp(fov,A,.5,140);const ox=D.ox??0;const _ox=port?0:party?.18+.1*party.e:fly?.18*(1-Math.sin(fly.k*PI)):.26*(1-sm(sg(t,12.6,14))*(1-sm(sg(t,17.6,19.4)))),oy=D.oy??.2;PR[8]=-ox;PR[9]=-oy;const vp=mul(PR,V);
 const el=mix(.16,.95,sm(sg(T,2.8,8)))-.62*sm(sg(T,15.6,20)),az=mix(-.95,.75,sm(sg(T,2.5,17))),sun=nrm([Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)*.75+.12]),R=mix(9,20,sm(sg(t,12.6,14)))-11*sm(sg(t,18,19.6)),lt=[0,0,t>12.6&&t<19?2:0],lvp=mul(ortho(R,1,90),look([lt[0]+sun[0]*45,lt[1]+sun[1]*45,lt[2]+sun[2]*45],lt));
 // the visible disc sits behind the scene; the key light stays in front so faces read
 const skySun=nrm([Math.sin(y+PI)*1+Math.cos(y)*mix(.62,.3,sg(t,3,16)),mix(-.05,.42,sm(sg(t,3,8)))-.32*sm(sg(T,16,20)),Math.cos(y+PI)-Math.sin(y)*mix(.62,.3,sg(t,3,16))]);
 let n=0;const at={};for(const k of NAMES){const a=list[k];at[k]=n;for(let i=0;i<a.length&&n<1400;i+=6,n++){const o=n*24;inst.set(a[i],o);const q=a[i+1];inst[o+16]=q[0];inst[o+17]=q[1];inst[o+18]=q[2];inst[o+19]=a[i+2];inst[o+20]=a[i+3];inst[o+21]=a[i+4];inst[o+22]=a[i+5]}at[k+'n']=n-at[k]}
 gl.bindBuffer(gl.ARRAY_BUFFER,buf.inst);gl.bufferSubData(gl.ARRAY_BUFFER,0,inst,0,n*24);
 const all=()=>{for(const k of NAMES){if(!at[k+'n'])continue;gl.bindVertexArray(buf.vao[k].v);gl.bindBuffer(gl.ARRAY_BUFFER,buf.inst);for(let i=0;i<6;i++)gl.vertexAttribPointer(i+2,4,gl.FLOAT,false,96,at[k]*96+i*16);gl.drawArraysInstanced(gl.TRIANGLES,0,buf.vao[k].n,at[k+'n'])}};
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,null);gl.bindFramebuffer(gl.FRAMEBUFFER,shadowF);gl.viewport(0,0,SH,SH);gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(P.depth.p);gl.uniformMatrix4fv(P.depth.u.lvp,false,lvp);all();
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H);gl.clear(gl.DEPTH_BUFFER_BIT);gl.bindTexture(gl.TEXTURE_2D,shadowT);
 const th=Math.tan(fov/2),vx=[V[0],V[4],V[8]],vy=[V[1],V[5],V[9]],vz=[V[2],V[6],V[10]];
 gl.depthMask(false);gl.useProgram(P.sky.p);let u=P.sky.u;gl.uniform3fv(u.fx,vx.map(v=>v*th*A));gl.uniform3fv(u.fy,vy.map(v=>v*th));gl.uniform3fv(u.fz,vz.map((v,i)=>v+vy[i]*th*oy+vx[i]*th*A*ox));gl.uniform3fv(u.sun,skySun);gl.uniform3fv(u.top,s.top);gl.uniform3fv(u.mid,s.mid);gl.uniform3fv(u.low,s.low);gl.uniform3fv(u.sunG,s.sun.map(v=>v*sg(t,1.5,4.5)));gl.uniform1f(u.night,s.night);gl.uniform1f(u.disc,sg(t,3,4.2));gl.bindVertexArray(buf.empty);gl.drawArrays(gl.TRIANGLES,0,3);gl.depthMask(true);
 gl.useProgram(P.main.p);u=P.main.u;gl.uniformMatrix4fv(u.vp,false,vp);gl.uniformMatrix4fv(u.lvp,false,lvp);gl.uniform1f(u.nb,R/SH*5.);gl.uniform3fv(u.eye,eye);gl.uniform3fv(u.sun,sun);gl.uniform3fv(u.sunC,s.sun.map(v=>v*s.pow));gl.uniform3fv(u.sky,lerp3(s.top,s.mid,.55).map(v=>v*(s.amb+.35)+.045));gl.uniform3fv(u.gnd,s.low.map(v=>v*(s.amb+.1)+.03));gl.uniform3fv(u.fog,lerp3(s.low,s.mid,.4));gl.uniform1f(u.fogD,d*2.5+14);gl.uniform1f(u.sweep,mix(-6,12,sg(t,7.6,9.2)));gl.uniform1i(u.sh,0);gl.uniform1i(u.atlas,1);all();
 if(gn){gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false);gl.useProgram(P.glow.p);u=P.glow.u;gl.uniformMatrix4fv(u.vp,false,vp);gl.uniform3fv(u.rx,vx);gl.uniform3fv(u.ry,vy);gl.bindVertexArray(buf.gv);gl.bindBuffer(gl.ARRAY_BUFFER,buf.glow);gl.bufferSubData(gl.ARRAY_BUFFER,0,glow,0,gn*8);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,gn);gl.depthMask(true);gl.disable(gl.BLEND)}
}
// ---------- words and controls
let time=0,playing=false,touched=false,muted=true,base=0,raf=0,lastSec=-1,shown='',slow=0,fast=0,prevNow=0,dragged=false;
const chapter=t=>CUTS.reduce((a,x,i)=>t>=x?i:a,0);
function words(t){const c=chapter(t),L=T[lang],half=c===3?(t>=15?1:0):0,id=lang+c+half;let h=L.l[c];if(Array.isArray(h))h=h[half];
 if(id!==shown){shown=id;$('kicker').textContent=L.k[c];const e=$('line');e.innerHTML=h.replace('{n}','<span></span>').replace('{b}','<span></span>');e.classList.remove('in');void e.offsetWidth;e.classList.add('in');$('announcement').textContent=h.replace(/<[^>]+>/g,'').replace('{n}','17').replace('{b}','132')}
 const s=$('line').querySelector('span');if(s){const v=c===1?(gl?Math.max(1,count):17):(gl?bill:132);if(s.textContent!==String(v))s.textContent=v}$('track').firstElementChild.style.transform='scaleX('+(t/DUR).toFixed(4)+')'}
const REST=[2.6,8.4,12.1,16.6,20];function paint(){const t=still.matches?REST[chapter(time)]:time;draw(t);words(time)}
function ui(){const L=T[lang];$('play').textContent=playing?'Ⅱ '+L.pause:'▶ '+L.play;$('replay').textContent=L.replay;$('replay').hidden=!(time>=DUR);$('mute').textContent='♫ '+(muted?L.on:L.off);$('mute').setAttribute('aria-pressed',String(!muted));$('mute').hidden=!guided;$('hint').textContent=ready&&!dragged?L.hint:'';$('view').setAttribute('aria-label',L.l[4]);root.lang=lang==='zh'?'zh-Hans':lang}
const tell=m=>{if(parent!==window)parent.postMessage(m,location.origin)};
function go(t){time=Math.max(0,Math.min(DUR,t));paint()}
// lower the internal resolution if the device cannot keep up; never touch the page itself
function adapt(dt){if(dt>200)return;if(dt>27){slow++;fast=0}else if(++fast>40){slow=0;fast=0}if(slow>14&&scale>.5){scale=Math.max(.5,scale*.8);slow=0}}
function tick(now){if(!playing)return;adapt(now-prevNow);prevNow=now;yaw+=(ty-yaw)*.14;pitch+=(tp-pitch)*.14;if(!drag){ty*=.975;tp*=.975}go((now-base)/1000);const s=Math.min(19,Math.floor(time));if(s!==lastSec){lastSec=s;tell({stage:'second',value:s})}if(time>=DUR){pause();tell({stage:'spower-mochi-finished',language:lang});return}raf=requestAnimationFrame(tick)}
function pause(){if(time<DUR)window.pauseScore?.(true);playing=false;cancelAnimationFrame(raf);ui()}
function start(reset){if(document.hidden)return;if(playing)pause();if(reset||time>=DUR)go(0);touched=true;playing=true;prevNow=performance.now();base=prevNow-time*1000;raf=requestAnimationFrame(tick);window.pauseScore?.(false);ui()}
let drag=null;function settle(){if(playing||drag)return;if(Math.abs(yaw-ty)+Math.abs(pitch-tp)>.002){yaw+=(ty-yaw)*.2;pitch+=(tp-pitch)*.2;paint();requestAnimationFrame(settle)}}
canvas.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,a:ty,b:tp,m:0};canvas.setPointerCapture?.(e.pointerId)});
canvas.addEventListener('pointermove',e=>{if(!drag)return;const x=e.clientX-drag.x,y=e.clientY-drag.y;drag.m=Math.max(drag.m,Math.hypot(x,y));ty=Math.max(-2.6,Math.min(2.6,drag.a-x*.007));tp=Math.max(-.3,Math.min(.7,drag.b+(e.pointerType==='touch'?0:y*.004)));if(drag.m>8&&!dragged){dragged=true;ui()}if(!playing){yaw=ty;pitch=tp;paint()}});
const up=()=>{if(drag&&drag.m<8&&playing)hop=time;drag=null;settle()};canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',()=>{drag=null});
$('play').onclick=()=>playing?pause():start();$('replay').onclick=()=>start(true);$('mute').onclick=()=>{muted=!(window.toggleScore?.());ui()};
$('lang').value=lang;$('lang').onchange=e=>{lang=e.target.value;ui();paint();tell({stage:'spower-mochi-language',language:lang})};
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});still.addEventListener('change',()=>{ui();paint()});addEventListener('resize',()=>{if(!playing)paint()});
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();ready=false;root.classList.add('lost');ui()});
addEventListener('message',e=>{if(e.source!==parent||e.origin!==location.origin)return;if(e.data?.stage==='music-off'){muted=true;ui()}
 if(guided&&e.data?.stage==='start-muted'){const f=()=>{if(!document.hidden&&!touched&&!playing){muted=true;start()}};document.hidden?document.addEventListener('visibilitychange',f,{once:true}):f()}});
try{if(gl)setup()}catch(e){console.error(e);ready=false}
if(HUB){if(!ready){tell({stage:'hub-none'});return}
 let id=0,wake=null;const port=()=>innerWidth/innerHeight<.85;
 const pose=(a,b,k)=>{fly={from:a,to:b,k:io(k),path:null};fly.path=route(port());time=16.35+k*.9;draw(time)};
 addEventListener('message',e=>{if(e.source!==parent||e.origin!==location.origin)return;const m=e.data;if(m?.stage==='hub-stop'){cancelAnimationFrame(id);party=null;return}
  if(m?.stage==='hub-final'){cancelAnimationFrame(id);finale();return}if(m?.stage==='hub-tap'){if(party)party.taps=[...party.taps.slice(-3),{s:party.s,n:party.taps.length+1}],wake?.();return}if(m?.stage!=='hub-fly')return;cancelAnimationFrame(id);const t0=performance.now(),D=2500;prevNow=t0;let last=t0;
  (function f(n){adapt(n-last);last=n;const k=c01((n-t0)/D);pose(m.from,m.to,k);if(k<1)id=requestAnimationFrame(f);else tell({stage:'hub-done'})})(t0)});
// The last scene. Full rate for the show, gentle after it, and still after half a minute.
 const party1=(sec,taps=[])=>{party={s:sec,e:sm(c01(sec/1.9)),taps:party?.taps||taps};fly={from:3,to:4,k:1,path:null};fly.path=route(port());time=16.35+.9+Math.sin(sec*.5)*.04;draw(time)};
 function finale(){party=null;let sec=0,last=performance.now(),shown=0,rest=32;const f=n=>{const dt=Math.min(60,n-last);last=n;if(!document.hidden){sec+=dt/1000;adapt(sec<15?dt:16);if(sec<15||n-shown>32){shown=n;party1(sec)}}if(sec<rest)id=requestAnimationFrame(f);else id=0};wake=()=>{rest=sec+8;if(!id){last=performance.now();id=requestAnimationFrame(f)}};id=requestAnimationFrame(f)}
 addEventListener('resize',()=>{if(party&&!id)party1(party.s)});
 pose(0,1,0);requestAnimationFrame(()=>canvas.classList.add('on'));tell({stage:'hub-ready'});window.__hub={pose,party:s=>{cancelAnimationFrame(id);party1(s)}};return}
if(!ready){gl=null;root.classList.add('lost');if(location.protocol!=='file:'){location.replace('/mochi30.html'+location.search);return}}
ui();go(Number(q.get('second'))||0);requestAnimationFrame(()=>canvas.classList.add('on'));tell({stage:'spower-mochi-ready'});if(!guided&&q.get('hold')!=='1')start();

const PO=()=>innerWidth<innerHeight,lp=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k));
const CUT=[0,2.8,5.4,7.8,10.6,12,17];
window.__T=T=>{const P=PO();let i=0;while(i<5&&T>=CUT[i+1])i++;const u=c01((T-CUT[i])/(CUT[i+1]-CUT[i])),e=sm(u);fly=party=null;D={};let t=17.1,clock=0;
 const run=(a,b,k)=>{fly={from:a,to:b,k,path:null};fly.path=route(P)};
 if(i===0){t=16.6+u*.5;D={wide:0,sky:mix(5.2,7.5,u),light:0,cam:lp(P?[-.42,.12,13.5,-2.3,2.0,2.4]:[-.42,.10,9.6,-1.0,2.1,2.4],P?[-.16,.15,17,-1.7,2.2,2.0]:[-.2,.13,11.5,-.6,2.1,2.0],e),oy:P?.12:.1,ox:P?0:.22};clock=mix(540,630,u)}
 if(i===1){t=mix(13.55,14.45,u);D={sky:mix(9,11,u),light:0,cam:lp(P?[.16,.80,60,.2,0,.8]:[.14,.50,41,0,0,3.4],P?[.04,.84,55,.4,0,.4]:[.04,.54,38,.6,0,3.0],e),oy:P?.18:.16};clock=mix(690,760,u)}
 if(i===2){t=mix(14.45,16.5,Math.min(1,u*1.15));D={sky:mix(12,14.5,u),light:0,cam:lp(P?[.04,.84,55,.4,0,.4]:[.04,.54,38,.6,0,3.0],P?[-.10,.78,48,.2,0,0]:[-.12,.48,33,0,0,3.2],e),oy:P?.18:.16};clock=mix(860,960,u)}
 if(i===3){t=16.6+u*.6;const q=u*3,j=Math.min(2,q|0),k=io(q-j);run(j,j+1,k);const p=fly.path(k),m=Math.sin(k*PI);D={sky:mix(15.6,17.4,u),light:0,cam:[mix(.12,-.05,m),mix(P?.42:.3,P?.7:.42,m),(P?17:12)+m*(P?9:6),p[0]*(1-m*.3)+(P?.2:.4),1.3-m*.5,p[1]-(P?.6:1.4)-m*(P?0:1.2)],oy:P?.16:.12,ox:P?0:.1};clock=mix(985,1040,u)}
 if(i===4){t=17.1;run(3,4,1);party={s:-1,e:1,taps:[]};D={wide:0,sky:mix(19.6,21.6,u),light:0,cam:lp(P?[-.5,.10,15,-2.2,2.0,2.4]:[-.46,.09,10.4,-1.2,2.1,2.4],P?[-.42,.09,13.6,-2.3,1.9,2.6]:[-.40,.08,9.4,-1.3,2.0,2.6],e),oy:P?.12:.1,ox:P?0:.2};clock=mix(1076,1079.9,u)}
 if(i===5){t=17.1;const w=T-12,z=out(c01(w/1.3));run(3,4,1);party={s:w+.25,e:1,taps:[{s:.25,n:1}]};D={wide:0,sky:mix(21.6,23,c01(w/3)),light:Math.min(1,w/.16),cam:lp(P?[-.42,.09,13.6,-2.3,1.9,2.6]:[-.40,.08,9.4,-1.3,2.0,2.6],P?[-.26,.14,27,-1.0,3.3,1.9]:[-.24,.12,17.5,-.5,3.2,1.9],z).map((v,n)=>n===0?v+w*.012:n===2?v+w*.12:v),oy:P?.44:.20,ox:P?0:.2};clock=1080}
 yaw=pitch=0;draw(t);return{i,u,w:T-CUT[i],clock}};
window.__film={go,draw,get scale(){return scale},get playing(){return playing},ready:()=>ready,drag:(a,b)=>{yaw=ty=a;pitch=tp=b;paint()}};
})();
