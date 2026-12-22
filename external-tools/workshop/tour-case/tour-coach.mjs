// Mochi inside the sample tool: walks to the spot, says one line, and lets the visitor try it.
// It sits in the page flow beside its target, so it can never cover a figure.
const calm=matchMedia('(prefers-reduced-motion: reduce)');
const CSS=`html[data-flow7-tool] .coach.coach.coach{display:flex!important}.coach{align-items:flex-end;gap:10px;margin:4px 0 12px;grid-column:1/-1;font:600 16px/1.45 system-ui,sans-serif;scroll-margin:14px;min-width:0}
.coach svg{flex:none;width:74px;height:70px;overflow:visible}.coach-say{position:relative;min-width:0;flex:0 1 auto;max-width:560px;padding:11px 15px;border-radius:16px 16px 16px 4px;background:#fff6e4;color:#2c211b;box-shadow:0 6px 22px #0005}
.coach-say p.coach-line{margin:0!important;font:inherit!important;color:#2c211b!important;opacity:1!important;text-wrap:pretty;letter-spacing:0}.coach-say b{color:#a8431f!important;font-variant-numeric:tabular-nums}
.coach-do{display:flex;flex-wrap:wrap;gap:7px;margin-top:9px;align-items:center}.coach-do button{font:700 15px system-ui;min-height:44px;padding:0 15px;border-radius:12px;border:2px solid #d9b98a;background:#fff;color:#2c211b;cursor:pointer;width:auto;margin:0}
.coach-do button[aria-pressed=true]{background:#20414f;border-color:#20414f;color:#fff}.coach-do input[type=range]{width:min(320px,58vw);min-height:44px;margin:0;accent-color:#c4562f;padding:0;border:0;background:none;box-shadow:none}
.coach :focus-visible{outline:3px solid #2b7f8f!important;outline-offset:2px}
.coach-ring{outline:3px solid #ffce72!important;outline-offset:5px;border-radius:10px}
@media(prefers-reduced-motion:no-preference){.coach.new svg{animation:coach-hop .62s cubic-bezier(.2,.8,.3,1.1) both}.coach.new .coach-say{animation:coach-in .34s .26s cubic-bezier(.2,.8,.3,1) both}.coach-paw{transform-origin:88px 66px;animation:coach-paw 1.5s ease-in-out 3}.coach-ring{animation:coach-ring 1.2s ease-out 2}
@keyframes coach-hop{0%{transform:translate(-90px,0) rotate(-8deg)}35%{transform:translate(-45px,-26px) rotate(5deg)}65%{transform:translate(-14px,0) scale(1.08,.9)}82%{transform:translate(0,-9px)}}@keyframes coach-in{from{opacity:0;transform:translateX(-10px) scale(.96)}}@keyframes coach-paw{50%{transform:rotate(-16deg)}}@keyframes coach-ring{from{outline-offset:16px;outline-color:#ffce7200}}}
@media(max-width:600px){.coach{font-size:15px;gap:6px}.coach svg{width:56px;height:54px}.coach-say{padding:9px 12px}}
@media(max-height:330px){.coach svg{width:44px;height:42px}.coach{margin-bottom:8px}}`;
const FACE=`<svg viewBox="0 0 124 116" aria-hidden="true"><defs><linearGradient id="coach-g"><stop stop-color="#fff1dc"/><stop offset="1" stop-color="#ffd4a3"/></linearGradient></defs><ellipse cx="58" cy="110" rx="42" ry="5" fill="#0004"/><g fill="url(#coach-g)"><path d="M26 44Q-2 12 2-5Q9-16 20-3L46 32Z"/><path d="M84 40Q99 0 113-2Q124 2 117 23L103 47Z"/><path d="M8 66Q3 44 30 40Q58 28 92 40Q116 50 112 74Q108 100 76 103L38 103Q8 98 8 66Z" stroke="#ffe8c8" stroke-width="2"/></g><g fill="#ee906f" opacity=".6"><ellipse cx="28" cy="80" rx="8" ry="5"/><ellipse cx="90" cy="80" rx="8" ry="5"/></g><g fill="#49323a"><ellipse cx="41" cy="72" rx="4.6" ry="6"/><ellipse cx="78" cy="72" rx="4.6" ry="6"/></g><path d="M51 81Q59 93 68 81Z" fill="#a8443c"/><path d="M24 97Q60 107 96 95L90 106Q60 114 30 106Z" fill="#326d70"/><path d="M34 40Q28 14 58 8Q90 8 95 38Z" fill="#ba473e"/><path d="M36 38Q62 31 96 35Q110 37 104 44Q74 50 38 45Z" fill="#e8614d"/><text x="66" y="29" font-size="10" fill="#fff4d9" text-anchor="middle" font-weight="900" font-family="system-ui">SPOWER</text><g class="coach-paw"><ellipse cx="110" cy="62" rx="13" ry="10" transform="rotate(-28 110 62)" fill="url(#coach-g)" stroke="#eebd8c" stroke-width="1.6"/></g></svg>`;
export function createCoach(steps,{acted}){
 const style=document.createElement('style');style.textContent=CSS;document.head.append(style);
 const row=document.createElement('div');row.className='coach';row.innerHTML=FACE+'<div class="coach-say" role="status"><p class="coach-line"></p></div>';
 const say=row.querySelector('.coach-say'),text=say.querySelector('p');let at=-1,box=null;
 // Text comes only from our own copy; [[ ]] marks a figure.
 const write=s=>{text.replaceChildren(...String(s).split(/\[\[|\]\]/).map((x,i)=>{if(i%2){const b=document.createElement('b');b.textContent=x;return b}return document.createTextNode(x)}))};
 const rings=()=>{document.querySelectorAll('.coach-ring').forEach(e=>e.classList.remove('coach-ring'));for(const e of steps[at].ring?.()||[])e?.classList.add('coach-ring')};
 function refresh(){if(at<0)return;write(steps[at].say());rings();steps[at].paint?.(box)}
 function go(i){const s=steps[i];if(!s)return;at=i;s.enter?.();const [ref,how]=s.at();if(!ref)return;
  box?.remove();box=null;if(s.control){box=document.createElement('div');box.className='coach-do';s.control(box,()=>{refresh();acted(at)});say.append(box)}
  ref[how](row);refresh();row.classList.remove('new');void row.offsetWidth;row.classList.add('new');
  const top=row.getBoundingClientRect().top+scrollY-14-(document.querySelector('html[data-flow7-tool=ag] .topbar')?.offsetHeight||0);scrollTo({top:Math.max(0,top),behavior:calm.matches?'auto':'smooth'})}
 return{go,refresh,did(){refresh();acted(at)},get at(){return at}};
}
export function chips(box,items,current,pick){const bs=items.map((label,i)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=()=>{pick(i);paint()};return b});const paint=()=>bs.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===current())));box.append(...bs);paint();return paint}
// Count a figure up or down inside existing copy.
export function tween(el,to,format){if(!el)return;const from=Number(el.dataset.now??to);el.dataset.now=to;cancelAnimationFrame(el._raf);if(calm.matches||from===to||document.hidden){el.textContent=format(to);return}const t0=performance.now(),f=n=>{const k=Math.min(1,(n-t0)/520),e=1-(1-k)**3;el.textContent=format(Math.round(from+(to-from)*e));if(k<1)el._raf=requestAnimationFrame(f)};el._raf=requestAnimationFrame(f)}
