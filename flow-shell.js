/* Presentation-only rollout. Existing route, auth, calculation and CRM handlers remain owners. */
(()=>{'use strict';
 const $=s=>document.querySelector(s), reduced=matchMedia('(prefers-reduced-motion: reduce)'), desktop=matchMedia('(min-width: 1000px) and (hover: hover)');
 const english=()=>$('#langBtn')?.textContent.trim()==='中文';
 const icons=['house','users','file-invoice','screwdriver-wrench','table-cells-large'];
 const routes=['home','kb','qg','ops','tools'];
 let current='',frame=0;
 function closeMenu(){const nav=$('#flowNavigation');if(nav)nav.dataset.open='false';$('#flowMenu')?.setAttribute('aria-expanded','false')}
 function labels(){const en=english();document.querySelectorAll('#flowNavigation [data-flow-route]').forEach((b,i)=>{b.querySelector('span').textContent=(en?['Today','Customers','Proposals','Delivery','Tools']:['今天','客户','方案与报价','安装交付','工具中心'])[i]});$('#flowMenu')?.setAttribute('aria-label',en?'Navigation':'打开导航');if($('#flowUpdates'))$('#flowUpdates').textContent=en?'Updates':'更新说明';}
 function mount(){
  const bar=$('.topbar');if(!bar)return;
  document.body.classList.add('flow169');document.body.dataset.flowVersion='169';
  const slogan=Array.from(document.querySelectorAll('#appWrap div')).find(e=>!e.children.length&&e.textContent.includes('SUN POWER, ONE POWER'));
  slogan?.parentElement.classList.add('flow-slogan');
  if(!$('#flowNavigation')){const nav=document.createElement('nav');nav.id='flowNavigation';nav.setAttribute('aria-label','SPOWER');nav.innerHTML=routes.map((r,i)=>`<button type="button" data-flow-route="${r}"><i aria-hidden="true" class="fa-solid fa-${icons[i]}"></i><span></span></button>`).join('');bar.append(nav);const menu=document.createElement('button');menu.id='flowMenu';menu.type='button';menu.innerHTML='<i class="fa-solid fa-bars" aria-hidden="true"></i>';menu.setAttribute('aria-controls','flowNavigation');menu.setAttribute('aria-expanded','false');bar.append(menu);menu.onclick=()=>{const open=nav.dataset.open!=='true';nav.dataset.open=String(open);menu.setAttribute('aria-expanded',String(open))};nav.addEventListener('click',e=>{const b=e.target.closest('[data-flow-route]');if(!b)return;closeMenu();window.v2go?.(b.dataset.flowRoute)});}
  if(!$('#flowUpdates')){const b=document.createElement('button');b.id='flowUpdates';b.type='button';b.onclick=()=>{closeMenu();$('#v44UpdatesButton')?.click()};$('#flowNavigation').append(b)}
  labels();decorate();syncRoute();syncHeader();
 }
 function decorate(){const dash=$('#v41Dashboard'),hero=dash?.querySelector('.v41-hero');if(!hero)return;
  const en=english();
  if(!hero.querySelector('.flow-photo')){const img=document.createElement('img');img.className='flow-photo';img.src='solar-hero.png';img.alt='';img.setAttribute('aria-hidden','true');img.decoding='async';hero.prepend(img);}
  hero.querySelector('h1').textContent=en?'Every step. Moving forward.':'让每一步，都向前。';
  hero.querySelector('p').textContent=en?'Customers, proposals and delivery. Connected here.':'客户、方案与交付，在这里衔接。';
  const action=hero.querySelector('[data-route="kb"]');if(action)action.textContent=en?'Start today’s follow-up':'开始今日跟进';
  const steps=dash.querySelectorAll('.v41-workflow-step');steps.forEach((b,i)=>{const icon=b.querySelector('i');if(icon){icon.textContent='';icon.className='fa-solid fa-'+['users','file-invoice','screwdriver-wrench'][i];icon.setAttribute('aria-hidden','true')}});
  if(!hero.dataset.flowBound){hero.dataset.flowBound='1';hero.addEventListener('pointermove',e=>{if(!desktop.matches||reduced.matches)return;cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{const r=hero.getBoundingClientRect(),img=hero.querySelector('.flow-photo');img.style.transform=`scale(1.04) translate(${(e.clientX-r.left-r.width/2)*.009}px,${(e.clientY-r.top-r.height/2)*.012}px)`})});hero.addEventListener('pointerleave',()=>{cancelAnimationFrame(frame);hero.querySelector('.flow-photo').style.transform=''});}
 }
 function syncRoute(){const route=(location.hash||'#home').slice(1);document.querySelectorAll('#flowNavigation [data-flow-route]').forEach(b=>b.setAttribute('aria-current',b.dataset.flowRoute===route?'page':'false'));if(route===current)return;current=route;closeMenu();if(route==='home'&&!reduced.matches){const nodes=[$('#v41Dashboard .v41-hero h1'),$('#v41Dashboard .v41-pills'),$('#v41Workflow'),$('#v41Dashboard .v41-metrics')].filter(Boolean);nodes.forEach((n,i)=>{n.getAnimations().forEach(a=>a.cancel());n.animate([{opacity:0,transform:'translateY(18px)'},{opacity:1,transform:'translateY(0)'}],{duration:desktop.matches?650:220,delay:desktop.matches?i*85:0,easing:'cubic-bezier(.16,1,.3,1)'})})}}
 function closeTools(){const sheet=$('#v41ToolSheet');if(!sheet)return;sheet.remove();$('#flowNavigation [data-flow-route="tools"]')?.focus()}
 window.addEventListener('click',e=>{if(e.target.closest('#v41ToolSheet .v41-sheet-head button')||e.target.id==='v41ToolSheet'){e.preventDefault();e.stopImmediatePropagation();closeTools()}},true);
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#v41ToolSheet')){e.preventDefault();e.stopImmediatePropagation();closeTools();return}if(e.key==='Escape'&&$('#flowNavigation')?.dataset.open==='true'){closeMenu();$('#flowMenu')?.focus()}},true);
 document.addEventListener('click',e=>{if(!e.target.closest('#flowNavigation,#flowMenu'))closeMenu()});
 function syncHeader(){const scrolled=(document.scrollingElement?.scrollTop||0)>24;document.body.classList.toggle('flow-scrolled',scrolled)}
 window.addEventListener('scroll',syncHeader,{passive:true});
 window.addEventListener('hashchange',()=>{syncRoute();syncHeader();setTimeout(decorate,50)});
 document.addEventListener('spower:homeRebuilt',()=>setTimeout(()=>{decorate();labels()},100));
 reduced.addEventListener('change',()=>{$('.flow-photo')?.removeAttribute('style');document.querySelectorAll('#v41Dashboard *').forEach(n=>n.getAnimations().forEach(a=>a.cancel()))});
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(mount,850),{once:true});else setTimeout(mount,850);
})();
