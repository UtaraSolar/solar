/* The original theme, the New Year countdown, Chinese New Year and Raya: a moving sky behind the home page and every open tool,
   live particles over the banner, and rotating lines. Christmas has its own file (xmas26/tree.js).
   Without a real graphics chip nothing here starts, and the earlier still design stays. */
(() => {
const root = document.documentElement, theme = root.dataset.season;
if (!['original', 'countdown', 'cny', 'raya', 'merdeka', 'midautumn', 'haji', 'wesak'].includes(theme)) return;
const phone = !matchMedia('(hover:hover) and (pointer:fine)').matches || innerWidth < 760;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const lite = () => root.dataset.perf === 'lite' || calm.matches;
const malaysia = () => new Date((typeof nyNow === 'function' ? nyNow() : Date.now()) + 288e5);
const hour = () => malaysia().getUTCHours() + malaysia().getUTCMinutes() / 60;

function context(canvas, options) {
  const gl = canvas.getContext('webgl', { antialias: false, depth: false, failIfMajorPerformanceCaveat: true, ...options });
  return gl && !gl.isContextLost() ? gl : null;
}
function program(gl, vertex, fragment) {
  const p = gl.createProgram();
  for (const [kind, code] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const s = gl.createShader(kind); gl.shaderSource(s, code); gl.compileShader(s); gl.attachShader(p, s);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
  gl.useProgram(p);
  const at = {}; return Object.assign(p, { u: name => at[name] ??= gl.getUniformLocation(p, name) });
}

/* ---------- Sky ---------- */
const HEAD = 'precision mediump float;uniform vec2 S;uniform float T,D;uniform vec3 A,B,G,L,M;uniform vec2 O;';
const TAIL = 'float g=fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.5)-.5;gl_FragColor=vec4(c*D+g/160.,1.);}';
// Original: sunlight running through the page as slow currents. The colours follow the Malaysian hour.
const SUNLIGHT = HEAD + `void main(){vec2 q=gl_FragCoord.xy/S;float x=(q.x-.5)*S.x/S.y,y=q.y;vec3 c=mix(B,A,smoothstep(0.,.95,y));
 vec2 o=vec2((O.x-.5)*S.x/S.y,O.y);float d=length((vec2(x,y)-o)*vec2(.8,1.));c+=G*(.34*exp(-d*2.5)+.16*exp(-d*7.));
 for(int n=0;n<6;n++){float i=float(n);
  float r=.10+.145*i+.105*sin(x*1.45+T*(.11+.017*i)+i*1.9)+.05*sin(x*3.4-T*(.15+.01*i)+i*2.6);
  float w=.006+.026*abs(sin(x*.8+T*.06+i*1.3)),k=(y-r)/w;
  float run=.35+.65*pow(.5+.5*sin(x*1.25-T*(.34+.05*i)+i*2.1),2.);
  c+=mix(L,M,fract(i*.41))*(exp(-k*k)*.30+exp(-abs(k)*.30)*.085)*run*(.55+.45*y);}
 ` + TAIL;
// Countdown: a midnight sky with gold and rose lights drifting up through it.
const MIDNIGHT = HEAD + `float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){vec2 q=gl_FragCoord.xy/S;float a=S.x/S.y,x=q.x*a,y=q.y;vec3 c=mix(B,A,smoothstep(0.,.9,y));
 float s=sin(x*1.1+T*.05)*.5+sin(x*2.3-T*.07)*.25;c+=G*.30*exp(-pow((y-.62-s*.16)*3.2,2.));c+=M*.13*exp(-pow((y-.22+s*.12)*4.,2.));
 for(int n=0;n<3;n++){float i=float(n),z=2.4+i*1.7;vec2 p=vec2(x+sin(T*.05+i)*.10+i*.37,y-T*(.012+.007*i))*z,id=floor(p),f=fract(p)-.5;
  float e=h(id+i*17.);vec2 j=(vec2(h(id+3.1),h(id+7.7))-.5)*.5;float r=.10+.17*h(id+1.3),d=length(f-j);
  float disc=smoothstep(r,r*.72,d)*(.55+.45*smoothstep(r*.45,r,d));float tw=.45+.55*sin(T*(.35+.5*e)+e*40.);
  c+=mix(L,M,step(.62,h(id+5.5)))*disc*step(.52,e)*max(tw,0.)*(.17-.035*i);}
 ` + TAIL;
// Chinese New Year: dark red silk, its folds catching gold light.
const SILK = HEAD + `void main(){vec2 q=gl_FragCoord.xy/S;float x=q.x*S.x/S.y,y=q.y;vec3 c=mix(B,A,smoothstep(0.,1.,y));
 float w=x*.9+.55*sin(y*2.1+T*.09)+.32*sin(x*1.3-y*1.7+T*.07),f=0.,shine=0.;
 for(int n=0;n<4;n++){float i=float(n);float v=sin(w*(1.7+i*1.15)+y*(2.2-i*.7)+T*(.12+.03*i)+i*1.8);f+=pow(.5+.5*v,3.)*(.42-.07*i);shine+=pow(.5+.5*v,26.)*(.36-.05*i);}
 c+=G*f*.34;c+=mix(M,L,.5+.5*sin(w*1.3+T*.05))*shine*.30*(.35+.65*y);
 ` + TAIL;
// Raya: an emerald night with an eight-pointed star lattice, lit as light passes over it.
const LATTICE = HEAD + `float star(vec2 p){p=abs(p);return min(max(p.x,p.y),(p.x+p.y)*.7071);}
void main(){vec2 q=gl_FragCoord.xy/S;float x=q.x*S.x/S.y,y=q.y;vec3 c=mix(B,A,smoothstep(0.,.95,y));
 c+=G*.30*exp(-pow((y-.30-.07*sin(x*1.4+T*.08))*3.,2.));
 vec2 p=vec2(x+T*.006,y+T*.004)*3.1,a=fract(p)-.5,b=fract(p+.5)-.5;float d=star(a),e=star(b);
 float line=exp(-pow((d-.355)*34.,2.))+.75*exp(-pow((d-.225)*38.,2.))+.55*exp(-pow((e-.145)*40.,2.));
 float pass=pow(.5+.5*sin(x*1.5+y*1.1-T*.24),4.)+.7*pow(.5+.5*sin(x*.9-y*1.7+T*.17+2.),5.);
 c+=mix(L,M,.5+.5*sin(x*1.1+T*.1))*line*(.035+.30*pass);c+=G*pass*.10;
 ` + TAIL;
// National Day: long ribbons of red, white and blue light rolling through a night sky.
const RIBBONS = HEAD + `void main(){vec2 q=gl_FragCoord.xy/S;float x=q.x*S.x/S.y,y=q.y;vec3 c=mix(B,A,smoothstep(0.,.8,y));c+=G*.20*exp(-pow((y-.02)*2.6,2.));
 for(int n=0;n<5;n++){float i=float(n);float r=.16+.17*i+.10*sin(x*1.25-T*(.13+.02*i)+i*1.7)+.045*sin(x*2.9-T*.21+i*2.3),w=.030+.030*(.5+.5*sin(x*.9-T*.09+i*2.));
  float k=(y-r)/w,fold=.35+.65*pow(.5+.5*cos(x*2.5-T*(.26+.03*i)+i*1.7),2.);vec3 tone=n==0||n==3?L:n==1||n==4?M:vec3(1.,.95,.92);
  c+=tone*(exp(-k*k)*.12+exp(-pow((k-1.)*3.4,2.))*.20)*fold*(.55+.45*y);}
 ` + TAIL;
// Mid-Autumn: moonlight behind slow bands of cloud, their edges lit.
const MOONMIST = HEAD + `void main(){vec2 q=gl_FragCoord.xy/S;float a=S.x/S.y,x=q.x*a,y=q.y;vec3 c=mix(B,A,smoothstep(0.,.95,y));
 float d=length((vec2(x,y)-vec2(a*.80,.90))*vec2(.85,1.));c+=L*(.20*exp(-d*2.3)+.13*exp(-d*6.));
 for(int n=0;n<4;n++){float i=float(n);float s=T*(.020+.007*i),r=.14+.21*i+.050*sin(x*1.7+s*3.+i*2.1)+.032*sin(x*3.9-s*4.+i)+.016*sin(x*8.3+s*5.+i*4.);
  float e=(y-r)/.115,body=smoothstep(1.,.0,abs(e))*(.5+.5*sin(x*1.1-s*6.+i*1.9)),rim=exp(-pow((e-.30)*5.,2.));
  float near=.30+.95*exp(-d*1.5);c+=mix(G,M,.5+.5*sin(i*2.))*max(body,0.)*.12;c+=mix(M,L,near*.8)*rim*(.5+.5*sin(x*1.1-s*6.+i*1.9))*.17*near;}
 ` + TAIL;
// Hari Raya Haji: dunes under a clear night, their crests catching the first light.
const DUNES = HEAD + `void main(){vec2 q=gl_FragCoord.xy/S;float a=S.x/S.y,x=q.x*a,y=q.y;vec3 c=mix(B,A,smoothstep(.10,.95,y));c+=G*.26*exp(-pow((y-.16)*3.4,2.))*(.6+.4*sin(x*.6+T*.03));
 for(int n=0;n<5;n++){float i=float(n);float s=T*(.012+.006*i),r=.56-.125*i+.060*sin(x*(1.1+.25*i)+s+i*2.3)+.022*sin(x*(3.1+.5*i)-s*1.6+i*4.1);
  float d=r-y,body=smoothstep(0.,.012,d),shade=exp(-max(d,0.)*(9.+2.*i));c=mix(c,mix(A,B,.35+.10*i)*(.85+.10*i),body*.62);
  c+=mix(L,G,.25*i)*shade*body*.20*(.35+.65*pow(.5+.5*sin(x*1.7-s*4.+i*1.9),2.));}
 ` + TAIL;
// Wesak: rings spreading over still water, with moonlight and a breath of lotus pink.
const RIPPLES = HEAD + `float ring(vec2 p,vec2 o,float t){float d=length((p-o)*vec2(1.,1.9)),r=t*.62;return exp(-pow((d-r)*26.,2.))*(1.-t)*smoothstep(0.,.10,t)+.5*exp(-pow((d-r*.72)*30.,2.))*(1.-t)*smoothstep(0.,.2,t);}
void main(){vec2 q=gl_FragCoord.xy/S;float a=S.x/S.y;vec2 p=vec2(q.x*a,q.y);float y=q.y;vec3 c=mix(B,A,smoothstep(0.,.95,y));
 float m=length((p-vec2(a*.70,.92))*vec2(.8,1.));c+=L*(.15*exp(-m*2.4)+.10*exp(-m*6.5));c+=G*.16*exp(-pow((y-.30)*2.3,2.))*(.6+.4*sin(p.x*.9-T*.05));
 for(int n=0;n<6;n++){float i=float(n),t=fract(T*.050+i*.1667),k=floor(T*.050+i*.1667);vec2 o=vec2(a*fract(sin((k+i*7.3)*91.7)*437.5),.08+.42*fract(sin((k+i*3.1)*47.3)*913.1));c+=mix(M,L,fract(i*.37))*ring(p,o,t)*.30;}
 float w=sin(p.x*7.+sin(y*24.-T*.35)*1.2+T*.18)*sin(y*38.-T*.55+p.x*1.7);c+=M*smoothstep(.72,1.,w)*.075*(1.-smoothstep(.10,.62,y));
 ` + TAIL;
const hex = v => [1, 3, 5].map(i => parseInt(v.slice(i, i + 2), 16) / 255);
// hour, upper sky, lower sky, sun glow, first current, second current
const DAY = [[0, '#070c18', '#0f1a2c', '#5f74b8', '#4a78b8', '#7a6fc0'], [5.6, '#0a1020', '#161f34', '#6a70b4', '#5a7dba', '#a0709c'], [6.8, '#141a30', '#3a2434', '#ff8a5e', '#ff9d6a', '#e06f8e'],
  [8.6, '#0e1e31', '#173447', '#ffbf7a', '#ffc36e', '#5cb4dc'], [12, '#0b2036', '#12405a', '#ffd98a', '#ffd070', '#45b8ea'], [16.4, '#0f1f35', '#1d3a50', '#ffc775', '#ffbe62', '#56a9dc'],
  [18.4, '#1b1631', '#46233a', '#ff7350', '#ff9156', '#c060a8'], [19.6, '#120f26', '#241a36', '#b4688e', '#d0808a', '#7a66b8'], [21, '#080d1a', '#101b2e', '#5f74b8', '#4f7ebc', '#8a70bc'], [24, '#070c18', '#0f1a2c', '#5f74b8', '#4a78b8', '#7a6fc0']].map(([h, ...c]) => [h, ...c.map(hex)]);
// 31 December: the last day of the year runs from morning to its last dusk, then into the countdown night.
const EVE = [[0, '#0a0d2a', '#23123f', '#6a3fb0', '#ffc765', '#ff7f9e'], [5.6, '#0a0d2a', '#23123f', '#6a3fb0', '#ffc765', '#ff7f9e'], [7.4, '#141a3c', '#43274a', '#ff8a5e', '#ffb56a', '#ff7f9e'], [12, '#121c44', '#2f2a5c', '#ffb56a', '#ffc765', '#c58aff'], [17, '#161a44', '#4a2850', '#ff9a5e', '#ffc765', '#ff7f9e'], [18.9, '#1a1440', '#5e2446', '#ff6a4a', '#ffa45c', '#e8609a'], [21, '#0a0d2a', '#23123f', '#6a3fb0', '#ffc765', '#ff7f9e'], [24, '#0a0d2a', '#23123f', '#6a3fb0', '#ffc765', '#ff7f9e']].map(([h, ...c]) => [h, ...c.map(hex)]);
const FIXED = Object.fromEntries(Object.entries({ countdown: ['#0a0d2a', '#23123f', '#6a3fb0', '#ffc765', '#ff7f9e'], cny: ['#24070f', '#430d17', '#b3262e', '#ffc267', '#ff6a4a'], raya: ['#031a22', '#07362f', '#0f7a5c', '#ffd98a', '#63e0b0'], merdeka: ['#080e30', '#24123c', '#c22a40', '#ff6a6e', '#6f92ff'], midautumn: ['#0a1236', '#1f2354', '#8f86d8', '#ffe2a0', '#a9c4ff'], haji: ['#06182a', '#123c50', '#e0955a', '#ffcf92', '#6fb6c8'], wesak: ['#170c30', '#3f2462', '#d07aa8', '#ffe0b4', '#c79aff'] }).map(([k, v]) => [k, v.map(hex)]));
const weekday = () => typeof weekMoment === 'function' ? weekMoment() : null;
const WEEK = Object.fromEntries(Object.entries({ sat: ['#1a1c34', '#4a2c30', '#ff9a4f', '#ffc765', '#ff8a6a'], off: ['#1c1436', '#4c2140', '#ff6f6a', '#ffb072', '#c86ad0'], rest: ['#0c2230', '#1d4048', '#58b8a4', '#bfe6b0', '#7fa8e0'], mon: ['#0c1c38', '#183a5c', '#3fb0e0', '#ffd98a', '#58d8c4'] }).map(([k, v]) => [k, v.map(hex)]));
function colours() {
  if (theme === 'countdown') { const h = window.SpowerNewYear?.eve() ?? -1; if (h > 5.6 && h < 21) return blend(EVE, h); return FIXED.countdown; }
  if (theme !== 'original') return FIXED[theme];
  // Saturday, Sunday and Monday have a light of their own, laid over the hour's colours.
  const base = blend(DAY, hour()), week = WEEK[weekday()]; return week ? base.map((c, n) => c.map((v, k) => v + (week[n][k] - v) * (n < 2 ? .34 : .55))) : base;
}
function blend(DAY, h) {
  const i = DAY.findIndex(k => k[0] > h), a = DAY[i - 1], b = DAY[i], f = (h - a[0]) / (b[0] - a[0]);
  return [1, 2, 3, 4, 5].map(n => a[n].map((v, k) => v + (b[n][k] - v) * f));
}
function sky(canvas, wide, view = window) {
  const gl = context(canvas, { alpha: false, powerPreference: 'low-power' });
  const p = gl && program(gl, 'attribute vec2 P;void main(){gl_Position=vec4(P,0.,1.);}', { original: SUNLIGHT, countdown: MIDNIGHT, cny: SILK, raya: LATTICE, merdeka: RIBBONS, midautumn: MOONMIST, haji: DUNES, wesak: RIPPLES }[theme]);
  if (!p) return null;
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const i = gl.getAttribLocation(p, 'P'); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 2, gl.FLOAT, false, 0, 0);
  let tinted = -1e9;
  return (time, dim) => {
    const h = Math.max(1, Math.round(wide * view.innerHeight / (view.innerWidth || 1)));
    if (canvas.width !== wide || canvas.height !== h) { canvas.width = wide; canvas.height = h; gl.viewport(0, 0, wide, h); }
    if (time - tinted > 30) {
      tinted = time; colours().forEach((c, n) => gl.uniform3fv(p.u('ABGLM'[n]), c));
      const day = Math.max(0, Math.min(1, (hour() - 6.4) / 13.1)); gl.uniform2f(p.u('O'), .18 + day * .66, .72 + .26 * Math.sin(day * Math.PI));
    }
    gl.uniform2f(p.u('S'), wide, h); gl.uniform1f(p.u('T'), time); gl.uniform1f(p.u('D'), dim); gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}
const clock = () => performance.now() / 1000 % 3600 + 40;

/* ---------- Banner particles ---------- */
// Coordinates are fractions of the banner, y downwards.
const COMMON = 'precision highp float;attribute vec4 R;attribute vec4 K;uniform vec2 V;uniform float T,Q;varying vec4 C;varying float E;float h(float n){return fract(sin(n*127.1)*43758.5453);}void put(vec2 p,float px,vec3 c,float b){float s=px*Q,m=max(s,1.5);b*=(s*s)/(m*m);gl_PointSize=min(m,300.);gl_Position=b<.004?vec4(9.):vec4(p.x*2.-1.,1.-p.y*2.,0.,1.);C=vec4(c,b);}';
// Light leaves the sun, lands on the panels and runs along them as current. After dark the stored power keeps flowing.
const PANELS = COMMON + `uniform vec3 U;uniform vec2 a0,a1,a2,a3;uniform float N;uniform vec3 W,X;
vec2 at(float u,float v){return mix(mix(a0,a1,u),mix(a3,a2,u),v);}
void main(){E=0.;float k=K.x;
 if(k<.5){float life=2.9+R.x*1.6,t=fract(T/life+R.y),g=R.z*6.2832;vec2 s=U.xy+vec2(cos(g),sin(g)*V.x/V.y)*U.z*(.75+.2*R.w),e=at(.04+.92*h(R.w*91.+floor(T/life+R.y)),.06+.86*R.x);
  float f=clamp(t/.86,0.,1.);vec2 p=mix(s,e,f*f*(1.6-.6*f));p.x+=sin(f*3.1416)*(R.z-.5)*.05;p.y-=sin(f*3.1416)*.05*R.x;
  float hit=smoothstep(.84,.88,t)*(1.-smoothstep(.88,1.,t));if(t>.86)p=e;put(p,mix(2.4,3.6,R.w)+hit*13.,mix(W,vec3(1.),hit*.6),(smoothstep(0.,.12,t)*(1.-smoothstep(.95,1.,t))*(.75-.5*step(.86,t))+hit*.5)*(1.-N));}
 else if(k<1.5){float v=(floor(R.x*6.)+.5)/6.,u=fract(R.y+T*(.085+.02*floor(R.x*6.)/6.)),z=.5+.5*sin(u*18.-T*2.2+v*9.);put(at(1.-u,v),2.2+2.2*R.z,mix(X,W,R.w*.45),(.22+.78*z*z)*smoothstep(0.,.05,u)*smoothstep(1.,.93,u)*mix(.9,.75,N));}
 else if(k<2.5){float g=R.x*6.2832+T*(.10+.14*R.y),r=U.z*(1.02+.5*R.z*R.z+.05*sin(T*1.3+R.w*30.));put(U.xy+vec2(cos(g),sin(g)*V.x/V.y)*r,2.+2.8*R.w,W,(.62-.45*R.z)*(.6+.4*sin(T*2.+R.w*50.))*mix(1.,.45,N));}
 else{float u=fract(R.y+T*.07);vec2 e=at(0.,.96);vec2 p=vec2(mix(e.x,e.x-.30,u),e.y+.03+.035*sin(u*7.+T*.5+R.x*.7)+(R.z-.5)*.018);put(p,2.+2.2*R.w,mix(X,W,u),.62*smoothstep(0.,.08,u)*(1.-smoothstep(.55,1.,u)));}
}`;
// Rockets climb from the skyline and open; every burst takes a new place, size and colour.
const FIREWORKS = COMMON + `uniform vec4 I;uniform float F,Z;
vec3 tint(float n){return n<.25?vec3(1.,.80,.40):n<.45?vec3(.50,.88,1.):n<.65?vec3(1.,.50,.58):n<.83?vec3(.76,.60,1.):vec3(1.,.95,.85);}
void main(){E=0.;float k=K.x;
 if(k<.5){float P=5.6,off=K.y*P/7.,n=floor((T+off)/P),t=mod(T+off,P),s=K.y*13.+n*7.;
  vec2 c=vec2(.66+.31*fract(h(s)*.45+K.y*.381966),.15+.20*h(s+1.));float R0=(.19+.13*h(s+2.)),up=.95;vec3 col=tint(h(s+3.)),two=tint(h(s+4.));vec2 p;float b,z;if(K.y>Z-.5){gl_PointSize=1.;gl_Position=vec4(9.);C=vec4(0.);return;}
  if(t<up){float d=t-R.x*.34;float f=clamp(d/up,0.,1.);f=1.-(1.-f)*(1.-f);p=vec2(c.x+(1.-f)*.03*(h(s+5.)-.5)+(R.y-.5)*.006*R.x*4.,mix(.74,c.y,f)+R.x*R.x*.05);b=step(R.z,.22)*step(0.,d)*(1.-R.x)*.95;z=2.6;col=vec3(1.,.84,.55);}
  else{float d=max(t-up-R.x*.13,0.),e=1.-exp(-d*2.7);vec3 dir=normalize(K.zwy*vec3(1.,1.,0.)+vec3(0.,0.,(R.w-.5)*2.));float shell=step(.70,R.y);
   p=c+vec2(dir.x*I.w,dir.y)*R0*e*mix(1.,.52,shell)+vec2(0.,.055*d*d);b=(1.-smoothstep(1.1+R.z*.5,2.7+R.z,d))*(1.-.55*R.x);b*=mix(1.,.45+.55*sin(T*34.+R.w*90.),smoothstep(1.,1.7,d));col=mix(mix(vec3(1.),col,smoothstep(0.,.35,d)),two,shell);z=4.5-1.7*R.x+2.*exp(-d*6.);b*=1.55;if(R.z>.985){z+=34.*exp(-d*7.);b=max(b,.4*exp(-d*5.));p=c;}b*=step(0.,t-up);}
  if(F>.5){p.y=1.53-p.y;p.x+=sin(p.y*90.+T*3.)*.004;b*=.26*step(.775,p.y)*step(.95,I.z);}
  p.x=I.x+p.x*I.y;p.y*=I.z;put(p,z*mix(.7,1.,I.z),col,b);}
 else{float w=.5+.5*sin(K.z*26.-T*1.7),j=h(R.x+floor(T*.7+R.y));vec2 p=K.zw+(R.zw-.5)*vec2(.0052,.018);put(vec2(I.x+p.x*I.y,p.y*I.z),I.z<.95?0.:2.+2.*R.y+3.*step(.965,j),mix(vec3(1.,.72,.32),vec3(1.,.97,.86),w*.75),F>.5?0.:.42+.58*w);}
}`;
// A dragon of gold light crosses above the shophouses; blossoms fall and the lanterns breathe. I = artwork frame.
const DRAGON = COMMON + `uniform vec4 I;
vec2 way(float s){return vec2(.33+s,.225+.075*sin(s*14.-T*.55)+.022*sin(s*27.+T*.4));}
void frame(float s,out vec2 p,out vec2 n,out vec2 t){p=way(s);vec2 q=way(s+.004)-p;t=normalize(vec2(q.x/I.w,q.y));n=vec2(-t.y,t.x);}
vec2 off(vec2 v){return vec2(v.x*I.w,v.y);}
void main(){E=0.;float k=K.x,run=mod(T,15.)/15.,head=run*1.55-.05;vec2 p,n,t;vec3 gold=vec3(1.,.76,.32),fire=vec3(1.,.42,.22);float z=2.4,b=0.;vec3 c=gold;
 if(k<.5){float u=K.y,s=head-u*.46;frame(s,p,n,t);float w=.046*smoothstep(0.,.07,u+.035)*pow(1.-u,.6)+.002,a=K.z*6.2832;p+=off(n*sin(a)*w);float lit=.5+.5*cos(a+.7),scale=.5+.5*sin(u*150.+cos(a)*2.4);
  b=(.30+.70*lit)*(.45+.55*scale)*1.35;c=mix(fire,mix(gold,vec3(1.,.95,.75),scale*lit),.35+.65*lit);z=2.7+1.5*R.x;}
 else if(k<1.5){float u=K.y,s=head-u*.46;frame(s,p,n,t);float w=.046*pow(1.-u,.6),h1=fract(u*30.);p-=off(n*w*(1.+.75*(1.-h1)*R.x)+t*(-.010*h1));b=.95*(1.-.5*u);c=mix(fire,gold,R.x);z=2.2+R.y;}
 else if(k<2.5){frame(head+.004,p,n,t);vec2 v=K.yz;v.y+=step(14.,abs(v.x))*sin(T*3.2+v.x*.22)*1.6;p+=off((t*v.x+n*v.y)*.0052);b=1.35;c=mix(gold,vec3(1.,.96,.8),R.x);z=2.8+1.3*R.y;if(K.w>.5){c=vec3(1.,1.,.92);z=11.;b=1.8;}if(K.w<-.5){b=.24;c=mix(fire,gold,.30+.4*R.x);}}
 else if(k<3.5){float life=fract(T*.35+R.x),born=head-R.y*.46-life*.05;frame(born,p,n,t);p+=vec2((R.z-.5)*.03,life*life*.20+(R.w-.5)*.03);b=(1.-life)*.75*step(.02,life);c=mix(gold,fire,life);z=1.8+1.8*R.z;}
 else if(k<4.5){float f=fract(T*(.045+.035*R.x)+R.y);p=vec2(.80+.24*R.z-f*(.10+.16*R.w)+.018*sin(f*17.+R.x*20.),.02+f*1.02);b=.85*smoothstep(0.,.06,f)*(1.-smoothstep(.85,1.,f));c=mix(vec3(1.,.56,.68),vec3(1.,.84,.88),R.w);z=3.2+2.6*abs(sin(T*1.6+R.x*30.));}
 else{p=K.yz;b=.13+.07*sin(T*1.5+K.w*2.1)+.03*sin(T*5.3+K.w);c=vec3(1.,.50,.20);z=74.;}
 if(k<3.5)b*=smoothstep(.40,.53,p.x);p.x=I.x+p.x*I.y;p.y*=I.z;put(p,z*mix(.7,1.,I.z),c,b);}`;
// Moonlight drifts down to the roof panels; fireflies over the paddy, embers from the oil lamps.
const MOONLIGHT = COMMON + `uniform vec4 I;
void main(){E=0.;float k=K.x;vec2 p;vec3 c;float b=0.,z=2.4;vec2 moon=vec2(.678,.242);
 if(k<.5){float L=5.+R.x*3.,t=fract(T/L+R.y),g=R.z*6.2832,q=h(R.w*91.+floor(T/L+R.y));vec2 s=moon+vec2(cos(g)*.036,sin(g)*.124),e=vec2(mix(.778,.862,q)-.018*R.x,mix(.495,.595,R.x));float f=clamp(t/.88,0.,1.);
  p=mix(s,e,f*f*(1.5-.5*f));p.x+=sin(f*6.+R.z*9.)*.016*(1.-f)+sin(f*3.1416)*(R.z-.35)*.05;float hit=smoothstep(.86,.89,t)*(1.-smoothstep(.89,1.,t));if(t>.88)p=e;
  c=mix(vec3(1.,.90,.62),vec3(.75,1.,.88),R.w*.6);b=smoothstep(0.,.1,t)*(1.-smoothstep(.95,1.,t))*(.85-.6*step(.88,t))+hit*.7;z=mix(2.2,3.6,R.w)+hit*11.;}
 else if(k<1.5){float a=T*(.12+.12*R.x)+R.y*40.;vec2 o=vec2(.40+.58*R.z,.50+.40*R.w);p=o+vec2(sin(a)*.030+sin(a*2.3+R.x*7.)*.012,cos(a*1.3)*.055);float blink=pow(.5+.5*sin(T*1.7+R.z*5.+R.x*1.4),5.);b=.10+1.3*blink;c=mix(vec3(.75,1.,.40),vec3(1.,.92,.45),R.x);z=4.5+7.*blink;if(I.z<.95)b*=smoothstep(.72,.58,p.y);}
 else if(k<2.5){float f=fract(T*(.30+.25*R.x)+R.y);p=K.yz+vec2((R.z-.5)*.010+.010*sin(f*7.+R.x*20.+T)*f,-f*(.10+.14*R.w));b=(1.-f)*(1.-f)*1.1;c=mix(vec3(1.,.86,.46),vec3(1.,.42,.16),f);z=3.6-2.*f;}
 else if(k<3.5){float g=R.x*6.2832+T*(.03+.05*R.y),d=1.05+.75*R.z*R.z;p=moon+vec2(cos(g)*.036,sin(g)*.124)*d;b=(.55-.38*R.z)*(.55+.45*sin(T*1.4+R.w*50.));c=vec3(1.,.91,.66);z=2.+2.2*R.w;}
 else if(k<4.5){p=K.yz;b=K.w*(.8+.2*sin(T*1.9+p.x*40.));c=K.y>.72&&K.y<.725?vec3(1.,.95,.78):vec3(1.,.60,.22);z=K.y>.72&&K.y<.725?26.+8.*sin(T*2.3):46.;}
 else{float v=(floor(R.x*4.)+.5)/4.,u=fract(R.y+T*.10);p=vec2(mix(.779,.871,u)-.018*v,mix(.487,.605,v));float q=.5+.5*sin(u*16.-T*2.4+v*8.);b=(.2+.7*q*q)*smoothstep(0.,.08,u)*smoothstep(1.,.92,u);c=mix(vec3(.45,1.,.86),vec3(1.,.88,.5),R.z);z=2.+1.4*R.w;}
 p.x=I.x+p.x*I.y;p.y*=I.z;put(p,z*mix(.7,1.,I.z),c,b);}`;
// The Jalur Gemilang in points of light, waving from the flagpole; lights in the towers and quiet fireworks behind them.
const FLAG = COMMON + `uniform vec4 I;
void main(){E=0.;float k=K.x;vec2 p;vec3 c;float b=0.,z=2.4;vec2 F=vec2(.7752,.131),D=vec2(.1733,.300);
 if(k<.5){float u=K.y,v=K.z,ph=u*7.2-T*2.5+v*.35;p=F+vec2(u*D.x*(1.-.03*sin(ph)),v*D.y+(sin(ph)*.034+.012*sin(ph*1.9+1.))*pow(u,.65)+u*.012);
  float lit=.74+.34*cos(ph+.6)*smoothstep(0.,.25,u);float row=floor(v*14.);c=mod(row,2.)<.5?vec3(1.,.13,.18):vec3(1.,.97,.93);b=mod(row,2.)<.5?1.5:1.25;
  if(u<.5&&row<8.){c=vec3(.12,.22,.95);b=1.35;vec2 q=vec2(u*2.,v)-vec2(.40,.2857);float moon=step(length(q),.221)*step(.190,length(q-vec2(.055,0.)));vec2 s=vec2(u*2.,v)-vec2(.62,.2857);float g=atan(s.x,s.y),ray=step(length(s),.128+.050*cos(g*14.));if(max(moon,ray)>.5){c=vec3(1.,.82,.10);b=1.9;}}
  b*=lit*(.90+.10*sin(T*3.+R.x*40.));z=4.3;}
 else if(k<1.5){float f=fract(T*(.10+.10*R.x)+R.y),v=R.z;float ph=7.2-T*2.5+v*.35;p=F+vec2(D.x*(1.+f*.42),v*D.y+(sin(ph)*.034)+.012+f*(R.w-.5)*.20+.015*sin(f*9.+R.x*20.));b=(1.-f)*(1.-f)*smoothstep(0.,.05,f);c=R.x<.4?vec3(1.,.30,.32):R.x<.7?vec3(1.,.96,.9):vec3(1.,.82,.3);z=2.+2.2*R.w;}
 else if(k<2.5){float tw=.5+.5*sin(T*(1.+2.*R.x)+R.y*40.);p=K.yz;b=(.25+.75*tw*tw);c=mix(vec3(1.,.86,.55),vec3(.80,.90,1.),R.w);z=2.+1.6*R.z;if(K.w>.5){z=15.;b=.45+.45*sin(T*2.+K.y*30.);c=vec3(.86,.93,1.);}}
 else if(k<3.5){float P=6.3,off=K.y*P/3.,n=floor((T+off)/P),t=mod(T+off,P),s=K.y*13.+n*7.;vec2 o=vec2(.525+.14*fract(h(s)+K.y*.381966),.10+.16*h(s+1.));float d=max(t-R.x*.12,0.),e=1.-exp(-d*2.5);vec2 dir=normalize(vec3(K.zw,(R.w-.5)*2.)).xy;p=o+vec2(dir.x*I.w,dir.y)*(.12+.07*h(s+2.))*e+vec2(0.,.045*d*d);
  float q=h(s+3.);c=mix(vec3(1.),q<.34?vec3(1.,.28,.32):q<.67?vec3(.55,.68,1.):vec3(1.,.82,.36),smoothstep(0.,.3,d));b=(1.-smoothstep(.9+R.z*.5,2.4+R.z,d))*(1.-.5*R.x)*.85;z=3.4-1.4*R.x+2.*exp(-d*6.);}
 else{float v=(floor(R.x*3.)+.5)/3.,u=fract(R.y+T*.10);p=vec2(mix(.843,.931,u)-.0142*v,mix(.667,.757,v));float q=.5+.5*sin(u*16.-T*2.4+v*8.);b=(.2+.7*q*q)*smoothstep(0.,.08,u)*smoothstep(1.,.92,u);c=mix(vec3(.45,.86,1.),vec3(1.,.88,.5),R.z);z=2.+1.4*R.w;}
 p.x=I.x+p.x*I.y;p.y*=I.z;put(p,z*mix(.7,1.,I.z),c,b);}`;
// A rabbit of light hops along the lake and leaps into the moon; osmanthus falls, sky lanterns climb, moonlight reaches the roof.
const JADE = COMMON + `uniform vec4 I;
void main(){E=0.;float k=K.x;vec2 p;vec3 c;float b=0.,z=2.4;vec2 moon=vec2(.6933,.323),rim=vec2(.06,.2077);float run=mod(T,15.);
 float hop=clamp(run/4.4,0.,1.)*4.,fly=clamp((run-4.4)/1.9,0.,1.),land=run-6.3;vec2 at=vec2(mix(.470,.590,hop/4.),.795-.085*abs(sin(hop*3.1416)));float tilt=.40*cos(fract(hop)*3.1416)*step(hop,3.999),size=1.;
 if(fly>0.){vec2 a=vec2(.590,.795),m=vec2(.600,.20);at=mix(mix(a,m,fly),mix(m,moon,fly),fly);tilt=mix(1.0,-.2,fly);size=mix(1.,.42,fly*fly);}
 if(k<.5){vec2 v=K.yz*size*.0044;float s=sin(tilt),o=cos(tilt);v=vec2(v.x*o+v.y*s,-v.x*s+v.y*o);p=at+vec2(v.x*I.w,v.y);b=(.70+.30*sin(T*3.+R.x*30.))*smoothstep(0.,.5,run)*(1.-smoothstep(.86,1.,fly));c=mix(vec3(1.,.90,.62),vec3(1.),R.y*.7);z=2.6+1.1*R.z;if(K.w>.5){b*=.34;z=3.2;}}
 else if(k<1.5){float life=fract(T*.55+R.x),back=run-life*1.4*R.w;float hp=clamp(back/4.4,0.,1.)*4.,f=clamp((back-4.4)/1.9,0.,1.);vec2 q=vec2(mix(.470,.590,hp/4.),.795-.085*abs(sin(hp*3.1416)));if(f>0.){vec2 a=vec2(.590,.795),m=vec2(.600,.20);q=mix(mix(a,m,f),mix(m,moon,f),f);}
  p=q+vec2((R.y-.5)*.020,(R.z-.5)*.05+life*.06);b=(1.-life)*.7*step(0.,back)*step(run,6.6);c=mix(vec3(1.,.92,.6),vec3(1.,.70,.35),life);z=1.8+1.8*R.z;}
 else if(k<2.5){float g=R.x*6.2832+T*(.04+.05*R.y),wave=step(0.,land)*exp(-max(land,0.)*.9),d=1.03+.60*R.z*R.z+wave*(.25+1.1*R.w)*min(max(land,0.)*1.6,1.);p=moon+vec2(cos(g)*rim.x,sin(g)*rim.y)*d;b=(.50-.32*R.z)*(.55+.45*sin(T*1.4+R.w*50.))+wave*.9*R.w;c=vec3(1.,.90,.62);z=2.+2.2*R.w+wave*2.;}
 else if(k<3.5){float f=fract(T*(.035+.03*R.x)+R.y);p=vec2(.955+.05*R.z-f*(.10+.22*R.w)+.016*sin(f*19.+R.x*20.),.20+.22*R.z+f*.85);b=.95*smoothstep(0.,.06,f)*(1.-smoothstep(.82,1.,f));c=mix(vec3(1.,.74,.24),vec3(1.,.90,.55),R.w);z=3.+2.2*abs(sin(T*1.7+R.x*30.));}
 else if(k<4.5){float f=fract(T*.018*(1.+.5*R.x)+K.y);p=vec2(K.z+.020*sin(T*.22+K.y*30.)+f*.03,.80-f*.86);float s=mix(1.,.45,f);float in1=smoothstep(0.,.10,f)*(1.-smoothstep(.85,1.,f));if(K.w<.5){z=24.*s;b=.42*in1;c=vec3(1.,.56,.20);}else{p+=vec2((R.z-.5)*.010,(R.w-.5)*.052)*s;b=.62*in1;c=mix(vec3(1.,.50,.18),vec3(1.,.90,.55),R.w);z=3.;}}
 else if(k<5.5){float L=6.+R.x*3.,t=fract(T/L+R.y),g=R.z*6.2832,q=h(R.w*91.+floor(T/L+R.y));vec2 s=moon+vec2(cos(g)*rim.x,sin(g)*rim.y),e=vec2(mix(.846,.930,q)-.010*R.x,mix(.628,.700,R.x));float f=clamp(t/.88,0.,1.);p=mix(s,e,f*f*(1.5-.5*f));p.x+=sin(f*6.+R.z*9.)*.014*(1.-f);p.y-=sin(f*3.1416)*.05*R.x;float hit=smoothstep(.86,.89,t)*(1.-smoothstep(.89,1.,t));if(t>.88)p=e;c=mix(vec3(1.,.92,.68),vec3(.78,.88,1.),R.w*.6);b=smoothstep(0.,.1,t)*(1.-smoothstep(.95,1.,t))*(.78-.55*step(.88,t))+hit*.65;z=mix(2.,3.2,R.w)+hit*10.;}
 else if(k<6.5){float g=fract(T*(.10+.10*R.x)+R.y);p=vec2(.6933+(R.z-.5)*(.05+.13*R.w)+.004*sin(T*1.4+R.x*30.),.875+.115*R.w);b=.75*sin(g*3.1416)*(1.-.7*abs(R.z-.5)*2.);c=vec3(1.,.90,.62);z=2.+2.4*R.x;}
 else{p=K.yz;b=.13+.07*sin(T*1.5+K.w*2.1);c=vec3(1.,.66,.30);z=64.;}
 p.x=I.x+p.x*I.y;p.y*=I.z;put(p,z*mix(.7,1.,I.z),c,b);}`;
// Stars wheel slowly round the sky while a river of lanterns winds over the dunes to the lit gate.
const PILGRIMS = COMMON + `uniform vec4 I;
vec2 road(float s){float k=pow(s,.62);return vec2(mix(.500,.7067,s)+.040*sin(s*6.)*(1.-s),mix(1.02,.757,k));}
void main(){E=0.;float k=K.x;vec2 p;vec3 c;float b=0.,z=2.4;
 if(k<.5){float r=.10+1.05*pow(R.x,.7),g=R.y*6.2832+T*(.022+.010*(1.-R.x))-K.y*(.030+.05/(r+.25));p=vec2(.7067,.30)+vec2(cos(g)*r*I.w,sin(g)*r);b=(1.-K.y*.92)*(.42+.58*R.z)*(.75+.25*sin(T*1.6+R.w*50.))*smoothstep(.66,.44,p.y);c=mix(vec3(1.,.90,.68),vec3(.70,.90,1.),step(.6,R.w));z=mix(1.5,3.1,R.z)*(1.-K.y*.45);}
 else if(k<1.5){float s=fract(T*(.026+.010*R.x)+R.y);vec2 q=road(s);float near=1.-s;p=q+vec2((R.z-.5)*(.052*near+.006),(R.w-.5)*.030*near-.012*near);b=smoothstep(0.,.06,s)*(1.-smoothstep(.94,1.,s))*(.62+.38*sin(T*2.4+R.x*60.));c=mix(vec3(1.,.72,.32),vec3(1.,.95,.76),R.w);z=1.6+3.4*near;}
 else if(k<2.5){p=K.yz;b=K.w*(.84+.16*sin(T*1.5+K.y*70.));c=vec3(1.,.68,.32);z=K.w>.2?26.:60.;}
 else if(k<3.5){float f=fract(T*(.05+.04*R.x)+R.y);p=vec2(.44+f*.60,.80+.17*R.z-.035*sin(f*6.+R.w*9.));b=.55*sin(f*3.1416)*(.5+.5*sin(T*3.+R.x*40.));c=mix(vec3(1.,.74,.42),vec3(1.,.92,.70),R.w);z=1.6+1.4*R.z;}
 else if(k<4.5){float v=(floor(R.x*3.)+.5)/3.,u=fract(R.y+T*.10);p=vec2(mix(.843,.931,u)-.0142*v,mix(.667,.757,v));float q=.5+.5*sin(u*16.-T*2.4+v*8.);b=(.2+.7*q*q)*smoothstep(0.,.08,u)*smoothstep(1.,.92,u);c=mix(vec3(.45,.90,1.),vec3(1.,.88,.5),R.z);z=2.+1.4*R.w;}
 else{float f=fract(T*(.09+.07*R.x)+R.y);p=vec2(.7067+(R.z-.5)*(.030+.13*f),.40-f*(.20+.16*R.w));b=(1.-f)*(1.-f)*smoothstep(0.,.10,f)*.85;c=mix(vec3(1.,.93,.70),vec3(1.,.72,.36),f);z=1.8+2.*R.w;}
 if(k<3.5||k>4.5)b*=smoothstep(.43,.54,p.x);p.x=I.x+p.x*I.y;p.y*=I.z;put(p,z*mix(.7,1.,I.z),c,b);}`;
// A lotus of light opens and closes on the water; petals drift, lamps float past the moon's reflection.
const LOTUS = COMMON + `uniform vec4 I;
void main(){E=0.;float k=K.x;vec2 p;vec3 c;float b=0.,z=2.4;vec2 moon=vec2(.6978,.354),rim=vec2(.0511,.1769),seat=vec2(.6444,.952);
 if(k<.5){float open=.34+.66*smoothstep(-.75,.75,sin(T*.30-1.2)),v=R.x,row=K.z,L=mix(.300,.190,row),g=K.y*open*(1.05-.10*row);float w=(R.y-.5)*2.*.052*sin(3.1416*pow(v,.80))*mix(1.,.85,row);
  float s=sin(g),o=cos(g);vec2 q=vec2(w*o+v*L*s,w*s-v*L*o);p=seat+vec2(q.x*I.w,q.y);float edge=pow(abs(R.y-.5)*2.,3.);b=(.40+.60*edge+.35*smoothstep(.75,1.,v))*(.82+.18*sin(T*2.2+R.z*40.));c=mix(vec3(1.,.42,.68),vec3(1.,.93,.95),clamp(v*.55+edge*.45,0.,1.));z=2.+1.5*R.w;}
 else if(k<1.5){float f=fract(T*(.10+.10*R.x)+R.y);p=seat+vec2((R.z-.5)*(.02+.10*f),-.05-f*(.30+.30*R.w));p.x+=sin(f*7.+R.x*20.)*.010;b=(1.-f)*(1.-f)*smoothstep(0.,.08,f)*.95;c=mix(vec3(1.,.86,.42),vec3(1.,.70,.80),f);z=1.8+2.2*R.w;}
 else if(k<2.5){float g=R.x*6.2832+T*(.04+.05*R.y),d=1.03+.62*R.z*R.z;p=moon+vec2(cos(g)*rim.x,sin(g)*rim.y)*d;b=(.52-.34*R.z)*(.55+.45*sin(T*1.4+R.w*50.));c=vec3(1.,.90,.66);z=2.+2.2*R.w;}
 else if(k<3.5){float f=fract(T*(.030+.026*R.x)+R.y);p=vec2(.99-.50*f*(.5+R.z)+.018*sin(f*17.+R.x*20.),.06+.10*R.w+f*.78);b=.9*smoothstep(0.,.06,f)*(1.-smoothstep(.84,1.,f));c=mix(vec3(1.,.52,.72),vec3(1.,.86,.92),R.w);z=3.+2.6*abs(sin(T*1.5+R.x*30.));}
 else if(k<4.5){float f=fract(T*.012*(1.+.4*R.x*0.)+K.y);vec2 q=vec2(.46+f*.36,K.z+.006*sin(T*.9+K.y*30.));float in1=smoothstep(0.,.10,f)*(1.-smoothstep(.88,1.,f));if(K.w<.5){p=q;z=30.;b=.42*in1;c=vec3(1.,.62,.34);}else{p=q+vec2((R.z-.5)*.012,K.w<1.5?-R.w*.045:.02+R.w*.075);b=in1*(K.w<1.5?.85:.34*(1.-R.w));c=mix(vec3(1.,.62,.40),vec3(1.,.93,.70),R.w);z=K.w<1.5?2.8:2.2;}}
 else if(k<5.5){float v=(floor(R.x*3.)+.5)/3.,u=fract(R.y+T*.10);p=vec2(mix(.843,.931,u)-.0142*v,mix(.667,.757,v));float q=.5+.5*sin(u*16.-T*2.4+v*8.);b=(.2+.7*q*q)*smoothstep(0.,.08,u)*smoothstep(1.,.92,u);c=mix(vec3(.60,.86,1.),vec3(1.,.88,.5),R.z);z=2.+1.4*R.w;}
 else if(k<6.5){float g=fract(T*(.10+.10*R.x)+R.y);p=vec2(.6978+(R.z-.5)*(.04+.12*R.w)+.004*sin(T*1.4+R.x*30.),.775+.200*R.w);b=.8*sin(g*3.1416)*(1.-1.4*abs(R.z-.5));c=vec3(1.,.90,.68);z=2.+2.2*R.x;}
 else{float t=fract(T*.13+K.y),g=R.x*6.2832,r=.015+.150*t;p=seat+vec2(cos(g)*r,-.020+sin(g)*r*.62);b=(1.-t)*(1.-t)*.55*smoothstep(0.,.1,t)*step(.72,p.y);c=vec3(1.,.78,.88);z=1.8;}
 p.x=I.x+p.x*I.y;p.y*=I.z;put(p,z*mix(.7,1.,I.z),c,b);}`;
const DOT = 'precision mediump float;varying vec4 C;varying float E;void main(){vec2 d=gl_PointCoord*2.-1.;float r=dot(d,d);float a=max(exp(-r*3.4)-.034,0.)*C.a;vec3 o=C.rgb*a;gl_FragColor=vec4(o,min(1.,max(o.r,max(o.g,o.b))));}';
function particles(canvas) {
  const gl = context(canvas, { alpha: true, premultipliedAlpha: true });
  const p = gl && program(gl, { original: PANELS, countdown: FIREWORKS, cny: DRAGON, raya: MOONLIGHT, merdeka: FLAG, midautumn: JADE, haji: PILGRIMS, wesak: LOTUS }[theme], DOT); if (!p) return null;
  let seed = 20270101; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, data = [], share = phone ? .6 : 1;
  const add = (...k) => data.push(rnd(), rnd(), rnd(), rnd(), ...k);
  if (theme === 'original') [[0, 300], [1, 620], [2, 240], [3, 110]].forEach(([k, n]) => { for (let i = 0; i < n * share; i++) add(k, 0, 0, 0); });
  else if (theme === 'cny') {
    for (let i = 0; i < 4200 * share; i++) add(0, Math.pow(rnd(), .85), rnd(), 0);
    for (let i = 0; i < 900 * share; i++) add(1, rnd() * .93, 0, 0);
    // The head is traced along strokes: jaw, brow, horns, whiskers and mane, facing right.
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    for (const [d, dense] of [['M-15 8Q-6 11 2 9L15 8Q20 6 16 3L5 2', 3], ['M5 2Q13 1 22 -1Q26 -4 21 -7L9 -8Q3 -13 -7 -10', 3], ['M-1 -10Q-7 -18 -20 -21M-6 -9Q-14 -14 -24 -13', 2.4], ['M21 -3Q31 -11 27 -21M18 5Q28 8 31 17', 1.6], ['M-8 -8Q-19 -6 -28 -11M-10 -2Q-21 0 -31 -4M-11 5Q-21 8 -28 5', 2.2], ['M5 -5L11 -4', 2]]) {
      line.setAttribute('d', d); const long = line.getTotalLength(), n = Math.round(long * dense);
      for (let i = 0; i < n; i++) { const q = line.getPointAtLength(long * i / n); add(2, q.x + (rnd() - .5), q.y + (rnd() - .5), 0); }
    }
    for (let i = 0; i < 420 * share; i++) { const x = -14 + 36 * rnd(), top = x > 8 ? -7 + (x - 8) * .05 : -10 + (x + 14) * .06, low = x > 4 ? -1 : 7; add(2, x, top + (low - top) * rnd(), -1); if (x < 15) add(2, x, 4 + 4 * rnd(), -1); }
    add(2, 8, -5, 1); for (let i = 0; i < 260 * share; i++) add(3, 0, 0, 0); for (let i = 0; i < 80 * share; i++) add(4, 0, 0, 0);
    [[.522, .177], [.600, .270], [.680, .285], [.760, .220], [.840, .180], [.918, .215]].forEach((l, i) => add(5, ...l, i));
  } else if (theme === 'raya') {
    [[0, 420], [1, 110], [3, 200], [5, 260]].forEach(([k, n]) => { for (let i = 0; i < n * share; i++) add(k, 0, 0, 0); });
    for (const x of [560, 592, 624, 656, 830, 862]) { for (let i = 0; i < 26 * share; i++) add(2, x / 900, .79, 0); add(4, x / 900, .80, .20); }
    add(4, .7222, .200, .9);
  } else if (theme === 'merdeka') {
    const wide = phone ? 58 : 84, high = phone ? 28 : 42;
    for (let i = 0; i < wide; i++) for (let j = 0; j < high; j++) add(0, (i + .5) / wide, (j + .5) / high, 0);
    for (let i = 0; i < 190 * share; i++) add(1, 0, 0, 0);
    for (const [x, top, half] of [[608, 62, 14], [654, 62, 14], [553, 100, 10]]) { for (let i = 0; i < 70 * share; i++) { const v = rnd(); add(2, (x + (rnd() - .5) * 2 * half * (.35 + .65 * v)) / 900, (top + (205 - top) * v) / 260, 0); } }
    add(2, 608 / 900, 50 / 260, 1); add(2, 654 / 900, 50 / 260, 1); add(2, 556 / 900, 32 / 260, 1);
    for (let s = 0; s < 3; s++) for (let i = 0; i < 90 * share; i++) { const a = rnd() * 6.2832; for (let j = 0; j < 5; j++) add(3, s, Math.cos(a), Math.sin(a)); }
    for (let i = 0; i < 260 * share; i++) add(4, 0, 0, 0);
  } else if (theme === 'midautumn') {
    // The rabbit is traced along its outline, facing right.
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    for (const [d, dense] of [['M-20 12C-24 2 -14 -9 0 -8C5 -8 8 -10 10 -14C5 -22 -4 -34 -1 -39C4 -41 11 -28 14 -20C15 -30 17 -40 21 -40C26 -38 21 -24 19 -18C27 -16 32 -9 29 -4C26 0 20 0 17 2C18 7 17 12 14 14H20Q23 17 20 18H-14C-19 18 -20 15 -20 12', 2.6], ['M-26 8A4.400 4.400 0 1 0 -18 8', 2.4], ['M-12 16Q-12 4 0 6M23 -10h1', 1.6]]) {
      line.setAttribute('d', d); const long = line.getTotalLength(), n = Math.round(long * dense);
      for (let i = 0; i < n; i++) { const q = line.getPointAtLength(long * i / n); add(0, q.x + (rnd() - .5) * .8, q.y + (rnd() - .5) * .8, 0); }
    }
    for (let i = 0; i < 240 * share; i++) { const a = rnd() * 6.2832, r = Math.sqrt(rnd()); add(0, -2 + Math.cos(a) * 16 * r, 5 + Math.sin(a) * 11 * r, 1); if (i % 3 === 0) add(0, 20 + Math.cos(a) * 8 * r, -9 + Math.sin(a) * 7 * r, 1); }
    [[1, 240], [2, 260], [3, 90], [5, 300], [6, 200]].forEach(([k, n]) => { for (let i = 0; i < n * share; i++) add(k, 0, 0, 0); });
    [[.02, .50], [.21, .575], [.40, .79], [.59, .535], [.78, .86], [.93, .625]].forEach(([at, x]) => { add(4, at, x, 0); for (let i = 0; i < 22; i++) add(4, at, x, 1); });
    [[.522, .192], [.578, .277], [.796, .177], [.849, .369], [.902, .131]].forEach((l, i) => add(7, ...l, i));
  } else if (theme === 'haji') {
    // Each star is drawn five times along its own arc, so the turning leaves a short trail.
    for (let i = 0; i < 210 * share; i++) { const own = [rnd(), rnd(), rnd(), rnd()]; for (let j = 0; j < 5; j++) data.push(...own, 0, j / 5, 0, 0); }
    [[1, 520], [3, 130], [4, 260], [5, 130]].forEach(([k, n]) => { for (let i = 0; i < n * share; i++) add(k, 0, 0, 0); });
    for (const x of [586, 604, 617, 655, 668, 686]) add(2, x / 900, 184 / 260, .34); add(2, 636 / 900, 180 / 260, .16); add(2, 636 / 900, 182 / 260, .5);
    for (const [x, y] of [[494, 56], [744, 72], [862, 96]]) add(2, x / 900, y / 260, .15);
  } else if (theme === 'wesak') {
    for (const [row, angles, n] of [[0, [-1.30, -.88, -.44, 0, .44, .88, 1.30], 120], [1, [-1.05, -.62, -.21, .21, .62, 1.05], 90]]) for (const a of angles) for (let i = 0; i < n * share; i++) add(0, a, row, 0);
    [[1, 110], [2, 220], [3, 90], [5, 260], [6, 190]].forEach(([k, n]) => { for (let i = 0; i < n * share; i++) add(k, 0, 0, 0); });
    [[.04, .830], [.30, .812], [.52, .842], [.78, .820]].forEach(([at, y]) => { add(4, at, y, 0); for (let i = 0; i < 20; i++) { add(4, at, y, 1); if (i % 2) add(4, at, y, 2); } });
    for (let n = 0; n < 3; n++) for (let i = 0; i < 90 * share; i++) add(7, n / 3, 0, 0);
  } else {
    for (let s = 0; s < 7; s++) for (let i = 0; i < 96 * share; i++) { const a = rnd() * 6.2832; for (let j = 0; j < 7; j++) add(0, s, Math.cos(a), Math.sin(a)); }
    // The year is traced along the strokes of the drawn sign.
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    ['M0 9Q0 0 11 0T22 10Q22 18 0 34H22', 'M11 0Q22 0 22 17T11 34T0 17T11 0', 'M0 9Q0 0 11 0T22 10Q22 18 0 34H22', 'M0 0H22L8 34'].forEach((d, n) => {
      line.setAttribute('d', d); const long = line.getTotalLength(), count = Math.round(long * 2.2 * share);
      for (let i = 0; i < count; i++) { const q = line.getPointAtLength(long * i / count); add(1, 0, (548 + n * 32 + q.x) / 900, (88 + q.y) / 260); }
    });
  }
  const count = data.length / 8;
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
  [['R', 0], ['K', 16]].forEach(([name, at]) => { const i = gl.getAttribLocation(p, name); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, at); });
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR);
  return {
    size(w, h, r) { canvas.width = Math.round(w * r); canvas.height = Math.round(h * r); gl.viewport(0, 0, canvas.width, canvas.height); gl.uniform2f(p.u('V'), w, h); gl.uniform1f(p.u('Q'), r * Math.max(.8, Math.min(1.25, h / 250))); },
    aim(set) { for (const [k, v] of Object.entries(set)) gl['uniform' + (v.length ?? 1) + 'fv'](p.u(k), v.length ? v : [v]); },
    draw(t) { gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform1f(p.u('T'), t); if (theme === 'countdown') { gl.uniform1f(p.u('Z'), window.SpowerNewYear?.shells() ?? 7); gl.uniform1f(p.u('F'), 1); gl.drawArrays(gl.POINTS, 0, count); gl.uniform1f(p.u('F'), 0); } gl.drawArrays(gl.POINTS, 0, count); }
  };
}

/* ---------- Lines ---------- */
const tongue = () => { const l = (root.dataset.locale || root.lang || 'zh').slice(0, 2); return ['zh', 'en', 'ms'].includes(l) ? l : 'zh'; };
const pick = (zh, en, ms) => ({ zh, en, ms })[tongue()];
function lines() {
  if (theme === 'countdown') {
    const now = malaysia(), month = now.getUTCMonth() + 1, day = now.getUTCDate();
    const first = month === 1 ? [pick('新年快乐', 'Happy New Year', 'Selamat Tahun Baharu'), pick('2027，一起发光', 'Let us shine together in 2027', 'Jom bersinar bersama pada 2027')]
      : month === 12 && day === 31 ? [pick('跨年夜', 'New Year’s Eve', 'Malam Tahun Baharu'), pick('今晚一起倒数', 'Count down with us tonight', 'Jom kira detik malam ini')]
      : [pick('感恩有你', 'With Gratitude', 'Terima Kasih'), pick('谢谢你这一年的努力', 'Thank you for this year', 'Atas segala usaha anda tahun ini')];
    return [first, [pick('步步高升', 'Onward and Upward', 'Terus Maju'), pick('新的一年，单单顺利', 'May every deal go well', 'Semoga setiap urusan lancar tahun depan')], [pick('平安顺遂', 'Peace and Health', 'Damai dan Sihat'), pick('愿你和家人平安健康', 'Good health to you and yours', 'Semoga anda sekeluarga sihat sejahtera')]];
  }
  if (theme === 'cny') {
    // lunar.js already knows the day's greeting in all three languages.
    let day; try { day = lunar[lunarDay]; } catch {}
    return [day ? [day[1], day[2]] : [pick('新年快乐', 'Happy New Year', 'Selamat Tahun Baharu'), pick('恭喜发财', 'Gong Xi Fa Cai', 'Gong Xi Fa Cai')],
      [pick('三阳开泰', 'Year of the Goat', 'Tahun Kambing'), pick('羊年行大运', 'A gentle and lucky year ahead', 'Semoga tuah sentiasa bersama')], [pick('事事顺心', 'All Goes Well', 'Semuanya Lancar'), pick('新的一年，单单顺利', 'May every deal go smoothly', 'Semoga setiap urusan berjalan lancar')]];
  }
  if (theme === 'raya') return [[pick('开斋节快乐', 'Selamat Hari Raya', 'Selamat Hari Raya'), pick('愿你平安喜乐，阖家团圆', 'Peace and joy to you and your family', 'Maaf zahir dan batin')],
    [pick('平安回乡', 'Safe Journey Home', 'Selamat Pulang'), pick('路上小心，慢慢开', 'Drive safely on the road', 'Pandu dengan cermat')], [pick('灯火可亲', 'Light in Every Home', 'Cahaya di Rumah'), pick('愿家家户户都有光', 'May every home shine', 'Semoga setiap rumah bersinar')]];
  if (theme === 'merdeka') {
    const now = malaysia(), today = now.getUTCMonth() === 7 && now.getUTCDate() === 31;
    return [[pick('国庆日快乐', 'Happy National Day', 'Selamat Hari Merdeka'), today ? pick('今天，马来西亚生日快乐', 'Happy birthday today, Malaysia', 'Selamat ulang tahun, Malaysia') : pick('8 月 31 日，一起庆祝', 'Celebrating together on 31 August', 'Jom raikan bersama pada 31 Ogos')],
      [pick('同心前行', 'Moving Forward Together', 'Maju Bersama'), pick('不同的我们，同一个家', 'Many of us, one home', 'Berbeza-beza, satu rumah')], [pick('光耀家园', 'Light Up Our Home', 'Terangi Negara Kita'), pick('让每个屋顶都发光', 'Let every roof shine', 'Biar setiap bumbung bersinar')]];
  }
  if (theme === 'midautumn') return [[pick('中秋快乐', 'Happy Mid-Autumn', 'Selamat Pesta Tanglung'), pick('月圆，人团圆', 'A full moon, a warm reunion', 'Bulan penuh, keluarga bersama')],
    [pick('千里共明月', 'One Moon for All', 'Satu Bulan untuk Semua'), pick('再远，也看着同一个月亮', 'However far, we share the same moon', 'Walau jauh, bulan kita sama')], [pick('花好月圆', 'All Things Lovely', 'Semuanya Indah'), pick('愿你和家人平安相聚', 'Peace and time with your family', 'Semoga anda sekeluarga sejahtera')]];
  if (theme === 'haji') return [[pick('哈芝节快乐', 'Selamat Hari Raya Haji', 'Selamat Hari Raya Haji'), pick('愿你平安，阖家安康', 'Peace and good health to your family', 'Semoga anda sekeluarga sejahtera')],
    [pick('心怀感恩', 'With a Grateful Heart', 'Penuh Kesyukuran'), pick('把好的，分给身边的人', 'Share what is good with those around you', 'Kongsi kebaikan dengan mereka di sekeliling')], [pick('一路平安', 'Safe Travels', 'Selamat Jalan'), pick('愿远行的人，都平安回家', 'May every traveller come home safely', 'Semoga setiap musafir pulang dengan selamat')]];
  if (theme === 'wesak') return [[pick('卫塞节快乐', 'Happy Wesak Day', 'Selamat Hari Wesak'), pick('愿你平安自在', 'Peace and ease to you', 'Semoga anda damai dan tenang')],
    [pick('心灯常明', 'A Light Within', 'Cahaya di Hati'), pick('一盏灯，也能照亮别人', 'One small lamp can light the way for others', 'Satu pelita kecil menerangi jalan orang lain')], [pick('莲开自在', 'Like a Lotus', 'Bak Teratai'), pick('心静了，路就清楚', 'A calm mind sees the way', 'Hati yang tenang melihat jalan')]];
  const week = { sat: [pick('周六好', 'Happy Saturday', 'Selamat hari Sabtu'), pick('今天到 1pm，稳稳收尾', 'Until 1 pm today. Finish strong', 'Hingga 1 petang. Tamat dengan kemas')], off: [pick('放工啦', 'Time to go home', 'Masa pulang'), pick('这周辛苦了，周一见', 'Well done. See you Monday', 'Syabas. Jumpa Isnin')], rest: [pick('周日好好休息', 'Enjoy your Sunday', 'Selamat berehat'), pick('电池要充电，你也是', 'Batteries need charging, and so do you', 'Bateri perlu dicas, anda juga')], mon: [pick('新的一周', 'A fresh week', 'Minggu baharu'), pick('太阳上班了，我们也开始', 'The sun is at work. Let’s begin', 'Matahari sudah bekerja. Jom mula')] }[weekday()];
  const h = hour(), hello = week ?? (h < 5 || h >= 18.5 ? [pick('晚上好', 'Good evening', 'Selamat malam'), pick('今天辛苦了，早点休息', 'Well done today. Rest early', 'Syabas hari ini. Rehat awal')]
    : h < 12 ? [pick('早上好', 'Good morning', 'Selamat pagi'), pick('新的一天，从阳光开始', 'A new day starts with sunshine', 'Hari baharu bermula dengan cahaya')]
    : h < 14 ? [pick('中午好', 'Good afternoon', 'Selamat tengah hari'), pick('记得吃饭，下午继续', 'Remember to have lunch', 'Jangan lupa makan tengah hari')]
    : [pick('下午好', 'Good afternoon', 'Selamat petang'), h >= 17 ? pick('收工前，喝口水', 'Have some water before you finish', 'Minum air dahulu sebelum pulang') : pick('今天的阳光，正在变成电', 'Today’s sunshine is becoming power', 'Cahaya hari ini sedang menjadi tenaga')]);
  return [hello, [pick('一路有光', 'Light all the way', 'Cahaya sepanjang jalan'), pick('愿你每一单都顺顺利利', 'May every deal go smoothly', 'Semoga setiap urusan berjalan lancar')], [pick('阳光满屋', 'Sunshine at home', 'Cahaya di rumah'), pick('把太阳能带给更多家庭', 'Bringing solar to more families', 'Bawa solar kepada lebih banyak keluarga')]];
}
const fonts = {};
const lettering = () => theme === 'original' ? Promise.resolve() : fonts[tongue() === 'zh' ? 'zh' : 'latin'] ??= new FontFace(tongue() === 'zh' ? 'Scene Zh' : 'Scene Latin', `url(/festival/${tongue() === 'zh' ? 'festive-zh3' : 'xmas26/noel-latin'}.woff2)`).load().then(f => { document.fonts.add(f); }).catch(() => {});
function captions(host) {
  const box = document.createElement('div'); box.className = 'scene-lines'; box.setAttribute('aria-hidden', 'true');
  const main = document.createElement('p'), spark = document.createElement('i'), sub = document.createElement('small'); box.append(main, spark, sub); host.append(box);
  let turn = 0, timer = 0, room = 0, tall = 0, still = false;
  function show() {
    const list = lines(), [a, b] = list[turn % list.length]; let size = Math.min(tall * (theme === 'original' ? .15 : .18), 50);
    box.hidden = false; main.style.fontSize = size + 'px'; sub.style.fontSize = Math.max(12, Math.min(15, size * .38)) + 'px'; sub.textContent = b;
    const widest = Math.max(...list.map(x => { main.textContent = x[0]; return main.scrollWidth; })); main.textContent = a;
    if (widest > room) main.style.fontSize = (size = size * room / widest) + 'px';
    box.hidden = room < 170 || size < 19 || sub.scrollWidth > room; root.classList.toggle('scene-talks', !box.hidden); if (box.hidden) return;
    box.style.setProperty('--go', main.scrollWidth + 'px'); still = lite(); box.className = 'scene-lines'; void box.offsetWidth; box.classList.add('on'); box.classList.toggle('still', still);
  }
  function next() { if (box.hidden || lite()) return; box.classList.add('off'); setTimeout(() => { turn++; show(); }, 520); }
  return {
    place(left, width, height, top) { const w = Math.floor(width); box.style.left = left + 'px'; box.style.width = w + 'px'; box.style.top = top + 'px'; if (w === room && height === tall && box.lang === tongue()) return; room = w; tall = height; box.lang = tongue(); lettering().then(show); },
    run(on) { if (on && !timer) timer = setInterval(next, 7500); if (!on && timer) { clearInterval(timer); timer = 0; } if (on && still !== lite()) show(); }
  };
}

/* ---------- Colours of the pages ---------- */
const O = '#v3#v3[data-workshop-ready][data-season=original].scene-live', N = `#v3#v3[data-workshop-ready][data-season=${theme}].scene-live`;
// side bar top, middle; card face from, to; fields; page glass from, to; dark edge for the lettering
const SHADE = { original: ['', '', '', '', '', '#152433', '#0e1824', '#0b1626'], countdown: ['#0c0f2e', '#1a1138', '#231a52', '#151339', '#0c0e2c', '#1a1546', '#100f33', '#0a0d2a'], cny: ['#24080f', '#3b0d18', '#5a1522', '#380d18', '#1d070d', '#4a111d', '#2b0a13', '#24070f'], merdeka: ['#0a1030', '#1c1238', '#253274', '#141b47', '#0a0f2c', '#18204f', '#0e1438', '#080d2a'], midautumn: ['#0a1232', '#1a1f4c', '#2c386e', '#171f48', '#0b1230', '#1c2552', '#111839', '#0a1130'], haji: ['#071626', '#0f2c3e', '#1c4d62', '#0f2f42', '#06131f', '#123649', '#0a2231', '#061523'], wesak: ['#160d2c', '#2c1748', '#54306f', '#2b194a', '#120a26', '#361f58', '#1f1238', '#150c2a'], raya: ['#04202a', '#06332f', '#0c4a41', '#07302f', '#03181c', '#0a3d38', '#05262b', '#031a22'] }[theme];
const STYLE = `.workshop-snow>.scene-sky{position:absolute;inset:0;width:100%;height:100%;opacity:0;transition:opacity 1.2s}.workshop-snow>.scene-sky.on{opacity:1}
html.scene-live body:not(.workspace-active)>.workshop-snow{display:block}
html#v3#v3.scene-live #vscene#vscene>canvas.scene-live-art{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;z-index:-1!important;opacity:1!important;display:block!important;background:none!important;pointer-events:none;mask-image:none}
html.scene-live #vscene>canvas:not(.scene-live-art){display:none!important}
#vscene>.scene-lines{position:absolute;z-index:1;transform:translateY(-50%);display:grid;justify-items:center;gap:5px;text-align:center;pointer-events:none;white-space:nowrap}#vscene>.scene-lines[hidden]{display:none}
.scene-lines p{margin:0;padding:.12em .2em;line-height:1.22;clip-path:inset(-20% 100% -20% 0);grid-area:1/1}
.scene-lines small{grid-area:2/1;letter-spacing:.03em;opacity:0}
.scene-lines i{grid-area:1/1;align-self:center;justify-self:center;width:0;height:0;opacity:0}.scene-lines i::before{content:"";position:absolute;width:9px;height:9px;margin:-5px;border-radius:50%;background:#fff;box-shadow:0 0 10px 4px #ffe3a3,0 0 26px 9px #ffc65f80}
.scene-lines i::after{content:"";position:absolute;right:0;top:-1px;width:74px;height:2px;border-radius:2px;background:linear-gradient(90deg,transparent,#ffe2a0)}
.scene-lines.on p{clip-path:inset(-20% -4% -20% 0);transition:clip-path 1.15s cubic-bezier(.45,.1,.35,1)}.scene-lines.on small{opacity:1;transition:opacity .6s ease .85s}
.scene-lines.on:not(.still) i{animation:scene-spark 1.25s cubic-bezier(.45,.1,.35,1)}.scene-lines.still :is(p,small){transition:none!important}.scene-lines.off{opacity:0;transition:opacity .5s}
@keyframes scene-spark{0%{opacity:0;transform:translate(calc(var(--go)*-.56),4px)}12%{opacity:1}45%{transform:translate(0,-5px)}85%{opacity:1}100%{opacity:0;transform:translate(calc(var(--go)*.56),2px)}}
[data-season=original] .scene-lines p{font-weight:750;letter-spacing:.02em;color:#ffe9b8;text-shadow:0 1px 14px #0b1626cc,0 0 22px #ffc65f59}
[data-season=original] .scene-lines small{color:#f3f7ff;text-shadow:0 1px 8px #0b1626,0 0 3px #0b1626}
html:not([data-season=original]) .scene-lines p{font-family:"Scene Zh","Scene Latin",Georgia,"Songti SC",serif;font-weight:400;color:#fff0cc;text-shadow:0 0 16px #ffc76a99,0 0 3px ${SHADE[7]}}
html:not([data-season=original]) .scene-lines small{color:#fff3e4;text-shadow:0 1px 8px ${SHADE[7]},0 0 3px ${SHADE[7]}}
html.scene-talks:is([data-season=cny],[data-season=raya],[data-season=merdeka],[data-season=midautumn],[data-season=haji],[data-season=wesak])#v3 body #vscene #vdate::after{content:none!important}
@media print{.scene-sky,.scene-lines,.scene-live-art{display:none!important}}
@media screen{
html${O}{
 & #vrail{background:linear-gradient(#0d1a29cc,#0a121de0 62%,#0e1b2acc)!important;border-color:#ffd98a26!important}
 & #vtop{background:linear-gradient(100deg,#0d1724f7,#13273af7 72%,#1b3346f7)!important;border-color:#ffd98a26!important}
 & .app-tabbar{background:linear-gradient(100deg,#0d1724,#152a3c)!important;border-color:#ffd98a26!important}
 & #vrail a[aria-current=page],& .app-tabbar [aria-current=page]{background:linear-gradient(110deg,#ffc55f33,#ffc55f0f)!important;color:#ffe2a0!important;box-shadow:inset 3px 0 #ffcf73,inset 0 0 0 1px #ffd98a2b!important}
 & .app-tabbar [aria-current=page]{box-shadow:inset 0 2px #ffcf73,inset 0 0 0 1px #ffd98a2b!important}
 & #my-account{background:linear-gradient(110deg,#ffe3a1,#f7bd58)!important;color:#2a1b04!important}
 & #vgrid .vc{background:radial-gradient(ellipse 80% 120% at 0 0,color-mix(in srgb,var(--tone) 24%,transparent),transparent 78%),linear-gradient(130deg,#172635e8,#0d1722eb)!important;border-color:color-mix(in srgb,var(--tone) 34%,#ffffff14)!important}
 & #vgrid .vc:is(:hover,:focus-within){border-color:#ffd98a99!important}
 & #vscene{box-shadow:inset 0 0 0 1px #ffd98a3d,0 14px 38px #0005!important}
 & #tool-library .library-tabs button[aria-pressed=true]{background:linear-gradient(110deg,#ffe3a1,#f7bd58)!important;color:#2a1b04!important}
 & spower-notices{--notice-face:linear-gradient(110deg,#1a2a39ed,#111c28ed);--notice-more:#121e2b}
 & .soft-login-content{background:linear-gradient(110deg,#1a2a39ed,#111c28ed)!important;border-color:#ffd98a3d!important}
 & :is(.library-search,#vactions .sp-select-trigger,.appearance-options){background:#0b1420db!important;border-color:#ffd98a38!important}
 & #discover30{background:linear-gradient(105deg,#1d3446e6,#142233e6)!important;border-color:#ffd98a4d!important}
}
${theme === 'original' ? '' : `html${N}{
 & #vrail#vrail{background:linear-gradient(${SHADE[0]}d1,${SHADE[1]}d9 70%,${SHADE[0]}d1)!important}
 ${['countdown', 'merdeka'].includes(theme) ? '& #vscene::after{display:none!important}' : ''}
 & #tool-library .library-tabs button[aria-pressed=true]{background:linear-gradient(110deg,#ffe3a1,#f7bd58)!important;color:#2a1b04!important}
 & spower-notices{--notice-face:linear-gradient(110deg,${SHADE[2]}ed,${SHADE[3]}ed);--notice-more:${SHADE[3]}}
 & .soft-login-content{background:linear-gradient(110deg,${SHADE[2]}ed,${SHADE[3]}ed)!important;border-color:#ffd98a3d!important}
 & :is(.library-search,#vactions .sp-select-trigger,.appearance-options){background:${SHADE[4]}e0!important;border-color:#ffd98a38!important}
 & #discover30{background:linear-gradient(105deg,${SHADE[2]}e6,${SHADE[3]}e6)!important;border-color:#ffd98a4d!important}
}`}}`;
const GLASS = [SHADE[5] + 'd9', SHADE[6] + 'e0'];
const INSIDE = `@media screen{.scene-sky{position:fixed!important;inset:0;width:100%!important;height:100%!important;z-index:-1;pointer-events:none;will-change:transform;animation:scene-in 1.2s ease both}
@keyframes scene-in{from{opacity:0}}
html#tool3#tool3 body{background:transparent!important}
html:not(#tool3) body:not(.reviewing,.viewSheet) .workspace>:is(.editor,.steps,.summary){background:linear-gradient(150deg,${GLASS[0]},${GLASS[1]})!important}
${theme === 'original' ? `html#tool3#tool3 spower-notices{--notice-face:linear-gradient(110deg,#1a2a39,#111c28);--notice-more:#121e2b}
html#tool3#tool3 body nav.standalone-nav #open-full-proposal{background:linear-gradient(110deg,#ffe3a1,#f7bd58)!important;color:#2a1b04!important;border-color:#ffe3a1!important}
html#tool3#tool3 body main .brief-ribbon :is(button,a):not(:disabled){background:linear-gradient(110deg,#ffe3a1,#f7bd58)!important;color:#2a1b04!important;box-shadow:none!important}
html#tool3#tool3 body main :is(.monthly strong,.amount-field span){color:#ffd98a!important}
html#tool3#tool3 body nav.standalone-nav{background:linear-gradient(100deg,#0e1a28,#14293b)!important}
html:not(#tool3) body:not(.reviewing,.viewSheet) header.topbar{background:linear-gradient(100deg,#0e1a28,#14293b)!important}` : `html#tool3#tool3 spower-notices{--notice-face:linear-gradient(110deg,${SHADE[2]},${SHADE[3]});--notice-more:${SHADE[3]}}`}}
@media not screen{.scene-sky{display:none!important}}`;

/* ---------- Home ---------- */
function start(host) {
  const canvas = document.createElement('canvas'); canvas.className = 'scene-sky'; canvas.setAttribute('aria-hidden', 'true');
  const paint = sky(canvas, phone ? 200 : theme === 'raya' ? 640 : 384); if (!paint) return;
  const style = document.createElement('style'); style.textContent = STYLE; document.head.append(style);
  host.prepend(canvas); root.classList.add('scene-live');
  let id = 0, last = 0, lost = false, seen = true, art = null, show = null, talk = null;
  function plant() {
    const scene = document.getElementById('vscene'); if (art || !scene || theme === 'original' && !scene.querySelector('.panels')) return;
    art = document.createElement('canvas'); art.className = 'scene-live-art'; art.setAttribute('aria-hidden', 'true');
    show = particles(art); if (show) scene.append(art); talk = captions(scene);
    const fit = () => {
      const box = scene.getBoundingClientRect(); if (!box.width) return;
      const ends = [...scene.querySelectorAll('#vdate,#vtitle')].map(e => { const q = document.createRange(); q.selectNodeContents(e); return q.getBoundingClientRect().right; });
      const row = scene.querySelector('.library-search')?.getBoundingClientRect(), left = Math.max(...ends) - box.left; let right;
      // The lines sit above the search row, between the title and the artwork.
      if (show) show.size(box.width, box.height, Math.min(devicePixelRatio || 1, 2, Math.sqrt(1.8e6 / (box.width * box.height))));
      if (theme === 'original') {
        const sun = scene.querySelector('.sun').getBoundingClientRect(), field = scene.querySelector('.panels').getBoundingClientRect(), x = v => (v - box.left) / box.width, y = v => (v - box.top) / box.height;
        const at = (u, v) => [x(field.left + field.width * u), y(field.top + field.height * v)], phase = root.dataset.sky, day = colours();
        if (show) show.aim({ U: [x(sun.left + sun.width / 2), y(sun.top + sun.height / 2), sun.width / 2 / box.width], a0: at(.173, .24), a1: at(.985, .21), a2: at(.955, .60), a3: at(.062, .755), N: [phase === 'night' ? 1 : 0], W: phase === 'night' ? [.80, .88, 1] : day[2].map(v => Math.min(1, v * .55 + .5)), X: [.42, .86, 1] });
        right = sun.left - box.left;
      } else {
        // On a phone the artwork is a 150 px strip along the top, without the year.
        const strip = getComputedStyle(scene).backgroundSize.includes('150px'), high = strip ? 150 : box.height, wide = high * 900 / 260, edge = box.width + (strip ? 6 : 0);
        if (show) show.aim({ I: [(edge - wide) / box.width, wide / box.width, high / box.height, 260 / 900] });
        right = strip ? 0 : edge - wide + wide * { countdown: 538 / 900, cny: .47, raya: .505, merdeka: .515, midautumn: .49, haji: .50, wesak: .49 }[theme];
      }
      const roof = (row?.width ? row.top - box.top : box.height * .7) - 4, top = Math.min(box.height * .36, roof - box.height * .15);
      talk.place(left + 24, Math.max(0, right - left - 48), box.height, top); last = 0; wake();
    };
    let due = 0; const later = () => { cancelAnimationFrame(due); due = requestAnimationFrame(fit); };
    const space = new ResizeObserver(later); space.observe(scene); for (const e of scene.querySelectorAll('.library-search,#vtitle')) space.observe(e);
    document.fonts?.ready.then(later); new MutationObserver(later).observe(root, { attributes: true, attributeFilter: ['data-locale', 'lang', 'data-sky'] });
    setInterval(() => { if (!document.hidden) later(); }, 60000);
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(scene);
    art.addEventListener('webglcontextlost', () => { show = null; art.remove(); });
  }
  const resting = () => lost || document.hidden || root.classList.contains('ny-playing') || root.classList.contains('off') || root.classList.contains('brand-opening-active') && !document.querySelector('.brand-opening.opening-leaving');
  // Inside a tool only the open one is drawn, darker and slower, and it holds still while someone scrolls or types.
  const inside = new WeakMap();
  function tool(now) {
    const frame = [...document.querySelectorAll('.workspace-host iframe')].find(f => f.offsetWidth && getComputedStyle(f).visibility === 'visible' && f.classList.contains('loaded'));
    let doc; try { doc = frame?.contentDocument; } catch {}
    if (!doc?.body) return null;
    if (!inside.has(doc)) {
      const c = doc.createElement('canvas'), css = doc.createElement('style'), t = { quiet: 0, paint: sky(c, phone ? 160 : theme === 'raya' ? 512 : 256, frame.contentWindow), first: true };
      inside.set(doc, t); if (!t.paint) return t;
      c.className = 'scene-sky'; c.setAttribute('aria-hidden', 'true'); css.textContent = INSIDE; doc.head.append(css); doc.documentElement.append(c);
      const hush = ms => () => { t.quiet = performance.now() + ms; };
      doc.addEventListener('scroll', hush(260), { capture: true, passive: true }); doc.addEventListener('wheel', hush(260), { passive: true }); doc.addEventListener('touchmove', hush(260), { passive: true });
      doc.addEventListener('keydown', hush(1200), true); doc.addEventListener('input', hush(1200), true);
      c.addEventListener('webglcontextlost', () => { t.paint = null; c.remove(); css.remove(); });
    }
    const t = inside.get(doc); if (t.paint && (t.first || now > t.quiet)) { t.paint(clock(), theme === 'original' ? .62 : .72); t.first = false; } return t;
  }
  const loop = now => {
    id = 0; if (resting()) { talk?.run(false); return; }
    const working = document.body.classList.contains('workspace-active'); talk?.run(!working && seen);
    if (now - last < (working ? 48 : 31)) { id = requestAnimationFrame(loop); return; }
    last = now;
    if (working) { const t = tool(now); if (!t || !lite()) id = requestAnimationFrame(loop); return; }
    paint(clock(), theme === 'original' ? .86 : 1); if (show && seen) show.draw(clock()); canvas.classList.add('on');
    if (!lite()) id = requestAnimationFrame(loop);
  };
  const wake = () => { if (!id && !resting()) id = requestAnimationFrame(loop); };
  plant(); if (!art) { const wait = new MutationObserver(() => { plant(); if (art) wait.disconnect(); }); wait.observe(document.body, { childList: true, subtree: true }); }
  canvas.addEventListener('webglcontextlost', () => { lost = true; canvas.remove(); root.classList.remove('scene-live'); });
  new MutationObserver(wake).observe(root, { attributes: true, attributeFilter: ['class', 'data-perf'] });
  new MutationObserver(wake).observe(document.body, { attributes: true, attributeFilter: ['class', 'data-active-tool'] });
  document.addEventListener('visibilitychange', wake); addEventListener('resize', wake); wake();
}
const begin = () => { const host = document.querySelector('.workshop-snow'); if (host) { start(host); return true; } };
if (!begin()) { const wait = new MutationObserver(() => { if (begin()) wait.disconnect(); }); wait.observe(root, { childList: true, subtree: true }); }
})();
