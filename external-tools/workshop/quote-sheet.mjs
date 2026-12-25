document.addEventListener('DOMContentLoaded',()=>{
 const links=[];
 for(const [selector,attr] of [['.motion-dock','quickTool'],['.app-tabbar','shellPage']]){
  const nav=document.querySelector(selector);
  if(!nav||nav.querySelector('[data-shell-page=quotation]'))continue;
  const a=document.createElement('a');
  a.dataset[attr]='quotation';
  a.innerHTML='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M5 3h10l4 4v14H5zM14 3v5h5M8 12h8M8 16h5"/></svg><span></span>';
  nav.querySelector('[data-quick-tool=ag],[data-shell-page=more]').before(a);
  if(location.hash==='#quotation')a.setAttribute('aria-current','page');
  links.push(a);
 }
 function syncLinks(){
  for(const a of links){
   a.href=document.querySelector('a[data-tool=quotation]').href;
   a.lastElementChild.textContent=document.documentElement.lang==='en'?'Quote':'报价';
  }
  window.dispatchEvent(new Event('resize'));
 }
 syncLinks();
 new MutationObserver(syncLinks).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
},{once:true});
