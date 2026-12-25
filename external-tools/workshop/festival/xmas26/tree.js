/* Christmas 2026: the particle tree opening and the moving aurora behind the home page.
   One low-resolution sky shader serves both, so the opening melts into the page it reveals.
   window.NoelTree.play(overlay, done) returns false when the browser cannot draw it; the film is used instead. */
(() => {
const root = document.documentElement;
const phone = !matchMedia('(hover:hover) and (pointer:fine)').matches || innerWidth < 760;
const lite = () => root.dataset.perf === 'lite';

// Without a real graphics chip the browser says no here, and the film plays instead of a slow tree.
function context(canvas, options) {
  const gl = canvas.getContext('webgl', { antialias: false, depth: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true, ...options });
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
const SKY = `precision mediump float;uniform vec2 S;uniform float T,D;
float n(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(fract(sin(i*12.9898)*4375.85),fract(sin((i+1.)*12.9898)*4375.85),f);}
vec3 band(vec2 p,float base,float amp,float sp,float seed,vec3 low,vec3 high){
 float y=base+amp*(n(p.x*1.3+T*sp*1.7+seed)-.5)+amp*.5*(n(p.x*3.1-T*sp*1.4+seed*2.)-.5);
 float d=p.y-y;float rays=.55+.45*n(p.x*26.+T*.5+seed*5.);rays*=.6+.4*n(p.x*7.-T*.22+seed);
 float v=smoothstep(-.035,.03,d)*exp(-max(d,0.)*(4.2-1.6*n(p.x*2.+seed)))*rays;
 return mix(low,high,clamp(d*2.6,0.,1.))*v;}
void main(){vec2 p=gl_FragCoord.xy/S.y;float a=S.x/S.y;p.x=(p.x-a*.5);float y=gl_FragCoord.y/S.y;
 vec3 c=mix(vec3(.012,.045,.085),vec3(.018,.062,.135),smoothstep(0.,.7,y));c=mix(c,vec3(.012,.03,.085),smoothstep(.6,1.,y));
 c+=band(p,.62,.34,.045,3.,vec3(.05,.62,.56),vec3(.10,.24,.62))*.62;
 c+=band(p*vec2(.8,1.),.50,.30,-.034,11.,vec3(.03,.42,.62),vec3(.24,.16,.62))*.50;
 c+=band(p*vec2(1.2,1.),.72,.22,.06,23.,vec3(.10,.60,.42),vec3(.05,.22,.5))*.34;
 c*=D;float g=fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.5)-.5;gl_FragColor=vec4(c+g/170.,1.);}`;
const QUAD = 'attribute vec2 P;void main(){gl_Position=vec4(P,0.,1.);}';

function sky(canvas, wide, view = window) {
  const gl = context(canvas, { alpha: false, powerPreference: 'low-power' });
  const p = gl && program(gl, QUAD, SKY);
  if (!p) return null;
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, 'P'); gl.vertexAttribPointer(gl.getAttribLocation(p, 'P'), 2, gl.FLOAT, false, 0, 0);
  return (time, dim) => {
    const w = wide, h = Math.max(1, Math.round(wide * view.innerHeight / (view.innerWidth || 1)));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
    gl.uniform2f(p.u('S'), w, h); gl.uniform1f(p.u('T'), time); gl.uniform1f(p.u('D'), dim); gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}
// Shared clock: the home sky carries on from exactly where the opening left it.
const clock = () => performance.now() / 1000 + 40;

/* ---------- Tree ---------- */
const VERTEX = `precision highp float;
attribute vec3 P;attribute vec4 R;attribute vec3 K;
uniform float T,A,Z,X,F,M,Y;varying vec4 C;varying float V;
const float TAU=6.2832;
vec2 path(float s){float e=1.-pow(1.-s,1.6);vec2 a=mix(vec2(-2.9,.30),vec2(0.,.05),e);float w=(1.-s)*sin(s*3.1416);
 return a+vec2(cos(s*9.4),sin(s*9.4))*vec2(.75,.5)*w;}
vec3 helix(float q){float h=q;float r=(1.-h)*.80+.02;float g=q*TAU*5.2+.4;return vec3(cos(g)*r,-1.+h*2.02,sin(g)*r);}
float soft(float a,float b,float x){x=clamp((x-a)/(b-a),0.,1.);return x*x*x*(x*(x*6.-15.)+10.);}
void main(){
 float kind=K.x,size=K.y,q=K.z,h=clamp((P.y+1.)/2.05,0.,1.),b=0.;vec3 p=P,c=vec3(1.);V=0.;
 float grow=(T-2.35)/1.15;float wave=exp(-pow((h-(1.1-(T-3.62)*1.7))*5.,2.))*step(3.55,T);
 if(kind<.5){
  float e=R.x*1.18;float s=e/1.22;vec2 o=path(s);float age=max(T-e,0.);
  vec3 trail=vec3(o,0.)+(R.yzw-.5)*(.05+age*.34)+vec3(0.,-age*age*.10,0.);
  float r=.35+1.25*pow(R.y,.6),g=R.z*TAU+T*(1.5-.5*r);vec3 cloud=vec3(cos(g)*r,.12+(R.w-.5)*2.5*sqrt(max(1.-r*r/2.7,.03))+.1*sin(T*3.+R.x*9.)-.45*max(T-1.3,0.)*R.x,sin(g)*r);
  float open=soft(1.12,1.75,T-R.w*.12);vec3 from=mix(trail,cloud,open);
  float k=soft(1.5+h*.62+R.x*.16,2.3+h*.62+R.x*.22,T);float turn=(1.-k)*2.4;
  vec3 to=vec3(P.x*cos(turn)-P.z*sin(turn),P.y,P.x*sin(turn)+P.z*cos(turn));p=mix(from,to,k);
  float tip=q;c=mix(vec3(.08,.46,.50),vec3(.74,.97,1.),tip*tip);c=mix(c,vec3(1.,.86,.55),step(.93,R.y)*.85);
  c=mix(mix(vec3(.62,.86,1.),vec3(1.,.84,.5),step(.6,R.z)),c,k);
  float tw=.65+.35*sin(T*(3.+R.x*5.)+R.y*40.);b=step(e,T)*mix(.95*exp(-age*.3),.72+.75*tip,k)*tw;b*=1.+wave*2.6;size*=mix(1.25,1.,k)*(1.+wave*.6);
 }else if(kind<1.5){
  p=helix(q)+(R.xyz-.5)*mix(.012,.055,step(.8,R.w));float a=grow-q;b=step(0.,a)*(1.15+2.2*exp(-a*13.));b*=.8+.2*sin(T*6.-q*60.);c=mix(vec3(1.,.80,.40),vec3(1.,.96,.84),step(.45,R.y));b*=1.+wave;
 }else if(kind<2.5){
  float a=(grow-q)*1.15*3.4;float k=clamp(a,0.,1.);k=k<=0.?0.:1.+2.7*pow(k-1.,3.)+1.7*pow(k-1.,2.);size*=k;b=step(.001,k)*(.86+.14*sin(T*2.6+R.x*30.));V=1.;
  c=R.y<.36?vec3(1.,.74,.26):R.y<.62?vec3(.98,.25,.30):R.y<.82?vec3(.25,.92,.78):vec3(.93,.97,1.);
 }else if(kind<3.5){
  float a=T-3.45;float k=clamp(a/.42,0.,1.);k=a<=0.?0.:1.+2.7*pow(k-1.,3.)+1.7*pow(k-1.,2.);size*=k*(1.+.05*sin(T*3.5))*(1.+1.1*exp(-a*a*30.));b=step(0.,a)*1.9;c=vec3(1.,.90,.62);V=2.;
 }else if(kind<4.5){
  float s=clamp(T/1.22,0.,1.);if(q<.5){p=vec3(path(s),0.);b=(1.-soft(1.2,1.5,T))*(1.+2.2*exp(-pow((T-1.2)*9.,2.)));size*=1.+2.4*exp(-pow((T-1.24)*9.,2.));}
  else{float g=clamp(grow,0.,1.);p=helix(g);b=step(0.,grow)*(1.-soft(1.,1.25,grow));}c=vec3(1.,.95,.82);V=3.;
 }else if(kind>5.5){b=soft(2.,3.2,T-q*.5)*(.085+.10*exp(-pow((T-3.7)*2.2,2.)))*(1.+wave);c=mix(vec3(.10,.55,.62),vec3(.95,.72,.38),q*.55);V=0.;
 }else{
  float r=length(P.xz),g=T*.22/(r+.35);p=vec3(P.x*cos(g)-P.z*sin(g),P.y,P.x*sin(g)+P.z*cos(g));
  float on=soft(1.9,3.1,T-r*.35);float ring=exp(-pow((r-(T-3.6)*1.5)*5.,2.))*step(3.6,T);
  b=on*(.30+.55*q)*exp(-r*.7)+ring*1.1*exp(-r*.45);c=mix(vec3(.10,.62,.66),vec3(.55,.92,.95),q);
 }
 float yaw=kind<.5?Y*soft(1.12,1.75,T):Y,ca=cos(yaw),sa=sin(yaw);if(kind<3.5||kind>4.5||q>.5)p.xz=vec2(p.x*ca-p.z*sa,p.x*sa+p.z*ca);
 if(M>.5){p.y=-2.06-p.y;p.x+=sin(p.y*26.+T*2.4)*.012;b*=.20*smoothstep(-2.1,-1.02,p.y);}
 float t=.13;vec3 v=vec3(p.x,p.y*cos(t)+p.z*sin(t)*-1.,p.z*cos(t)+p.y*sin(t));float w=4.6/(4.6+v.z);
 gl_Position=vec4(v.x*w*F*X/A,(v.y*w)*F*X+Z,0.,1.);
 float px=size*w*S_*F*X;b*=clamp(.62-v.z*.42,.25,1.2);
 // Below a pixel and a half a point only flickers: keep its size and dim it instead.
 float m=max(px,1.5);b*=(px*px)/(m*m);gl_PointSize=min(m,700.);if(b<=0.004)gl_Position=vec4(9.);C=vec4(c,b);}`.replace('S_', 'H').replace('uniform float T,', 'uniform float H,T,');
const FRAGMENT = `precision mediump float;varying vec4 C;varying float V;
void main(){vec2 d=gl_PointCoord*2.-1.;float r=length(d),a;vec3 c=C.rgb;
 if(V<.5){a=exp(-r*r*3.4)-.034;}
 else if(V<1.5){float body=1.-smoothstep(.40,.47,r);float hi=exp(-dot(d+vec2(.15,.17),d+vec2(.15,.17))*42.);a=body*(.74-.55*r)+exp(-r*r*4.0)*.46-.0035;c=mix(c,vec3(1.),hi*body);a+=hi*body*.5;}
 else if(V<2.5){float g=atan(d.y,d.x)-1.5708;float k=abs(mod(g+.62832,1.25664)-.62832);vec2 q=r*vec2(cos(k),sin(k));float s=dot(q-vec2(.30,0.),normalize(vec2(.108,.183)));float body=1.-smoothstep(-.008,.012,s);float ray=exp(-abs(d.x)*34.)*exp(-abs(d.y)*3.)+exp(-abs(d.y)*34.)*exp(-abs(d.x)*3.);a=body+exp(-r*4.4)*.55+ray*.55-.012;a*=1.-smoothstep(.8,1.,r);c=mix(c,vec3(1.),body*.55);}
 else{float ray=exp(-abs(d.x)*30.)*exp(-abs(d.y)*3.4)+exp(-abs(d.y)*30.)*exp(-abs(d.x)*3.4);a=exp(-r*r*34.)*1.5+exp(-r*4.6)*.5+ray*.7;a*=1.-smoothstep(.75,1.,r);}
 a=max(a,0.)*C.a;vec3 o=c*a;gl_FragColor=vec4(o,min(1.,max(o.r,max(o.g,o.b))));}`;

function build(scale) {
  let seed = 20261225; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const tree = [], rest = [];
  const put = (list, x, y, z, kind, size, q) => list.push([x, y, z, rnd(), rnd(), rnd(), rnd(), kind, size, q]);
  const tiers = 17;
  for (let k = 0; k < tiers; k++) {
    const h = k / tiers, reach = Math.pow(1 - h, .92) * .86 + .05, strands = Math.round(16 + reach * 46), y0 = -.90 + h * 1.86;
    for (let s = 0; s < strands; s++) {
      const jog = (rnd() - .5) * .085, angle = (s + rnd() * .7) / strands * 6.2832 + k * .37, long = reach * (.80 + rnd() * .26), lean = (rnd() - .5) * .16, points = Math.round((7 + long * 26) * scale);
      for (let i = 0; i < points; i++) {
        const u = Math.pow((i + rnd()) / points, .78), a = angle + lean * u * u, r = long * u, fuzz = .010 + .022 * u;
        put(tree, Math.cos(a) * r + (rnd() - .5) * fuzz, y0 + jog + .12 * u - .40 * long * u * u + (rnd() - .5) * fuzz, Math.sin(a) * r + (rnd() - .5) * fuzz, 0, .0118 + .010 * rnd() + (rnd() > .97 ? .018 : 0), u);
      }
    }
  }
  // Any first part of the list is still a whole tree, so a slow phone can simply draw fewer.
  for (let i = tree.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [tree[i], tree[j]] = [tree[j], tree[i]]; }
  for (let i = 0; i < 2600; i++) { const r = Math.pow(rnd(), .7) * 2.3, arm = Math.floor(rnd() * 3) * 2.094 + r * 1.9 + (rnd() - .5) * 1.5; put(rest, Math.cos(arm) * r, -1.03, Math.sin(arm) * r, 5, .012 + .012 * rnd(), rnd()); }
  for (let i = 0; i < 3000; i++) put(rest, 0, 0, 0, 1, .016 + .014 * rnd() + (rnd() > .95 ? .04 : 0), rnd());
  for (let i = 0; i < 54; i++) { const q = .04 + .86 * (i + .5) / 54, a = i * 2.39996, r = (1 - q) * .80 + .05; put(rest, Math.cos(a) * r, -.97 + q * 1.95 - .05, Math.sin(a) * r, 2, .128 + .05 * rnd() - q * .045, q); }
  for (let i = 0; i < 9; i++) put(rest, 0, -.75 + i * .2, 0, 6, .95 - i * .085, i / 9);
  put(rest, 0, 1.13, 0, 3, .70, 0); put(rest, 0, 0, 0, 4, .85, 0); put(rest, 0, 0, 0, 4, .34, 1);
  return { data: new Float32Array(tree.concat(rest).flat()), tree: tree.length, rest: rest.length };
}

const FONT = '"Noel Greeting","Noel Greeting Latin",Georgia,"Songti SC",serif';
const GREETING = { zh: '圣诞快乐', en: 'Merry Christmas', ms: 'Selamat Hari Krismas' };
const STYLE = `.brand-opening.noel>canvas{visibility:visible!important;position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.brand-opening.noel>.noel-tree{z-index:2;transform-origin:0 0}
.brand-opening.noel>.first-frame{display:none!important}
.brand-opening.noel>.noel-words{visibility:visible!important;position:absolute;z-index:3;left:0;right:0;margin:0;text-align:center;pointer-events:none;white-space:nowrap;color:#fff3d6;font-weight:400;line-height:1.25;text-shadow:0 0 18px #ffce7a8c,0 0 3px #fff6;clip-path:inset(-40% 100% -40% 0);transition:clip-path .85s cubic-bezier(.5,.1,.25,1),opacity .3s}
.brand-opening.noel>.noel-words.on{clip-path:inset(-40% -5% -40% 0)}
.brand-opening.noel.leaving{background:none!important;pointer-events:none}
.brand-opening.noel.leaving>:is(.noel-words,.opening-skip,.xmas26-logo){opacity:0!important;transition:opacity .2s}
.brand-opening.noel.leaving>.noel-sky{opacity:0;transition:opacity .5s ease .3s}
.workshop-snow>.noel-sky{position:absolute;inset:0;width:100%;height:100%;opacity:0;transition:opacity 1.2s}
.workshop-snow>.noel-sky.on{opacity:1}
#vscene>.noel-lines{position:absolute;z-index:1;top:50%;transform:translateY(-52%);display:grid;justify-items:center;gap:6px;text-align:center;pointer-events:none;white-space:nowrap}
#vscene>.noel-lines[hidden]{display:none}
.noel-lines p{margin:0;padding:.12em .3em;font-family:${FONT};font-weight:400;line-height:1.2;color:#fff2d2;text-shadow:0 0 16px #ffcf7d80,0 0 2px #fff5;clip-path:inset(-20% 100% -20% 0);grid-area:1/1}
.noel-lines small{grid-area:2/1;color:#cdeeea;letter-spacing:.04em;opacity:0;text-shadow:0 1px 6px #031019}
.noel-lines i{grid-area:1/1;align-self:center;justify-self:center;width:0;height:0;opacity:0}
.noel-lines i::before{content:"";position:absolute;width:9px;height:9px;margin:-5px;border-radius:50%;background:#fff;box-shadow:0 0 10px 4px #ffe3a3,0 0 26px 9px #ffc65f80}
.noel-lines i::after{content:"";position:absolute;right:0;top:-1px;width:74px;height:2px;border-radius:2px;background:linear-gradient(90deg,transparent,#ffe2a0)}
.noel-lines.on p{clip-path:inset(-20% -4% -20% 0);transition:clip-path 1.15s cubic-bezier(.45,.1,.35,1)}
.noel-lines.on small{opacity:1;transition:opacity .6s ease .85s}
.noel-lines.on:not(.still) i{animation:noel-spark 1.25s cubic-bezier(.45,.1,.35,1)}
@keyframes noel-spark{0%{opacity:0;transform:translate(calc(var(--go)*-.56),4px)}12%{opacity:1}45%{transform:translate(0,-5px)}85%{opacity:1}100%{opacity:0;transform:translate(calc(var(--go)*.56),2px)}}
.noel-lines.still :is(p,small){transition:none!important}
.noel-lines.off{opacity:0;transition:opacity .5s}
@media print{.noel-sky,.noel-lines{display:none}}`;
const INSIDE = `@media screen{.noel-sky{position:fixed!important;inset:0;width:100%!important;height:100%!important;z-index:-1;pointer-events:none;will-change:transform;animation:noel-in 1.2s ease both}
@keyframes noel-in{from{opacity:0}}
html#tool3#tool3 body :is(.input-card,.result-panel,.hero-panel){--ws-card:#0b2636e6}
html:not(#tool3) body:not(.reviewing,.viewSheet) .workspace>:is(.editor,.steps,.summary){background:linear-gradient(150deg,#0a2a3ad1,#071a2adb)!important}}
@media not screen{.noel-sky{display:none!important}}`;
let styled; const style = () => { if (styled) return; styled = document.createElement('style'); styled.textContent = STYLE; document.head.append(styled); };

// Draws the tree into any canvas; the opening and the home banner share it.
function tree(canvas, amount) {
  const gl = context(canvas, { alpha: true, premultipliedAlpha: true });
  const p = gl && program(gl, VERTEX, FRAGMENT); if (!p) return null;
  const set = build(amount);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, set.data, gl.STATIC_DRAW);
  [['P', 3, 0], ['R', 4, 12], ['K', 3, 28]].forEach(([name, n, at]) => { const i = gl.getAttribLocation(p, name); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 40, at); });
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR);
  return {
    size(w, h, a, fit, lift, grain = 1) {
      canvas.width = Math.round(w); canvas.height = Math.round(h); gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform1f(p.u('A'), a); gl.uniform1f(p.u('F'), fit); gl.uniform1f(p.u('Z'), lift); gl.uniform1f(p.u('H'), canvas.height / 2 * grain);
    },
    draw(t, share) {
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(p.u('T'), t); gl.uniform1f(p.u('Y'), -.9 + t * .34); gl.uniform1f(p.u('X'), .93 + .07 * Math.min(1, t / 3.4));
      const n = Math.round(set.tree * share);
      if (t > 1.7) { gl.uniform1f(p.u('M'), 1); gl.drawArrays(gl.POINTS, 0, n >> 1); gl.drawArrays(gl.POINTS, set.tree + 2600, set.rest - 2602); }
      gl.uniform1f(p.u('M'), 0); gl.drawArrays(gl.POINTS, 0, n); gl.drawArrays(gl.POINTS, set.tree, set.rest);
    },
    free() { gl.getExtension('WEBGL_lose_context')?.loseContext(); }
  };
}

