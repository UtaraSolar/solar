import {seasonal,mountScene} from '../xmas26/season-pack.mjs?v=2026.12.15-1';
const theme=seasonal(), key='ag-opening-v2-'+theme;
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const base=document.querySelector('.beta-opening');
const dialog=document.createElement('dialog');
const stop=new AbortController(), options={signal:stop.signal};
let timer, video, done=false, leaving=false;
let rose;try{rose=roseStage()}catch{}
function reveal(duration=560){
 if(done||leaving)return;
 if(motion.matches||document.hidden||!dialog.open||!dialog.animate)return finish();
 leaving=true;
 try{rose?.dock(duration>300)}catch{}
 clearTimeout(timer);
 video?.pause();
 timer=setTimeout(finish,duration+100);
 dialog.animate([{opacity:1},{opacity:0}],{
  duration,easing:'cubic-bezier(.4,0,.2,1)',fill:'forwards'
 }).finished.then(finish,finish);
}
function finish(){
 if(done)return;
 done=true;
 try{rose?.dock(false)}catch{}
 clearTimeout(timer);
 stop.abort();
 if(video){video.pause();video.removeAttribute('src');video.load()}
 if(dialog.open)dialog.close();
 dialog.remove();
 base?.remove();
 const banner=document.createElement('script');
 banner.src='../team-return-mochi.js?v=20261027-inline2';
 document.head.append(banner);
}
function openIntro(){
 if(!base||window!==parent||motion.matches||navigator.connection?.saveData||location.hash||
 document.activeElement!==document.body||performance.getEntriesByType('navigation')[0]?.type==='back_forward')return finish();
 try{if(sessionStorage.getItem(key))return finish()}catch{}
 const en=document.documentElement.lang.startsWith('en');
 const [greeting,color]=({
 christmas:['Merry Christmas','#093d34'],countdown:['Happy New Year 2027','#282354'],
 cny:[en?'Happy Lunar New Year':'新春快乐','#721723'],raya:['Selamat Hari Raya','#095348'],
 original:['','#142526']
 })[theme]||['','#142526'];
 dialog.id='agIntro';
 dialog.setAttribute('aria-label','SPOWER · Agreement Workspace');
 dialog.style.setProperty('--tint',color);
 const skip=document.createElement('button');
 skip.type='button';skip.id='agOpeningSkip';skip.textContent=en?'Skip opening':'跳过开屏';
 skip.onclick=()=>reveal(240);
 dialog.append(skip);
 if(theme==='christmas'&&rose){
  dialog.className='rose-opening';
  const logo=new Image();logo.alt='SPOWER Solar Energy';logo.src='./festival/xmas26/spower-opening-logo.png';dialog.append(logo);
 }else if(theme==='christmas'){
  video=document.createElement('video');
  const root='./festival/xmas26/';
  video.muted=true;video.playsInline=true;video.disablePictureInPicture=true;
  video.setAttribute('aria-hidden','true');
  dialog.className='brand-opening festive-live';
  skip.className='opening-skip';
  skip.textContent='跳过 · Skip';
  const logo=new Image();
  logo.className='xmas26-logo';
  logo.alt='SPOWER Solar Energy';
  logo.src=root+'spower-opening-logo.png';
  dialog.append(logo);
  video.className='xmas26-intro';
  video.onplaying=()=>video.style.opacity='1';
  video.onerror=()=>reveal(240);
  video.onended=()=>reveal();
  video.poster=root+'first.jpg';
  video.src=root+'intro.mp4';
  dialog.append(video);
 }else{
  dialog.append(base.querySelector('img'),base.querySelector('strong'));
 }
 const title=document.createElement('div');
 title.textContent=greeting;
 const label=document.createElement('small');
 label.textContent='AGREEMENT WORKSPACE';
 if(!video)dialog.append(title,label);
 document.body.append(dialog);
 dialog.oncancel=event=>{event.preventDefault();reveal(240)};
 window.addEventListener('pagehide',finish,options);
 window.addEventListener('beforeprint',finish,options);
 motion.addEventListener('change',finish,options);
 dialog.showModal();
 if(dialog.classList.contains('rose-opening'))rose.enter();
 else if(!video&&theme!=='original'){
  const dispose=mountScene(dialog,{theme,signal:stop.signal,say:(cn,eng)=>en?eng:cn});
  const canvas=dialog.querySelector('.fest-canvas');
  if(canvas)canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:-1;opacity:.8';
 }
 try{sessionStorage.setItem(key,'1')}catch{}
 timer=setTimeout(()=>reveal(),video?8500:theme==='christmas'?4000:1650);
 if(video){
  celebrate(dialog,dialog.querySelector('.xmas26-logo'),video);
  video.play().catch(()=>reveal(240));
 }
}
try{openIntro()}catch{finish()}
function celebrate(overlay, logo, movie) {
  const sky=document.createElement('canvas');
  sky.className='christmas-spark';
  sky.setAttribute('aria-hidden','true');
  overlay.classList.add('festive-live');
  overlay.append(sky);
  const ctx=sky.getContext('2d');
  let w,h,sx,sy,displayHeight,tap=-10;
  function layout(){
    w=overlay.clientWidth;h=overlay.clientHeight;
    const ratio=Math.min(devicePixelRatio,2);
    sky.width=w*ratio;sky.height=h*ratio;
    ctx.setTransform(ratio,0,0,ratio,0,0);
    displayHeight= getComputedStyle(movie).objectFit==='cover' ? Math.max(movie.clientHeight,movie.clientWidth*9/16) : Math.min(h,w*9/16);
    const box=logo.getBoundingClientRect();
    sx=box.left+box.width*.155;sy=box.top+box.height*.46;
  }
  const resize=new ResizeObserver(layout);
  resize.observe(overlay);resize.observe(logo);layout();
  logo.addEventListener('pointerdown',()=>{tap=movie.currentTime});
  function sparkle(x,y,r){
    ctx.beginPath();ctx.moveTo(x-r,y);ctx.lineTo(x+r,y);ctx.moveTo(x,y-r*1.35);ctx.lineTo(x,y+r*1.35);ctx.stroke();
  }
  function draw(){
    if(!movie.isConnected||!overlay.isConnected){resize.disconnect();return}
    const t=movie.currentTime;
    const pulse=Math.exp(-(((t-2.1)/.24)**2))+Math.exp(-(((t-.34)/.17)**2))+Math.exp(-(((t-tap)/.23)**2));
    logo.style.filter='drop-shadow(0 0 '+(2+12*pulse)+'px rgba(255,196,62,'+Math.min(1,.24+.68*pulse)+'))';
    ctx.clearRect(0,0,w,h);
    ctx.strokeStyle='#fff6cf';ctx.fillStyle='#fff';ctx.lineWidth=1.3;
    for(let i=1;i<115;i++){
      const x=(i*.618034%1)*w,y=((i*.41397%1)*h+12*t)%h;
      if(Math.abs(y-h/2)<displayHeight/2)continue;
      ctx.globalAlpha=.36+.25*Math.sin(i+t*2);
      if(i%9===0)sparkle(x,y,2);else ctx.fillRect(x,y,1.6,1.6);
    }
    ctx.shadowColor='#ffc64c';ctx.shadowBlur=9;
    for(const start of [.03,2.09]){
      for(let i=0;i<35;i++){
        const f=(t-start-i*.007)/(start<1?.43:.78);
        if(f<0||f>1)continue;
        const u=start<1?f:1-f;
        const x=sx+(w/2-sx)*u+Math.sin(Math.PI*u)*Math.min(w*.2,128)*(start<1?-1:1);
        const y=sy+(h/2+displayHeight*(start<1?.243:-.356)-sy)*u;
        ctx.globalAlpha=(1-i/35)*.95;
        sparkle(x,y,i===0?7:1.8);
      }
    }
    for(const start of [2.87,tap]){
      const f=(t-start)/.78;
      if(f>=0&&f<1)for(let i=0;i<24;i++){
        const a=i*Math.PI/12,r=(12+f*54)*(1+i%3*.25);
        ctx.globalAlpha=1-f;sparkle(sx+r*Math.cos(a),sy+r*Math.sin(a),3*(1-f));
      }
    }
    ctx.globalAlpha=1;ctx.shadowBlur=0;
    requestAnimationFrame(draw);
  }
  draw();
}

