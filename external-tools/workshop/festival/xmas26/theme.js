(() => {
  const assets = new URL('.', document.currentScript.src);
  const start = Date.parse('2026-12-15T00:00:00+08:00');
  const end = Date.parse('2026-12-27T00:00:00+08:00');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const active = () => true &&
    !reduced.matches && !navigator.connection?.saveData;
  const root = document.documentElement;
  let bg, css, intro, outside=false;
  // The film belongs to the home hero. A tool never waits behind its 1.4 MB.
  const inTool = () => document.body.classList.contains('workspace-active') || /^#(ag|roi|credit|quotation)$/.test(location.hash);
  function video(name) {
    const el = document.createElement('video');
    el.muted = true;
    el.playsInline = true;
    el.setAttribute('aria-hidden','true');
    el.src = new URL(name + '.mp4', assets);
    el.className = 'xmas26-' + name;
    return el;
  }
  function stop(el) {
    if (!el) return;
    el.remove();
    el.pause();
    el.removeAttribute('src');
    el.load();
  }
  function sync() {
    if (!active()) {
      if(root.classList.contains('xmas26'))root.classList.remove('xmas26');
      stop(bg); stop(intro); css?.remove();
      bg = intro = css = null;
      return;
    }
    if (!css) {
      css = document.createElement('style');
      css.textContent = `
        .xmas26-intro,.xmas26-background {position:fixed; inset:0; width:100%;height:100%;object-fit:cover;pointer-events:none}
        .xmas26-intro {z-index:5;opacity:0;object-fit:contain;background:transparent}
        .brand-opening > .xmas26-logo {
          position:absolute; z-index:6; pointer-events:none;
          top:calc(env(safe-area-inset-top,0px) + clamp(10px,2.5vh,32px));
          left:calc(env(safe-area-inset-left,0px) + clamp(12px,2.5vw,48px));
          width:clamp(108px,16vw,240px); height:auto; max-width:32vw;
          filter:drop-shadow(0 2px 7px #000a);
          animation:xmas26-logo-in .55s ease-out both;
        }
        @keyframes xmas26-logo-in {from{opacity:0;transform:translateY(-5px)}to{opacity:1;transform:none}}
        .brand-opening:has(.xmas26-intro) .opening-skip {z-index:6}
        .xmas26-background {z-index:0;opacity:0;transition:opacity .6s}
        .xmas26 body:not(.workspace-active)>.xmas26-background {opacity:.31}
        .xmas26 .workspace-atmosphere,.xmas26 .festival-ambient[data-theme=christmas] {display:none!important}
        @media print {.xmas26-background,.xmas26-intro {display:none}}
      `;
      document.head.append(css);
    }
    // The banner draws its own tree; the 1.4 MB film is only for browsers that cannot.
    if (root.classList.contains('noel-banner')) {
      if (bg) { stop(bg); bg = null; }
      if (!root.classList.contains('xmas26')) root.classList.add('xmas26');
      return;
    }
    if (inTool()) {
      if (bg && bg.readyState < 4) { stop(bg); bg = null; }
      else bg?.pause();
      if (!root.classList.contains('xmas26')) root.classList.add('xmas26');
      return;
    }
    if (!bg) {
      bg = video('background');
      bg.loop = true;
      bg.onplaying = () => { if (bg?.isConnected) root.classList.add('xmas26'); };
      bg.onerror = () => root.classList.remove('xmas26');
      document.body.prepend(bg);
    }
    if (root.classList.contains('brand-opening-active') || root.classList.contains('off') || outside || document.hidden) bg.pause();
    else if (bg.paused) bg.play().catch(()=>{});
  }
  document.addEventListener('DOMContentLoaded', () => {
    const overlay = document.querySelector('.brand-opening');
    const skip = overlay?.querySelector('.opening-skip');
    if (active() && window.NoelTree) {
      // The home layer is built by workspace.mjs a moment later.
      const wait = new MutationObserver(() => { if (NoelTree.home()) wait.disconnect(); });
      if (!NoelTree.home()) wait.observe(document.body, { childList: true });
    }
    if (active() && skip && root.classList.contains('brand-opening-active') && window.NoelTree?.play(overlay, () => skip.click())) {
      // The particle tree is playing; the film below stays as the fallback.
    } else if (active() && skip && root.classList.contains('brand-opening-active')) {
      intro = video('intro');
      const movie = intro;
      movie.poster = new URL('first.jpg',assets);
      movie.onplaying = () => {
        if (!movie.isConnected) return;
        movie.style.opacity = '1';
        overlay.querySelector('.first-frame')?.remove();
      };
      movie.onended = () => {
        if (parent!==window && location.search.includes("tour=1")) return;
        overlay.style.transition='opacity .38s ease';
        overlay.style.opacity='0';
        setTimeout(()=>skip.click(),390);
      };
      movie.onerror = () => skip.click();
      overlay.append(movie);
      if(overlay.querySelector('.xmas26-logo'))celebrate(overlay,overlay.querySelector('.xmas26-logo'),movie);
      movie.play().catch(()=>skip.click());
      const watcher = new MutationObserver(() => {
        if (!overlay.isConnected) {
          watcher.disconnect(); stop(movie); intro = null;
        }
      });
      watcher.observe(document.body,{childList:true});
    }
    sync();
    const scene=document.getElementById('vscene');
    if(scene && 'IntersectionObserver' in window)new IntersectionObserver(([entry])=>{outside=!entry.isIntersecting;sync()}).observe(scene);
    reduced.addEventListener('change',sync);
    document.addEventListener('visibilitychange',sync);
    addEventListener('hashchange',sync);
    new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:['class']});
    new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:["class"]});
    const timer = setInterval(()=>{sync();if(Date.now()>=end) clearInterval(timer)},60000);
  },{once:true});
})();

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