const faces = {};
const greetingFont = lang => faces[lang === 'zh' ? 'zh' : 'latin'] ??= new FontFace(lang === 'zh' ? 'Noel Greeting' : 'Noel Greeting Latin', `url(/festival/xmas26/noel-${lang === 'zh' ? 'zh' : 'latin'}.woff2)`).load().then(f => { document.fonts.add(f); }).catch(() => {});

/* ---------- Lines in the banner ---------- */
const LINES = {
  zh: [['一路有光', '愿你每一单都顺顺利利'], ['平安喜乐', '辛苦了，记得休息一下'], ['阳光满屋', '把太阳能带给更多家庭']],
  en: [['Bright Days Ahead', 'May every deal go smoothly'], ['Peace and Joy', 'You have worked hard. Take a short break'], ['Sunshine at Home', 'Bringing solar to more families']],
  ms: [['Hari Yang Cerah', 'Semoga setiap urusan berjalan lancar'], ['Damai dan Ceria', 'Anda sudah berusaha. Rehatlah sekejap'], ['Cahaya di Rumah', 'Bawa solar kepada lebih banyak keluarga']]
};
// The first line follows the Malaysian calendar day.
function today(lang) {
  const day = Number(new Date(Date.now() + 288e5).toISOString().slice(8, 10)), left = 25 - day, hi = GREETING[lang];
  if (left > 1) return [hi, { zh: `距离圣诞节还有 ${left} 天`, en: `${left} days to Christmas`, ms: `${left} hari lagi sebelum Krismas` }[lang]];
  if (left === 1) return [{ zh: '平安夜快乐', en: 'Merry Christmas Eve', ms: 'Selamat Malam Krismas' }[lang], { zh: '明天就是圣诞节', en: 'Christmas is tomorrow', ms: 'Esok Hari Krismas' }[lang]];
  if (left === 0) return [hi, { zh: '今天是圣诞节，愿你平安喜乐', en: 'Christmas is here. Peace and joy to you', ms: 'Hari ini Hari Krismas. Semoga damai dan ceria' }[lang]];
  return [hi, { zh: '新年也快到了', en: 'The new year is almost here', ms: 'Tahun baharu hampir tiba' }[lang]];
}
function captions(scene) {
  const box = document.createElement('div'); box.className = 'noel-lines'; box.setAttribute('aria-hidden', 'true');
  const main = document.createElement('p'), spark = document.createElement('i'), sub = document.createElement('small');
  box.append(main, spark, sub); scene.append(box);
  let turn = 0, timer = 0, room = 0, tall = 0, lang = '', still = false;
  const speak = () => { const l = (root.dataset.locale || root.lang || 'zh').slice(0, 2); return LINES[l] ? l : 'zh'; };
  function write() {
    lang = speak(); const list = [today(lang), ...LINES[lang]], [a, b] = list[turn % list.length];
    main.textContent = a; sub.textContent = b; main.lang = sub.lang = lang;
    // One size for the set, so the lines do not jump from turn to turn.
    let size = Math.min(tall * .27, 52); main.style.fontSize = size + 'px'; sub.style.fontSize = Math.max(12, Math.min(15, size * .36)) + 'px';
    const widest = Math.max(...list.map(x => { main.textContent = x[0]; return main.scrollWidth; })); main.textContent = a;
    if (widest > room) main.style.fontSize = (size = size * room / widest) + 'px';
    box.hidden = room < 210 || size < 20 || sub.scrollWidth > room; box.style.setProperty('--go', main.scrollWidth + 'px');
  }
  function show() {
    write(); if (box.hidden) return;
    still = lite(); if (still) { box.className = 'noel-lines on still'; return; }
    box.className = 'noel-lines'; void box.offsetWidth; box.classList.add('on');
  }
  function next() { if (box.hidden || lite()) return; box.classList.add('off'); setTimeout(() => { turn++; show(); }, 520); }
  return {
    place(left, width, height) { room = Math.floor(width); tall = height; box.style.left = left + 'px'; box.style.width = room + 'px'; greetingFont(speak()).then(show); },
    run(on) { if (on && !timer) timer = setInterval(next, 7500); if (!on && timer) { clearInterval(timer); timer = 0; } if (on && still !== lite()) show(); }
  };
}