function createRoseSnow(canvas) {
  canvas.width = 800;
  canvas.height = 480;

  const c = canvas.getContext('2d');
  if (!c) return null;

  const small = matchMedia('(max-width:700px)');
  const reduce = matchMedia(
    '(prefers-reduced-motion: reduce)'
  );

  let seed = 53;

  const random = () =>
    ((seed = seed * 16807 % 2147483647)
      / 2147483647);

  const pts = Array.from(
    { length: 10700 },
    () => [
      random(),
      random() * 6.283,
      random(),
      random(),
      random()
    ]
  );

  // 香槟金、玫瑰粉、银白
  const sprites = [
    '#ffe29f',
    '#ffbcdc',
    '#fff6ff'
  ].map(color => {
    const a = document.createElement('canvas');
    a.width = a.height = 24;

    const g = a.getContext('2d');

    const h = g.createRadialGradient(
      12, 12, 0,
      12, 12, 12
    );

    h.addColorStop(0, '#fff');
    h.addColorStop(.21, color);
    h.addColorStop(.45, color + '50');
    h.addColorStop(1, color + '00');

    g.fillStyle = h;
    g.fillRect(0, 0, 24, 24);

    return a;
  });

  function dot(x, y, d, brightness, type) {
    c.globalAlpha = brightness;
    c.drawImage(
      sprites[type],
      x - d / 2,
      y - d / 2,
      d,
      d
    );
  }

  const { sin, cos } = Math;

  // t 使用秒
  function draw(t) {
    c.clearRect(0, 0, 800, 480);
    c.globalCompositeOperation = 'lighter';

    let p = Math.min(1, t / 2.45);
    p = p * p * (3 - 2 * p);

    const rot = -.65 * Math.max(0, t - 2.45);

    const count = small.matches
      ? 5500
      : 10700;

    for (let i = 0; i < count; i++) {
      const [u, a, v, w, z] = pts[i];

      const f =
        .64 + .35 * sin(a + t * (1 + v * 3));

      // 第一层：背景飘雪
      if (i % 10 === 0) {
        dot(
          800 * z,
          (w * 490 + t * (8 + 15 * u)) % 490,
          2 + 6 * v,
          .7 * f,
          2
        );
        continue;
      }

      // 第二层：金色星尘地面
      if (i % 10 < 6) {
        const b =
          a + t * (.12 + w * .09);

        const d =
          47 + 345 * u
          + 7 * sin(4 * b + u * 29);

        dot(
          400 + d * cos(b),
          329 + .32 * d * sin(b) + v * 9,
          3 + 4 * w,
          (1 - u)
            * (.24 + .68 * z)
            * (.65 + .35 * cos(d * .24 - t * 3))
            * f,
          i % 3 ? 0 : 1
        );

        continue;
      }

      // 第三层：螺旋圣诞树
      if (u > p) continue;

      const k = 1 - u;

      const b =
        (i % 10 === 9 ? a : u * 30.4)
        + rot;

      const d =
        110 * k *
        (
          i % 10 === 9
            ? Math.sqrt(v)
            : 1 + (v - .5) * .2
        );

      dot(
        400 + d * sin(b),
        325 - u * 267
          + d * .36 * cos(b)
          + (w - .5) * (3 + 16 * k),
        3 + z * z * 8,
        Math.min(
          1,
          (1.05 + .38 * cos(b)) * f
        ),
        i % 7 ? 1 : 2
      );
    }

    // 第四层：移动六角星
    const a = p * 30.4 + rot;

    const x =
      400 + 110 * (1 - p) * sin(a);

    const y =
      325 - p * 280
      + 40 * (1 - p) * cos(a);

    dot(
      x,
      y,
      84,
      .5 + .18 * sin(t * 4),
      0
    );

    c.globalAlpha = 1;
    c.fillStyle = '#fff3cd';
    c.beginPath();

    for (let j = 0; j < 12; j++) {
      const b = j * Math.PI / 6;
      const d = j % 2
        ? 7
        : 17 + 2 * sin(t * 4);

      c.lineTo(
        x + d * sin(b),
        y - d * cos(b)
      );
    }

    c.fill();
  }

  return {
    draw,
    small,
    reduce
  };
}


