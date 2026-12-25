// Test site only: a button that shows every theme. boot.js does not load this file anywhere else.
(()=>{
 const T={zh:{open:'全部主题',title:'全部主题',tip:'点一下就换。只有您现在看到的画面会变，不影响别人。',play:'看开场动画',ny:['看跨年零点','看元旦后补看','看跨年夜 23:20'],today:'回到今天的主题',close:'关闭',now:'现在看的'},
  en:{open:'All themes',title:'All themes',tip:'Tap one to switch. Only your own view changes.',play:'Play opening',ny:['Play midnight','Play the late sunrise','See 11:20 pm'],today:"Back to today's theme",close:'Close',now:'Showing now'},
  ms:{open:'Semua tema',title:'Semua tema',tip:'Tekan untuk menukar. Hanya paparan anda berubah.',play:'Main pembukaan',ny:['Main tengah malam','Main matahari terbit','Lihat 11:20 malam'],today:'Kembali ke tema hari ini',close:'Tutup',now:'Sedang dipapar'}};
 const L=[['original',['原版 · 日光','Original · Sunlight','Asal · Cahaya'],['平时','Every other day','Hari biasa']],['christmas',['圣诞节','Christmas','Krismas']],['countdown',['新年倒数','New Year countdown','Kira detik Tahun Baru']],['cny',['农历新年','Chinese New Year','Tahun Baru Cina']],['raya',['开斋节','Hari Raya Aidilfitri','Hari Raya Aidilfitri']],['haji',['哈芝节','Hari Raya Haji','Hari Raya Haji']],['wesak',['卫塞节','Wesak Day','Hari Wesak']],['merdeka',['国庆日','National Day','Hari Merdeka']],['midautumn',['中秋节','Mid-Autumn Festival','Pesta Tanglung']]];
 const at=()=>{const l=document.documentElement.dataset.locale;return l==='ms'?2:l==='en'?1:0},t=()=>T[['zh','en','ms'][at()]];
 const style=document.createElement('style');style.textContent=`
 #theme-peek{position:fixed;right:20px;bottom:20px;z-index:40;display:flex;align-items:center;gap:8px;min-height:46px;padding:0 18px;border-radius:23px;border:1px solid #ffe0a0a6;background:#101a24ee;color:#ffe9bf;font:700 14px/1 inherit;font-family:inherit;cursor:pointer;box-shadow:0 8px 24px #0007}
 #theme-peek i{width:18px;height:18px;border-radius:50%;background:conic-gradient(#f3b233,#e0483f,#7a5cff,#2aa7c9,#3fae6a,#f3b233)}
 #theme-peek:focus-visible,#theme-sheet button:focus-visible{outline:3px solid #ffd98a;outline-offset:2px}
 #theme-sheet{width:min(860px,calc(100vw - 24px));max-height:min(86dvh,760px);margin:auto;padding:0;border:1px solid #ffe0a055;border-radius:22px;background:#0f1822;color:#f5efe4;overflow:auto;overscroll-behavior:contain}
 #theme-sheet::backdrop{background:#04080cb8}
 #theme-sheet header{position:sticky;top:0;z-index:1;display:flex;align-items:center;gap:12px;padding:16px 18px;background:#0f1822}
 #theme-sheet h2{flex:1;margin:0;font-size:20px;color:inherit}#theme-sheet p{margin:0 18px 14px;font-size:14px;color:#c9c3b8}
 #theme-sheet button{font:inherit;color:inherit;cursor:pointer}
 #theme-sheet header button,#theme-sheet .today,#theme-sheet .play{min-height:44px;padding:0 16px;border-radius:12px;border:1px solid #ffffff3d;background:#ffffff12;font-weight:700;font-size:14px}
 #theme-sheet ul{list-style:none;margin:0;padding:0 18px;display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:14px}
 #theme-sheet li{display:grid;align-content:start;border:1px solid #ffffff26;border-radius:16px;overflow:hidden;background:#ffffff0a}#theme-sheet li.on{border:2px solid #f3b233}
 #theme-sheet .pick{display:grid;gap:4px;padding:0 0 10px;border:0;background:none;text-align:left}#theme-sheet .pick img{display:block;width:100%;height:auto;aspect-ratio:12/5;object-fit:cover;object-position:right}
 #theme-sheet .pick b{padding:8px 14px 0;font-size:16px}#theme-sheet .pick small{padding:0 14px;font-size:13px;color:#c9c3b8}#theme-sheet .play{margin:0 14px 14px}
 #theme-sheet .today{display:block;margin:16px 18px 18px;background:#f3b233;color:#221505;border-color:#f3b233}
 @media(max-width:700px){#theme-peek{right:12px;bottom:calc(76px + env(safe-area-inset-bottom))}#theme-sheet ul{grid-template-columns:1fr 1fr;gap:10px;padding:0 12px}#theme-sheet .play{margin:0 10px 10px;padding:0 6px}#theme-sheet .pick b{padding:8px 10px 0;font-size:15px}#theme-sheet .pick small{padding:0 10px}}
 @media(max-width:360px){#theme-sheet ul{grid-template-columns:1fr}}
 body.workspace-active #theme-peek{padding:0;width:44px;min-height:44px;justify-content:center;opacity:.85}body.workspace-active #theme-peek span{display:none}
 @media print{#theme-peek,#theme-sheet{display:none!important}}`;
 // A tool stays open while the theme changes. Openings only play from an address without a hash.
 function go(name,opening,at,week){
  const u=new URL(location.href);if(name)u.searchParams.set('previewSeason',name);else u.searchParams.delete('previewSeason');
  if(at===undefined)u.searchParams.delete('nyAt');else u.searchParams.set('nyAt',at);if(opening==='bridge')u.searchParams.set('bridge','1');else u.searchParams.delete('bridge');if(week)u.searchParams.set('week',week);else u.searchParams.delete('week');
  u.hash=opening?'':(location.hash.length>1?location.hash:'home');
  const same=u.pathname+u.search===location.pathname+location.search;if(opening){history.replaceState(history.state,'',u.pathname+u.search);location.reload();return}
  if(same&&u.hash===location.hash){sheet.close();return}
  history.replaceState(history.state,'',u.pathname+u.search+u.hash);location.reload();
 }
 const button=document.createElement('button');button.id='theme-peek';button.type='button';button.setAttribute('aria-haspopup','dialog');button.append(document.createElement('i'),document.createElement('span'));
 const sheet=document.createElement('dialog');sheet.id='theme-sheet';
 const make=(tag,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;if(tag==='button')e.type='button';return e};
 const dates=name=>{const w=windows.find(x=>x[0]===name);if(!w)return'';const f=(s,back)=>new Date(Date.parse(s+'T00:00:00Z')-back*864e5).toLocaleDateString(['zh-CN','en-MY','ms-MY'][at()],{timeZone:'UTC',year:'numeric',month:'short',day:'numeric'});return f(w[1],0)+' – '+f(w[2],1)};
 function draw(){
  const c=t(),i=at();button.lastChild.textContent=c.open;button.setAttribute('aria-label',c.open);sheet.setAttribute('aria-label',c.title);
  const head=make('header'),x=make('button',c.close);x.onclick=()=>sheet.close();head.append(make('h2',c.title),x);const list=make('ul');
  for(const [name,names,when] of L){const li=make('li','',name===season?'on':''),pick=make('button','','pick'),img=new Image(),play=make('button',c.play,'play');img.src='/festival/preview/'+name+'.webp';img.alt='';img.loading='lazy';img.width=480;img.height=200;pick.append(img,make('b',names[i]),make('small',name===season?c.now:when?when[i]:dates(name)));pick.onclick=()=>go(name,false);play.onclick=()=>go(name,true);play.setAttribute('aria-label',names[i]+' · '+c.play);li.append(pick,play);if(name==='countdown'){const b=make('button',['圣诞接跨年','Christmas to New Year','Krismas ke Tahun Baharu'][i],'play');b.onclick=()=>go(name,'bridge');li.append(b)}if(name==='original')[['sat',['周六开工','Saturday morning','Pagi Sabtu']],['off',['周六放工','Saturday 1 pm','Sabtu 1 petang']],['rest',['周日休息','Sunday off','Ahad rehat']],['mon',['周一开工','Monday','Isnin']]].forEach(([w,label])=>{const b=make('button',label[i],'play');b.onclick=()=>go(name,false,undefined,w);li.append(b)});if(name==='countdown')[-16,130000,-2400].forEach((s,n)=>{const b=make('button',c.ny[n],'play');b.onclick=()=>go(name,true,s);li.append(b)});list.append(li)}
  const today=make('button',c.today,'today');today.onclick=()=>go('',false);sheet.replaceChildren(head,make('p',c.tip),list,today);
 }
 button.onclick=()=>{draw();sheet.showModal()};sheet.addEventListener('click',e=>{if(e.target===sheet)sheet.close()});
 const start=()=>{document.head.append(style);document.body.append(button,sheet);import('/notices/demo.mjs?v=1').then(m=>m.mountDemo()).catch(()=>{});draw();new MutationObserver(draw).observe(document.documentElement,{attributes:true,attributeFilter:['data-locale']})};
 document.body?start():document.addEventListener('DOMContentLoaded',start);
})();