const LENGTH = 4.95;
let epoch = 0;
function play(overlay, done) {
  const canvas = document.createElement('canvas'), back = document.createElement('canvas');
  const low = phone && lite(), show = tree(canvas, phone ? .62 : 1), paintSky = show && sky(back, phone ? 200 : 420);
  if (!paintSky) return false;
  style();
  canvas.className = 'noel-tree'; back.className = 'noel-sky'; canvas.setAttribute('aria-hidden', 'true'); back.setAttribute('aria-hidden', 'true');
  const words = document.createElement('p'); words.className = 'noel-words';
  const lang = (root.dataset.locale || root.lang || 'zh').slice(0, 2), text = GREETING[lang] || GREETING.zh;
  words.lang = lang; words.textContent = text;
  overlay.classList.add('noel'); overlay.prepend(back, canvas, words);
  const face = greetingFont(lang);
  let ready = false; face.then(() => { ready = true; });
  words.style.fontFamily = FONT;
  let share = low ? .5 : 1, ratio = low ? 1 : Math.min(devicePixelRatio || 1, 2), W, H, fit, lift;
  function layout() {
    W = overlay.clientWidth || innerWidth; H = overlay.clientHeight || innerHeight;
    const r = Math.min(ratio, Math.sqrt(3.4e6 / (W * H)));
    const a = W / H; fit = Math.min(.60, a * .92); lift = a < .8 ? .07 : .17;
    const base = H * (1 - (lift - 1.10 * fit)) / 2, size = lang === 'zh' ? Math.min(W * .115, H * .092) : Math.min(W * (lang === 'ms' ? .094 : .118), H * .088);
    words.style.fontSize = size + 'px'; words.style.top = Math.min(base + H * (a < .8 ? .052 : .04), H - size * 1.6) + 'px';
    show.size(W * r, H * r, a, fit, lift);
  }
  layout(); const resize = new ResizeObserver(layout); resize.observe(overlay);
  let began = 0, last = 0, leaving = 0, gaps = [], stop = false;
  const draw = t => show.draw(t, share);
  // The finished tree shrinks onto the one that already stands on the home page.
  function leave() {
    leaving = 1; overlay.classList.add('leaving');
    const box = document.querySelector('.noel-hero')?.getBoundingClientRect(), k = box && box.height > 60 && box.bottom < innerHeight ? box.height * HERO.fit / (H * fit) : 0;
    const go = k ? `translate(${box.left + box.width / 2 - W / 2 * k}px,${box.top + box.height * (1 - HERO.lift) / 2 - H * (1 - lift) / 2 * k}px) scale(${k})` : 'scale(1.04)';
    canvas.animate([{ transform: 'none', opacity: 1 }, { opacity: 1, offset: .82 }, { transform: go, opacity: 0 }], { duration: k ? 820 : 800, easing: 'cubic-bezier(.6,.02,.2,1)', fill: 'forwards' }).finished.then(done, done);
  }
  function frame(now) {
    if (stop) return;
    if (!overlay.isConnected) return end();
    if (!began) { began = epoch = now; try { sessionStorage.setItem('spower-intro-tab-christmas', '1'); } catch {} }
    const t = (now - began) / 1000;
    if (last && phone && gaps.length < 40) { gaps.push(now - last); if (gaps.length === 14 || gaps.length === 40) { const m = gaps.slice(-12).sort((a, b) => a - b)[6]; if (m > 26 && share > .4) { share *= .55; ratio = Math.max(1, ratio * .6); layout(); } } }
    last = now;
    paintSky(clock(), 1); draw(t);
    if (t > 3.05 && (ready || t > 3.5)) words.classList.add('on');
    if (t > LENGTH && !leaving) leave();
    requestAnimationFrame(frame);
  }
  function end() { if (stop) return; stop = true; resize.disconnect(); show.free(); }
  canvas.addEventListener('webglcontextlost', () => { if (!stop) { stop = true; done(); } });
  play.still = t => { stop = true; paintSky(60, 1); draw(t); words.classList.toggle('on', t > 3.05); };
  requestAnimationFrame(frame);
  return true;
}

