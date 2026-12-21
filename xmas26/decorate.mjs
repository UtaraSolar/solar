import { paintFestival } from './art.mjs';
const actions = {
  card: '.terms button,.amount-field button,#bank',
  roi: '#annual,#price,.segmented button,.reset',
  ag: '.steps button[data-step],.step-footer button',
  quotation: '.plan-card button,.primary-action,.segmented button,.pdf-plan-picker button',
  energy: '.energy-mode-switch button,.weather-buttons button'
};

export function decorate(doc,theme,tool){
  const root=doc.documentElement;
  root.dataset.festival=theme;
  root.dataset.product=tool;
  const sheet=doc.createElement('link');
  sheet.rel='stylesheet';
  sheet.href='/xmas26/inside.css';
  doc.head.append(sheet);
  const view=doc.defaultView;
  const reduced=view.matchMedia('(prefers-reduced-motion: reduce)');
  const layer=doc.createElement('div');
  layer.className='holiday-trim';
  layer.ariaHidden='true';
  doc.body.append(layer);
  const heroSelector={ag:'.intro',quotation:'.hero-panel',energy:'.header-actions',card:'.intro',roi:'.page-title'}[tool];
  const scene=doc.createElement('span');
  scene.className='winter-scene';
  scene.ariaHidden='true';
  const movie=doc.createElement('video');
  movie.muted=true;
  movie.loop=true;
  movie.playsInline=true;
  let stopArt;
  const visibility=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(entry.target!==scene)continue;
      visible=entry.isIntersecting;
      syncScene();
    }
  });
  let visible=false;
  function syncScene(){
    if(!visible || doc.hidden || reduced.matches || view.navigator.connection?.saveData){
      movie.pause();
    }else if(movie.src){
      movie.play().catch(()=>{});
    }
  }
  function attachScene(){
    if(scene.isConnected)return;
    const hero=doc.querySelector(heroSelector);
    if(!hero)return;
    hero.append(scene);
    if(!movie.src && !stopArt)stopArt=paintFestival(scene,theme,()=>visible && !doc.hidden && !reduced.matches);
    visibility.observe(scene);
  }
  const observer=new MutationObserver(attachScene);
  if(theme!=='christmas' || tool==='quotation'||(tool==='ag'&&!root.dataset.rose)){
    if(theme==='christmas'){
    movie.src='/xmas26/background.mp4';
    movie.preload='metadata';
    scene.append(movie);
    }
    attachScene();
    observer.observe(doc.body,{childList:true,subtree:true});
    doc.addEventListener('visibilitychange',syncScene);
    reduced.addEventListener('change',syncScene);
  }
  let last=-Infinity;
  function highlight(event){
    const control=event.target.closest(actions[tool]);
    if(!control || reduced.matches || doc.hidden || performance.now()-last<500)return;
    last=performance.now();
    const result=tool==='roi'?doc.querySelector('.payback-card'):control;
    result?.animate([{boxShadow:'0 0 0 1px #ffd890'},{boxShadow:'0 0 18px 3px #ffd89077'},{boxShadow:'none'}],{duration:550});
    const rect=control.getBoundingClientRect();
    const amount=view.innerWidth<700?5:10;
    for(let i=0;i<amount;i++){
      const particle=doc.createElement('span');
      particle.className='holiday-spark';
      particle.ariaHidden='true';
      particle.textContent='✦';
      particle.style.left=rect.left+rect.width*(i+.5)/amount+'px';
      particle.style.top=rect.top+'px';
      doc.body.append(particle);
      const animation=particle.animate([{opacity:1,transform:'scale(.6)'},{opacity:0,transform:'translateY(-'+(14+Math.random()*22)+'px)'}],{duration:450+i*12});
      animation.onfinish=animation.oncancel=()=>particle.remove();
    }
  }
  doc.addEventListener('click',highlight);
  doc.addEventListener('change',highlight);
  return ()=>{
    observer.disconnect();
    visibility.disconnect();
    doc.removeEventListener('visibilitychange',syncScene);
    reduced.removeEventListener('change',syncScene);
    movie.pause();
    stopArt?.();
    scene.remove();
    sheet.remove();
    layer.remove();
    delete root.dataset.festival;
    delete root.dataset.product;
    doc.removeEventListener('click',highlight);
    doc.removeEventListener('change',highlight);
  };
}

