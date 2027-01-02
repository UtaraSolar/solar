const root = document.documentElement;
const inFrame = window.parent !== window;
const embeddedVote = new URLSearchParams(location.search).get('embed') === '1';
if (!inFrame && !embeddedVote) mountShell();

function mountShell(){
  const home = location.pathname === '/' || location.pathname === '/index.html';
  root.classList.add('has-app-shell');
  const zh = () => root.lang.startsWith('zh');
  const t = (a,b) => root.dataset.locale==="ms" && window.myText ? window.myText(a,b) : zh() ? a : b;
  const nav = document.createElement('nav');
  nav.className='app-tabbar';
  const icons = {
    home:'<rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/>',
    quotation:'<path d="M5 3h10l4 4v14H5zM14 3v5h5M8 12h8M8 16h5"/>',
    ag:'<path d="M11 21H5q-2 0-2-2V5q0-2 2-2h10v4M7 8h4M7 12h2M11 20l1-4L20 8l3 3-8 8z"/>',
    credit:'<rect x="2.5" y="5" width="19" height="14" rx="3"/><path d="M3 10h18M6.5 15h4"/>',
    roi:'<path d="M4 3v17h17M7 15l4-5 4 2 6-7"/>',
    more:'<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>'
  };
  // Quotation and the agreement come first everywhere (Wei, 2026-12-24).
  const pages = [['home','工作台','Home','/'],['quotation','报价','Quote','/#quotation'],['ag','协议','AG','/#ag'],['credit','分期','Instalments','/instalment/'],['roi','回报测算','ROI','/roi/'],['more','更多','More',null]];
  for(const [key,,,url] of pages){
    const item = document.createElement(url?'a':'button');
    if(!url) item.type='button';
    item.dataset.shellPage=key;if(key==='ag')item.dataset.mobileTool=key;
    item.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+icons[key]+'</svg><span></span>';
    nav.append(item);
  }
  const dialog = document.createElement('dialog');
  dialog.className='app-more'; dialog.setAttribute('aria-labelledby','app-more-title');
  dialog.innerHTML='<div class="more-head"><h2 id="app-more-title"></h2><button type="button" class="more-close">×</button></div><a data-more="feedback"></a><a data-more="admin"></a><button type="button" data-more="install" hidden></button>';
  document.body.append(nav,dialog);
  const more = nav.querySelector('button');
  more.setAttribute('aria-haspopup','dialog');
  more.onclick=()=>{dialog.showModal()};
  dialog.querySelector('.more-close').onclick=()=>dialog.close();
  dialog.addEventListener('click',e=>{if(e.target===dialog && !e.target.closest('button,a')){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
  const feedback = dialog.querySelector('[data-more=feedback]');
  feedback.onclick=e=>{const trigger=document.querySelector('.feedback-entry'); if(trigger){e.preventDefault();dialog.close();trigger.click()}};
  const install=dialog.querySelector('[data-more=install]');
  window.addEventListener('beforeinstallprompt',event=>{ event.preventDefault();install.hidden=false;install.onclick=async()=>{dialog.close();install.hidden=true;await event.prompt()} });
  window.addEventListener('appinstalled',()=>{install.hidden=true});
  function render(){
    const active = ['quotation','ag'].includes(document.body.dataset.activeTool)?document.body.dataset.activeTool:home ? (document.body.classList.contains('workspace-active') ? (document.querySelector('.workspace-host iframe:not([hidden])')?.src.includes('/roi/')?'roi':'credit') : 'home') : location.pathname.includes('/roi/')?'roi':'credit';
    const lang = root.dataset.locale==='ms'?'ms':zh()?'zh':'en';
    nav.setAttribute('aria-label',t('主导航','Primary navigation'));
    for(const [id,cn,en,url] of pages){const item=nav.querySelector('[data-shell-page='+id+']');item.lastElementChild.textContent=t(cn,en);if(url)item.href=url.includes('#')?'/?lang='+lang+url.slice(1):url+'?lang='+lang;if(id===active)item.setAttribute('aria-current','page');else item.removeAttribute('aria-current')}
    dialog.querySelector('h2').textContent=t('更多','More');
    dialog.querySelector('.more-close').setAttribute('aria-label',t('关闭','Close'));
    feedback.textContent=t('意见反馈','Feedback');feedback.href='/feedback/?lang='+lang+'&tool='+({home:'centre',credit:'credit',roi:'roi',quotation:'quotation',ag:'ag'}[active]);
    const admin=dialog.querySelector('[data-more=admin]');admin.href='/admin/?lang='+lang;admin.textContent=t('管理员','Administration');
    install.textContent=t('安装到主屏幕','Install on this device');
  }
  render();
  const observer=new MutationObserver(render);
  observer.observe(root,{attributes:true,attributeFilter:['lang','data-locale']});
  observer.observe(document.body,{attributes:true,attributeFilter:['class','data-active-tool']});
  const host=document.querySelector('.workspace-host');if(host)observer.observe(host,{subtree:true,attributes:true,attributeFilter:['hidden']});
  function keyboard(){root.classList.toggle('app-keyboard-open',!!(window.visualViewport && innerHeight-window.visualViewport.height>140))}
  window.visualViewport?.addEventListener('resize',keyboard);
}
if (!inFrame && !embeddedVote && location.pathname === '/' && 'serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(()=>{});
