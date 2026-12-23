/* The original theme and the New Year countdown: a moving sky behind the home page and every open tool,
   live particles over the banner, and rotating lines. Christmas has its own file (xmas26/tree.js).
   Without a real graphics chip nothing here starts, and the earlier still design stays. */
(() => {
const root = document.documentElement, theme = root.dataset.season;
if (theme !== 'original' && theme !== 'countdown') return;
const phone = !matchMedia('(hover:hover) and (pointer:fine)').matches || innerWidth < 760;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const lite = () => root.dataset.perf === 'lite' || calm.matches;
const malaysia = () => new Date(Date.now() + 288e5);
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
const hex = v => [1, 3, 5].map(i => parseInt(v.slice(i, i + 2), 16) / 255);
// hour, upper sky, lower sky, sun glow, first current, second current
const DAY = [[0, '#070c18', '#0f1a2c', '#5f74b8', '#4a78b8', '#7a6fc0'], [5.6, '#0a1020', '#161f34', '#6a70b4', '#5a7dba', '#a0709c'], [6.8, '#141a30', '#3a2434', '#ff8a5e', '#ff9d6a', '#e06f8e'],
  [8.6, '#0e1e31', '#173447', '#ffbf7a', '#ffc36e', '#5cb4dc'], [12, '#0b2036', '#12405a', '#ffd98a', '#ffd070', '#45b8ea'], [16.4, '#0f1f35', '#1d3a50', '#ffc775', '#ffbe62', '#56a9dc'],
  [18.4, '#1b1631', '#46233a', '#ff7350', '#ff9156', '#c060a8'], [19.6, '#120f26', '#241a36', '#b4688e', '#d0808a', '#7a66b8'], [21, '#080d1a', '#101b2e', '#5f74b8', '#4f7ebc', '#8a70bc'], [24, '#070c18', '#0f1a2c', '#5f74b8', '#4a78b8', '#7a6fc0']].map(([h, ...c]) => [h, ...c.map(hex)]);
const NIGHT = ['#0a0d2a', '#23123f', '#6a3fb0', '#ffc765', '#ff7f9e'].map(hex);
function colours() {
  if (theme === 'countdown') return NIGHT;
  const h = hour(), i = DAY.findIndex(k => k[0] > h), a = DAY[i - 1], b = DAY[i], f = (h - a[0]) / (b[0] - a[0]);
  return [1, 2, 3, 4, 5].map(n => a[n].map((v, k) => v + (b[n][k] - v) * f));
}
function sky(canvas, wide, view = window) {
  const gl = context(canvas, { alpha: false, powerPreference: 'low-power' });
  const p = gl && program(gl, 'attribute vec2 P;void main(){gl_Position=vec4(P,0.,1.);}', theme === 'original' ? SUNLIGHT : MIDNIGHT);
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
const FIREWORKS = COMMON + `uniform vec4 I;uniform float F;
vec3 tint(float n){return n<.25?vec3(1.,.80,.40):n<.45?vec3(.50,.88,1.):n<.65?vec3(1.,.50,.58):n<.83?vec3(.76,.60,1.):vec3(1.,.95,.85);}
void main(){E=0.;float k=K.x;
 if(k<.5){float P=5.6,off=K.y*P/7.,n=floor((T+off)/P),t=mod(T+off,P),s=K.y*13.+n*7.;
  vec2 c=vec2(.66+.31*fract(h(s)*.45+K.y*.381966),.15+.20*h(s+1.));float R0=(.19+.13*h(s+2.)),up=.95;vec3 col=tint(h(s+3.)),two=tint(h(s+4.));vec2 p;float b,z;
  if(t<up){float d=t-R.x*.34;float f=clamp(d/up,0.,1.);f=1.-(1.-f)*(1.-f);p=vec2(c.x+(1.-f)*.03*(h(s+5.)-.5)+(R.y-.5)*.006*R.x*4.,mix(.74,c.y,f)+R.x*R.x*.05);b=step(R.z,.22)*step(0.,d)*(1.-R.x)*.95;z=2.6;col=vec3(1.,.84,.55);}
  else{float d=max(t-up-R.x*.13,0.),e=1.-exp(-d*2.7);vec3 dir=normalize(K.zwy*vec3(1.,1.,0.)+vec3(0.,0.,(R.w-.5)*2.));float shell=step(.70,R.y);
   p=c+vec2(dir.x*I.w,dir.y)*R0*e*mix(1.,.52,shell)+vec2(0.,.055*d*d);b=(1.-smoothstep(1.1+R.z*.5,2.7+R.z,d))*(1.-.55*R.x);b*=mix(1.,.45+.55*sin(T*34.+R.w*90.),smoothstep(1.,1.7,d));col=mix(mix(vec3(1.),col,smoothstep(0.,.35,d)),two,shell);z=4.5-1.7*R.x+2.*exp(-d*6.);b*=1.55;if(R.z>.985){z+=34.*exp(-d*7.);b=max(b,.4*exp(-d*5.));p=c;}b*=step(0.,t-up);}
  if(F>.5){p.y=1.53-p.y;p.x+=sin(p.y*90.+T*3.)*.004;b*=.26*step(.775,p.y)*step(.95,I.z);}
  p.x=I.x+p.x*I.y;p.y*=I.z;put(p,z*mix(.7,1.,I.z),col,b);}
 else{float w=.5+.5*sin(K.z*26.-T*1.7),j=h(R.x+floor(T*.7+R.y));vec2 p=K.zw+(R.zw-.5)*vec2(.0052,.018);put(vec2(I.x+p.x*I.y,p.y*I.z),I.z<.95?0.:2.+2.*R.y+3.*step(.965,j),mix(vec3(1.,.72,.32),vec3(1.,.97,.86),w*.75),F>.5?0.:.42+.58*w);}
}`;
const DOT = 'precision mediump float;varying vec4 C;varying float E;void main(){vec2 d=gl_PointCoord*2.-1.;float r=dot(d,d);float a=max(exp(-r*3.4)-.034,0.)*C.a;vec3 o=C.rgb*a;gl_FragColor=vec4(o,min(1.,max(o.r,max(o.g,o.b))));}';
function particles(canvas) {
  const gl = context(canvas, { alpha: true, premultipliedAlpha: true });
  const p = gl && program(gl, theme === 'original' ? PANELS : FIREWORKS, DOT); if (!p) return null;
  let seed = 20270101; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, data = [], share = phone ? .6 : 1;
  const add = (...k) => data.push(rnd(), rnd(), rnd(), rnd(), ...k);
  if (theme === 'original') [[0, 300], [1, 620], [2, 240], [3, 110]].forEach(([k, n]) => { for (let i = 0; i < n * share; i++) add(k, 0, 0, 0); });
  else {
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
    draw(t) { gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform1f(p.u('T'), t); if (theme === 'countdown') { gl.uniform1f(p.u('F'), 1); gl.drawArrays(gl.POINTS, 0, count); gl.uniform1f(p.u('F'), 0); } gl.drawArrays(gl.POINTS, 0, count); }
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
  const h = hour(), hello = h < 5 || h >= 18.5 ? [pick('晚上好', 'Good evening', 'Selamat malam'), pick('今天辛苦了，早点休息', 'Well done today. Rest early', 'Syabas hari ini. Rehat awal')]
    : h < 12 ? [pick('早上好', 'Good morning', 'Selamat pagi'), pick('新的一天，从阳光开始', 'A new day starts with sunshine', 'Hari baharu bermula dengan cahaya')]
    : h < 14 ? [pick('中午好', 'Good afternoon', 'Selamat tengah hari'), pick('记得吃饭，下午继续', 'Remember to have lunch', 'Jangan lupa makan tengah hari')]
    : [pick('下午好', 'Good afternoon', 'Selamat petang'), h >= 17 ? pick('收工前，喝口水', 'Have some water before you finish', 'Minum air dahulu sebelum pulang') : pick('今天的阳光，正在变成电', 'Today’s sunshine is becoming power', 'Cahaya hari ini sedang menjadi tenaga')];
  return [hello, [pick('一路有光', 'Light all the way', 'Cahaya sepanjang jalan'), pick('愿你每一单都顺顺利利', 'May every deal go smoothly', 'Semoga setiap urusan berjalan lancar')], [pick('阳光满屋', 'Sunshine at home', 'Cahaya di rumah'), pick('把太阳能带给更多家庭', 'Bringing solar to more families', 'Bawa solar kepada lebih banyak keluarga')]];
}
const fonts = {};
const lettering = () => theme === 'original' ? Promise.resolve() : fonts[tongue() === 'zh' ? 'zh' : 'latin'] ??= new FontFace(tongue() === 'zh' ? 'Scene Zh' : 'Scene Latin', `url(/festival/${tongue() === 'zh' ? 'newyear-zh' : 'xmas26/noel-latin'}.woff2)`).load().then(f => { document.fonts.add(f); }).catch(() => {});
function captions(host) {
  const box = document.createElement('div'); box.className = 'scene-lines'; box.setAttribute('aria-hidden', 'true');
  const main = document.createElement('p'), spark = document.createElement('i'), sub = document.createElement('small'); box.append(main, spark, sub); host.append(box);
  let turn = 0, timer = 0, room = 0, tall = 0, still = false;
  function show() {
    const list = lines(), [a, b] = list[turn % list.length]; let size = Math.min(tall * (theme === 'original' ? .15 : .19), 50);
    main.style.fontSize = size + 'px'; sub.style.fontSize = Math.max(12, Math.min(15, size * .38)) + 'px'; sub.textContent = b;
    const widest = Math.max(...list.map(x => { main.textContent = x[0]; return main.scrollWidth; })); main.textContent = a;
    if (widest > room) main.style.fontSize = (size = size * room / widest) + 'px';
    box.hidden = room < 170 || size < 19 || sub.scrollWidth > room; if (box.hidden) return;
    box.style.setProperty('--go', main.scrollWidth + 'px'); still = lite(); box.className = 'scene-lines'; void box.offsetWidth; box.classList.add('on'); box.classList.toggle('still', still);
  }
  function next() { if (box.hidden || lite()) return; box.classList.add('off'); setTimeout(() => { turn++; show(); }, 520); }
  return {
    place(left, width, height, top) { const w = Math.floor(width); box.style.left = left + 'px'; box.style.width = w + 'px'; box.style.top = top + 'px'; if (w === room && height === tall && box.lang === tongue()) return; room = w; tall = height; box.lang = tongue(); lettering().then(show); },
    run(on) { if (on && !timer) timer = setInterval(next, 7500); if (!on && timer) { clearInterval(timer); timer = 0; } if (on && still !== lite()) show(); }
  };
}

/* ---------- Colours of the pages ---------- */
const O = '#v3#v3[data-workshop-ready][data-season=original].scene-live', N = '#v3#v3[data-workshop-ready][data-season=countdown].scene-live';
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
[data-season=countdown] .scene-lines p{font-family:"Scene Zh","Scene Latin",Georgia,"Songti SC",serif;font-weight:400;color:#fff0cc;text-shadow:0 0 16px #ffc76a99,0 0 3px #0a0d2a}
[data-season=countdown] .scene-lines small{color:#e9e2ff;text-shadow:0 1px 8px #0a0d2a,0 0 3px #0a0d2a}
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
html${N}{
 & #vrail#vrail{background:linear-gradient(#0c0f2ed1,#1a1138d9 70%,#0d0f2cd1)!important}
 & #vscene::after{display:none!important}
 & #vgrid .vc{background-color:#17123cde!important}
 & #tool-library .library-tabs button[aria-pressed=true]{background:linear-gradient(110deg,#ffe3a1,#f7bd58)!important;color:#2a1b04!important}
 & spower-notices{--notice-face:linear-gradient(110deg,#231a52ed,#151339ed);--notice-more:#17143d}
 & .soft-login-content{background:linear-gradient(110deg,#231a52ed,#151339ed)!important;border-color:#ffd98a3d!important}
 & :is(.library-search,#vactions .sp-select-trigger,.appearance-options){background:#0c0e2ce0!important;border-color:#ffd98a38!important}
 & #discover30{background:linear-gradient(105deg,#33226ae6,#1c1748e6)!important;border-color:#ffd98a4d!important}
}}`;
const GLASS = theme === 'original' ? ['#152433d9', '#0e1824e0'] : ['#1a1546d9', '#100f33e0'];
const INSIDE = `@media screen{.scene-sky{position:fixed!important;inset:0;width:100%!important;height:100%!important;z-index:-1;pointer-events:none;will-change:transform;animation:scene-in 1.2s ease both}
@keyframes scene-in{from{opacity:0}}
html#tool3#tool3 body{background:transparent!important}
html:not(#tool3) body:not(.reviewing,.viewSheet) .workspace>:is(.editor,.steps,.summary){background:linear-gradient(150deg,${GLASS[0]},${GLASS[1]})!important}
${theme === 'original' ? `html#tool3#tool3 spower-notices{--notice-face:linear-gradient(110deg,#1a2a39,#111c28);--notice-more:#121e2b}
html#tool3#tool3 body nav.standalone-nav #open-full-proposal{background:linear-gradient(110deg,#ffe3a1,#f7bd58)!important;color:#2a1b04!important;border-color:#ffe3a1!important}
html#tool3#tool3 body main .brief-ribbon :is(button,a):not(:disabled){background:linear-gradient(110deg,#ffe3a1,#f7bd58)!important;color:#2a1b04!important;box-shadow:none!important}
html#tool3#tool3 body main :is(.monthly strong,.amount-field span){color:#ffd98a!important}
html#tool3#tool3 body nav.standalone-nav{background:linear-gradient(100deg,#0e1a28,#14293b)!important}
html:not(#tool3) body:not(.reviewing,.viewSheet) header.topbar{background:linear-gradient(100deg,#0e1a28,#14293b)!important}` : `html#tool3#tool3 spower-notices{--notice-face:linear-gradient(110deg,#231a52,#151339);--notice-more:#17143d}`}}
@media not screen{.scene-sky{display:none!important}}`;

/* ---------- Home ---------- */
function start(host) {
  const canvas = document.createElement('canvas'); canvas.className = 'scene-sky'; canvas.setAttribute('aria-hidden', 'true');
  const paint = sky(canvas, phone ? 160 : 384); if (!paint) return;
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
        right = strip ? 0 : edge - wide + wide * 538 / 900;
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
  const resting = () => lost || document.hidden || root.classList.contains('off') || root.classList.contains('brand-opening-active') && !document.querySelector('.brand-opening.opening-leaving');
  // Inside a tool only the open one is drawn, darker and slower, and it holds still while someone scrolls or types.
  const inside = new WeakMap();
  function tool(now) {
    const frame = [...document.querySelectorAll('.workspace-host iframe')].find(f => f.offsetWidth && getComputedStyle(f).visibility === 'visible' && f.classList.contains('loaded'));
    let doc; try { doc = frame?.contentDocument; } catch {}
    if (!doc?.body) return null;
    if (!inside.has(doc)) {
      const c = doc.createElement('canvas'), css = doc.createElement('style'), t = { quiet: 0, paint: sky(c, phone ? 128 : 256, frame.contentWindow), first: true };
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
