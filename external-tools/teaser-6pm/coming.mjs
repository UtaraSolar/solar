const root=document.documentElement, params=new URLSearchParams(location.search);
const allowed=location.origin==='https://spower-tools.pages.dev';
if(allowed&&window.top===window&&!location.hash&&!params.has('embed')&&!params.has('tour'))start();
async function start(){
 try{if(sessionStorage.getItem('spower:promo30:6pm'))return;}catch{}
 try{
  const r=await fetch('/release-version.js',{cache:'no-store',credentials:'omit'});if(!r.ok)return;
  const value=(await r.text()).match(/detail\s*:\s*['"](\d+)(?:\.\d+)+['"]/i);
  if(!value||Number(value[1])>=3)return;
 }catch{return;}
 const copy={
 zh:['SPOWER 工具站 3.0，今天傍晚 6 点上线','17 秒，看新工作台','播放预告','关闭预告','重播动画','报价','回报','分期','协议','开启音乐','关闭音乐'],
 en:['SPOWER Tools 3.0 arrives today at 6 pm','Meet the new workspace in 17 seconds','Play trailer','Close preview','Replay animation','Quote','ROI','Instalments','Agreements','Turn music on','Turn music off'],
 ms:['Portal Alat SPOWER 3.0, hari ini jam 6 petang','Kenali ruang kerja baharu dalam 17 saat','Main treler','Tutup pratonton','Ulang animasi','Sebut harga','Pulangan','Ansuran','Perjanjian','Hidupkan muzik','Matikan muzik']
 };
 copy.both=['SPOWER 工具站 3.0，今天傍晚 6 点上线 · Today, 6 pm','17 秒看新工作台 · 17-second first look','播放预告 · Play','关闭预告 · Close','重播动画 · Replay','报价 · Quote','回报 · ROI','分期 · Instalments','协议 · Agreements','开启音乐 · Music on','关闭音乐 · Music off'];
 const lang=()=>{const requested=root.dataset.comingLocale||new URLSearchParams(location.search).get('lang');return (requested==='ms'||requested==='both'?copy[requested]:null)||copy[root.dataset.locale]||copy[requested]||copy[root.lang.split('-')[0]]||copy.zh;};
 const banner=document.createElement('aside');banner.id='soon30';banner.hidden=true;
 const message=document.createElement('span');message.className='soon-copy';const headline=document.createElement('strong'),caption=document.createElement('small');message.append(headline,caption);
 const dock=document.createElement('div');dock.className='coming-dock';
 const glyphs=['M5 3h10l4 4v14H5zM14 3v5h5M8 12h8m-8 4h6','M4 20V4m0 16h16M8 15l4-5 4 2 4-7','M3 6h18v12H3zM3 10h18M6 15h4','M5 4h14v16H5zM8 8h8m-8 4h8m-8 4h5'];
 const names=glyphs.map((path,i)=>{const tile=document.createElement('span');tile.className='coming-tile';tile.dataset.i=i;tile.innerHTML='<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg>';const label=document.createElement('span');tile.append(label);dock.append(tile);return label;});
 const actions=document.createElement('div');actions.className='coming-actions';
 const play=document.createElement('button'),replay=document.createElement('button'),dismiss=document.createElement('button');play.type=replay.type=dismiss.type='button';replay.className='coming-replay';replay.textContent='↻';dismiss.dataset.comingClose='1';dismiss.textContent='×';actions.append(play,replay,dismiss);banner.append(message,dock,actions);
 const dialog=document.createElement('dialog');dialog.id='coming30';dialog.setAttribute('aria-labelledby','coming30-title');const row=document.createElement('header'),title=document.createElement('strong'),close=document.createElement('button');title.id='coming30-title';close.type='button';close.textContent='×';const sound=document.createElement('button');sound.type='button';sound.className='coming-sound';const filmActions=document.createElement('div');filmActions.className='coming-film-actions';filmActions.append(sound,close);row.append(title,filmActions);dialog.append(row);
 const news=document.createElement('section'),tag=document.createElement('strong'),body=document.createElement('ol');news.className='coming-key';
news.append(tag,body);banner.append(news)
const notes=[
 ['上线前，请留意 3 件事',['6 点前，先存好正在填的报价和协议。','上线后按「刷新更新」，网址不变，访客照常使用。','以前存的报价和协议草稿仍在原来的页面，不会自动搬到新版。']],
 ['3 things before 6 pm',['Save any quote or agreement you are working on before 6 pm.','Then press Refresh for the new version. The link stays the same, and guests can still use the tools.','Earlier quotes and agreement drafts stay on their original pages. They are not moved.']],
 ['3 perkara sebelum jam 6 petang',['Simpan sebut harga dan perjanjian anda sebelum jam 6 petang.','Selepas itu, muat semula untuk versi baharu. Pautan kekal sama dan tetamu masih boleh menggunakannya.','Sebut harga dan draf perjanjian lama kekal di halaman asal dan tidak dipindahkan.']]
]
function translate(){const c=lang();const both=c===copy.both,note=notes[c===copy.ms?2:c===copy.en?1:0];tag.textContent=both?notes[0][0]+' · '+notes[1][0]:note[0];body.replaceChildren(...note[1].map((v,i)=>{const li=document.createElement('li');li.textContent=both?v+' '+notes[1][1][i]:v;return li;}));banner.setAttribute('aria-label',c[0]);headline.textContent=title.textContent=c[0];caption.textContent=c[1];play.textContent=c[2];close.setAttribute('aria-label',c[3]);dismiss.setAttribute('aria-label',c[3]);replay.setAttribute('aria-label',c[4]);replay.title=c[4];names.forEach((label,i)=>label.textContent=c[i+5]);paintSound(c);}
 let video,settle,dismissed=false,started=false;
 function paintSound(c=lang()){const enabled=Boolean(video&&!video.muted);sound.textContent=c[enabled?10:9];sound.setAttribute('aria-pressed',String(enabled));}
 sound.onclick=()=>{if(!video)return;video.muted=!video.muted;paintSound();};
 translate();new MutationObserver(translate).observe(root,{attributes:true,attributeFilter:['data-locale','lang']});
 document.body.append(dialog);
 const reduced=matchMedia('(prefers-reduced-motion:reduce)');
 function settleDock(){dock.classList.remove('animate');dock.dataset.phase='settled'}
 function animateDock(){clearTimeout(settle);settleDock();if(reduced.matches)return;void dock.offsetWidth;dock.dataset.phase='arriving';dock.classList.add('animate');settle=setTimeout(settleDock,5000);}
 replay.onclick=animateDock;reduced.addEventListener('change',()=>{if(reduced.matches){clearTimeout(settle);settleDock();}});
 dismiss.onclick=()=>{dismissed=true;try{sessionStorage.setItem('spower:promo30:6pm','1')}catch{} banner.remove();const next=document.querySelector('body>main .hero input, #tool-library a[href], .motion-dock a[href]');next?.focus({preventScroll:true});};
 close.onclick=()=>dialog.close();
 function atHome(){return !document.body.classList.contains('workspace-active')&&!location.hash;}
 function blocked(){const splash=document.querySelector('.brand-opening:not([hidden])');const visible=splash&&splash.getClientRects().length&&getComputedStyle(splash).visibility!=='hidden'&&Number(getComputedStyle(splash).opacity)>.05;return !!(visible||document.querySelector('#guide30[open],dialog[open]:not(#coming30)')||root.classList.contains('workshop-refreshing'));}
 play.onclick=()=>{
  if(!atHome()||blocked()||dialog.open)return;
  video=document.createElement('video');video.controls=true;video.controlsList.add('nofullscreen','noremoteplayback');video.disablePictureInPicture=true;video.disableRemotePlayback=true;video.defaultMuted=true;video.muted=true;video.onvolumechange=()=>paintSound();video.playsInline=true;video.preload='metadata';video.src='/teaser-6pm.mp4';dialog.append(video);paintSound();dialog.showModal();close.focus();if(!reduced.matches)video.play().catch(()=>{});
 };
 dialog.addEventListener('close',()=>{if(video){video.pause();video.removeAttribute('src');video.load();video.remove();video=null;}if(!banner.hidden&&banner.isConnected)play.focus({preventScroll:true});});
 function sync(){
  if(dismissed)return;
  const scene=document.querySelector('body>main>.hero'),fallback=null;
  if(scene&&!banner.isConnected)scene.after(banner);else if(fallback&&!banner.isConnected)fallback.append(banner);
  else if(scene&&banner.parentElement===fallback)scene.after(banner);
  const hidden=!scene||scene.closest('main').hidden||!atHome()||blocked();if(banner.hidden!==hidden)banner.hidden=hidden;
  if(!hidden&&!started){started=true;animateDock();}
  if(dialog.open&&hidden)dialog.close();
 }
 new MutationObserver(sync).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class','open','hidden','data-active-tool']});
 new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['class','data-workshop-ready']});
 addEventListener('hashchange',sync);sync(); const limit=performance.now()+15000;const readiness=setInterval(()=>{if(started||dismissed||performance.now()>limit){clearInterval(readiness);return;}sync();},140);
}