function roseStage(){
 const hero=document.querySelector('.intro');
 if(!hero)return;
 const slot=document.createElement('span'),tree=document.createElement('canvas');
 slot.className='rose-stage';tree.className='rose-tree';
 slot.setAttribute('aria-hidden','true');tree.setAttribute('aria-hidden','true');
 const art=createRoseSnow(tree),dust=cardDust(hero);
 if(!art)return;
 let id=0,last=0,time=4,visible=false,full=false;
 function draw(now){
  // Keep the full-density opening; once docked, reuse the tree frame.
  // The tree is the cost; stardust is cheap, so it keeps full density at ~15fps.
  const frameMs=full?(art.small.matches?40:32):66;
  if(now-last>=frameMs){
   time+=(now-last)/1000;last=now;
   if(full)art.draw(time);else dust.paint(time);
  }
  id=requestAnimationFrame(draw);
 }
 function sync(){
  cancelAnimationFrame(id);
  if(document.hidden||(!visible&&!full))return;
  if(motion.matches||navigator.connection?.saveData){art.draw(4);return}
  last=performance.now();id=requestAnimationFrame(draw);
 }
 const observer=new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()});
 function refresh(){
  if(document.documentElement.dataset.festival==='christmas'){
   if(!slot.isConnected){
    hero.append(slot);dust.start();observer.observe(slot);
    if(!full){slot.append(tree);art.draw(4)}
   }
  }else{
   observer.disconnect();visible=false;dust.stop();slot.remove();sync();
  }
 }
 new MutationObserver(refresh).observe(document.documentElement,{attributes:true,attributeFilter:['data-festival']});
 document.addEventListener('visibilitychange',sync);
 motion.addEventListener('change',sync);
 document.documentElement.dataset.rose='ready';
 refresh();
 return {
  enter(){
   full=true;time=0;dialog.append(tree);art.draw(0);sync();
  },
  dock(animate){
   if(!full)return;
   full=false;
   const a=tree.getBoundingClientRect();
   slot.append(tree);
   if(time<2.45){time=4;art.draw(time)}
   const b=tree.getBoundingClientRect();
   if(animate&&b.height&&b.top>=0&&b.bottom<innerHeight&&tree.animate){
    const dx=a.left+a.width/2-b.left-b.width/2,dy=a.top+a.height/2-b.top-b.height/2;
    const flyer=tree.cloneNode();flyer.getContext('2d').drawImage(tree,0,0);flyer.style.cssText='position:fixed;left:'+a.left+'px;top:'+a.top+'px;width:'+a.width+'px;height:'+a.height+'px';dialog.append(flyer);flyer.animate([{transform:'none'},{transform:'translate('+(-dx)+'px,'+(-dy)+'px) scale('+b.height/a.height+')'}],{duration:470,easing:'cubic-bezier(.22,.8,.25,1)'});
   }
   sync();
  }
 };
}
function arrangeActions(){
 const actions=document.querySelector('.ag-vote-actions'),explain=document.getElementById('clauseExplanations');
 if(actions&&explain&&explain.parentElement!==actions){explain.before(actions);actions.prepend(explain)}
 const footer=document.querySelector('.nav-footer');
 if(!footer||document.querySelector('#draftMore'))return;
 const toggle=document.createElement('button');
 toggle.id='draftMore';toggle.type='button';toggle.setAttribute('aria-expanded','false');
 const label=()=>{const en=document.documentElement.lang.startsWith('en');toggle.textContent=footer.classList.contains('expanded')?(en?'Show less −':'收起 −'):(en?'More drafts +':'更多草稿 +')};
 toggle.onclick=()=>{toggle.setAttribute('aria-expanded',String(footer.classList.toggle('expanded')));label()};
 footer.querySelector('#newDraft').after(toggle);label();
 new MutationObserver(label).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
}
function alignActions(){
 arrangeActions();
 if(document.querySelector('.intro .ag-vote-actions #clauseExplanations')&&document.querySelector('#draftMore'))ready.disconnect();
}
const ready=new MutationObserver(alignActions);
ready.observe(document.querySelector('main'),{childList:true,subtree:true});alignActions();