/* ---------- Home: moving sky and the same tree in the banner ---------- */
const HERO = { fit: .70, lift: -.01 };
function home() {
  const host = document.querySelector('.workshop-snow'); if (!host || host.querySelector('.noel-sky')) return !!host;
  const canvas = document.createElement('canvas'); canvas.className = 'noel-sky'; canvas.setAttribute('aria-hidden', 'true');
  const paint = sky(canvas, phone ? 160 : 384); if (!paint) return true;
  style(); host.prepend(canvas);
  let id = 0, last = 0, lost = false, seen = true, banner = null, show = null, lines = null;
  const plant = () => {
    const scene = document.getElementById('vscene'); if (banner || !scene) return;
    banner = document.createElement('canvas'); banner.className = 'noel-hero'; banner.setAttribute('aria-hidden', 'true');
    show = tree(banner, .5); if (!show) return;
    scene.append(banner); root.classList.add('noel-banner');
    // The tree takes the free part of the banner: beside the search row when there is room, above it when there is not.
    const fit = () => {
      const box = scene.getBoundingClientRect(); if (!box.width) return;
      const text = [...scene.querySelectorAll('#vdate,#vtitle')].map(e => { const q = document.createRange(); q.selectNodeContents(e); return q.getBoundingClientRect(); });
      const row = [...scene.querySelectorAll('.library-search,#vgift')].map(e => e.getBoundingClientRect()).filter(r => r.width);
      const end = list => Math.max(box.left, ...list.map(r => r.right)), room = box.right - end([...text, ...row]);
      const beside = room > box.height * .8, left = beside ? end([...text, ...row]) : end(text), top = row.length ? Math.min(...row.map(r => r.top)) : box.bottom;
      const h = beside ? box.height : top - box.top - 2, w = Math.min(box.right - left, h * (beside ? 1.8 : 2.4));
      const shift = beside ? Math.min((box.right - left - w) / 2, box.width * .05 - h * .38) : 0;
      banner.style.display = w < 46 || h < 46 ? 'none' : ''; if (banner.style.display) return;
      banner.style.setProperty('--w', w + 'px'); banner.style.setProperty('--h', h + 'px'); banner.style.setProperty('--r', shift + 'px');
      const trunk = box.right - shift - w / 2, free = trunk - h * .40 - left - 36;
      lines ??= captions(scene); lines.place(left - box.left + 18, beside ? free : 0, h);
      const r = Math.min(devicePixelRatio || 1, 2), a = w / h;
      if (show) { show.size(w * r, h * r, a, HERO.fit, HERO.lift, Math.max(1, 1.5 - h / 900)); last = 0; wake(); }
    };
    const space = new ResizeObserver(fit); space.observe(scene); for (const e of scene.querySelectorAll('.library-search,#vgift,#vtitle')) space.observe(e);
    document.fonts?.ready.then(fit); new MutationObserver(fit).observe(root, { attributes: true, attributeFilter: ['data-locale', 'lang'] });
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(banner);
    // If the picture is ever lost, the film's still image returns.
    banner.addEventListener('webglcontextlost', () => { show = null; banner.remove(); root.classList.remove('noel-banner'); });
  };
  const resting = () => lost || document.hidden || root.classList.contains('off') || root.classList.contains('brand-opening-active') && !document.querySelector('.brand-opening.leaving');
  // Inside a tool the same sky lies behind the page, darker and slower. Only the open tool is drawn,
  // and it holds still while someone scrolls or types.
  const inside = new WeakMap();
  function tool(now) {
    const frame = [...document.querySelectorAll('.workspace-host iframe')].find(f => f.offsetWidth && getComputedStyle(f).visibility === 'visible' && f.classList.contains('loaded'));
    let doc; try { doc = frame?.contentDocument; } catch {}
    if (!doc?.body) return null;
    if (!inside.has(doc)) {
      const c = doc.createElement('canvas'), css = doc.createElement('style'), t = { quiet: 0, paint: sky(c, phone ? 128 : 256, frame.contentWindow), first: true };
      inside.set(doc, t); if (!t.paint) return t;
      c.className = 'noel-sky'; c.setAttribute('aria-hidden', 'true'); css.textContent = INSIDE; doc.head.append(css); doc.documentElement.append(c);
      const hush = ms => () => { t.quiet = performance.now() + ms; };
      doc.addEventListener('scroll', hush(260), { capture: true, passive: true }); doc.addEventListener('wheel', hush(260), { passive: true }); doc.addEventListener('touchmove', hush(260), { passive: true });
      doc.addEventListener('keydown', hush(1200), true); doc.addEventListener('input', hush(1200), true);
      c.addEventListener('webglcontextlost', () => { t.paint = null; c.remove(); });
    }
    const t = inside.get(doc);
    if (t.paint && (t.first || now > t.quiet)) { t.paint(clock(), .74); t.first = false; }
    return t;
  }
  const loop = now => {
    id = 0; if (resting()) { lines?.run(false); return; }
    const working = document.body.classList.contains('workspace-active');
    lines?.run(!working && seen);
    if (working) {
      if (now - last > 48) { last = now; const t = tool(now); if (!t || !lite()) id = requestAnimationFrame(loop); else if (t.first) id = requestAnimationFrame(loop); return; }
      id = requestAnimationFrame(loop); return;
    }
    // A slow drift looks the same at 30 frames and costs half as much.
    if (now - last > 31) { last = now; paint(clock(), 1); if (now - epoch < 6e3) epoch = now - 6e3; if (show && seen) show.draw((now - epoch) / 1000, 1); canvas.classList.add('on'); }
    else { id = requestAnimationFrame(loop); return; }
    if (!lite()) id = requestAnimationFrame(loop);
  };
  const wake = () => { if (!id && !resting()) id = requestAnimationFrame(loop); };
  plant(); if (!banner) { const wait = new MutationObserver(() => { plant(); if (banner) wait.disconnect(); }); wait.observe(root, { childList: true, subtree: true }); }
  canvas.addEventListener('webglcontextlost', () => { lost = true; canvas.remove(); });
  new MutationObserver(wake).observe(root, { attributes: true, attributeFilter: ['class', 'data-perf'] });
  new MutationObserver(wake).observe(document.body, { attributes: true, attributeFilter: ['class', 'data-active-tool'] });
  document.addEventListener('visibilitychange', wake); addEventListener('resize', wake); wake();
  return true;
}
window.NoelTree = { play, home };
})();