function cardDust(card){
 const c=document.createElement('canvas'),g=c.getContext('2d');
 c.className='ag-stardust';c.setAttribute('aria-hidden','true');
 let seed=914,w,h,px=-1,py=-1;
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
const dust=Array.from({length:2800},()=>[rnd(),rnd(),rnd(),rnd(),rnd()]);

 function resize(){
  w=card.clientWidth;h=card.clientHeight;
  const d=Math.min(devicePixelRatio,2);c.width=w*d;c.height=h*d;g.setTransform(d,0,0,d,0,0);
 }
 const size=new ResizeObserver(()=>{resize();paint(4)});
 function paint(t){
  if(!w||!h||!g)return;
  const mobile=w<600;
  g.clearRect(0,0,w,h);g.globalCompositeOperation='lighter';
  const n=mobile?750:Math.min(dust.length,w*2.3);
 for(let i=0;i<n;i++){
 const [a,b,z,f,u]=dust[i],sky=i%4===0,x=(a+.003*t*(1+z))%1;
 const wave=.78+.13*Math.sin(6*x+.7*t)+.035*Math.sin(18*x+t+f*2);
 let y=sky?(b+t*(z+1)*.01)%1:wave+(b-.5)*(.075+.46*u*u)+.07*Math.sin(x*9+z*3+t*.4);
 const dist=Math.hypot((x-px)*w,(y-py)*h),shine=(1-Math.min(dist/130,1))**2;
 const quiet=x<(mobile?.58:.39)&&y>.16&&y<.84?.33:1;
 g.globalAlpha=Math.min(.95,(.23+.77*z)*(.63+.35*Math.sin(6*f+t*(1+u)))*quiet*(sky?.97:.77)+shine*.37);
 g.fillStyle=i%3?'#ffc38e':'#ff91c2';
 const r=sky?.55+1.45*z:.55+1.05*z;
 g.fillRect(x*w,y*h,r,r);
 if(i%83===0){g.fillRect(x*w-2,y*h,5,.8);g.fillRect(x*w,y*h-2,.8,5)}
 }
 
  g.globalAlpha=1;
 }
 function move(e){const r=card.getBoundingClientRect();px=(e.clientX-r.left)/w;py=(e.clientY-r.top)/h}
 function leave(){px=py=-1}
 return {paint,start(){card.append(c);resize();paint(4);size.observe(card);card.addEventListener('pointermove',move);card.addEventListener('pointerleave',leave)},
 stop(){size.disconnect();c.remove();card.removeEventListener('pointermove',move);card.removeEventListener('pointerleave',leave)}};
}
