/* Test site only: shows how every kind of notice arrives. It draws with the reader's own functions, on this screen only; nothing is published.
   festival/theme-preview.js loads this file, and that file is never loaded on the live site. */
import {language} from '../notice-client.mjs?library=1';
import {ICON,drawBar,drawItem,drawMust,drawPop,dress,glide,leave,make} from './view.mjs?v=3';
const at=()=>({en:1,ms:2}[language()]||0),W={
 open:['公告演示','Notice demo','Demo pengumuman'],title:['公告会怎么出现','How notices appear','Cara pengumuman muncul'],tip:['点一个就播。只有您的画面会出现，不会发给别人。','Tap one to play it. Only you see it; nothing is sent.','Tekan satu untuk main. Hanya anda nampak; tiada yang dihantar.'],
 all:['全部播一次','Play them all','Main semua'],close:['关闭','Close','Tutup'],next:['下一个','Next','Seterusnya'],again:['再播一次','Play again','Main lagi'],stop:['结束','Stop','Tamat'],list:['选别的','Choose another','Pilih lain']};
const say=k=>W[k][at()];
const now=()=>Date.now(),note=(kind,level,title,body)=>({id:'demo-'+title.en,revision:1,kind,level,title,body,startAt:new Date(now()-6e5).toISOString(),endAt:new Date(now()+864e5).toISOString(),targets:['centre']});
const N={
 normal:note('normal','normal',{zh:'报价中心更新了',en:'The quotation tool is updated',ms:'Alat sebut harga dikemas kini'},{zh:'现在可以把报价一键带去回本、分期和协议。',en:'Send a quotation to payback, instalments and the agreement in one tap.',ms:'Hantar sebut harga ke pulang modal, ansuran dan perjanjian dengan satu tekan.'}),
 important:note('important','important',{zh:'银行分期费率今天更新',en:'Bank instalment rates change today',ms:'Kadar ansuran bank berubah hari ini'},{zh:'给客户报分期前，请重新算一次。',en:'Please recalculate before quoting instalments.',ms:'Sila kira semula sebelum memberi harga ansuran.'}),
 must:note('important','must',{zh:'新年假期安排',en:'New Year office hours',ms:'Waktu pejabat Tahun Baharu'},{zh:'1 月 1 日办公室休息。请先做好：\n1. 已签的协议今天交上来\n2. 送板日期跟客户确认',en:'The office is closed on 1 January. Before that:\n1. Hand in signed agreements today\n2. Confirm delivery dates with customers',ms:'Pejabat tutup pada 1 Januari. Sebelum itu:\n1. Serahkan perjanjian yang ditandatangani hari ini\n2. Sahkan tarikh penghantaran dengan pelanggan'}),
 second:note('important','must',{zh:'第二条必读',en:'The second must-read',ms:'Wajib baca kedua'},{zh:'有几条必读时，会一条接一条看完。',en:'Several must-reads follow one another.',ms:'Beberapa pengumuman wajib muncul satu demi satu.'}),
 festival:note('festival','normal',{zh:'Mochi 祝您节日快乐',en:'Season’s greetings from Mochi',ms:'Salam perayaan daripada Mochi'},{zh:'节日祝福会带一点跟着主题走的小特效。',en:'Greetings come with a small effect that follows the theme.',ms:'Ucapan datang dengan kesan kecil mengikut tema.'})};
const S=[
 ['normal','notice',['一般公告','Normal','Biasa'],['首页上方滑下一条，关掉后公告箱还能看','Slides in at the top of the home page; stays in the notice box after closing','Muncul di atas laman utama; kekal dalam peti selepas ditutup']],
 ['important','important',['重要公告','Important','Penting'],['排在最前，图标会闪两下','Comes first, and its icon pulses twice','Paling atas, ikonnya berdenyut dua kali']],
 ['corner','important',['用工具时的提醒','While using a tool','Semasa guna alat'],['重要公告从右上角滑进来，不挡住工具','An important notice slips in at the corner, clear of the tool','Pengumuman penting muncul di penjuru, tidak menghalang alat']],
 ['must','must',['必读公告','Must read','Wajib baca'],['中间弹出，要按「知道了」才关','Opens in the middle until “Got it” is pressed','Muncul di tengah sehingga "Faham" ditekan']],
 ['queue','must',['两条必读','Two must-reads','Dua wajib baca'],['看完一条，自动接下一条','The next one follows by itself','Yang seterusnya menyusul sendiri']],
 ['bell','bell',['铃铛提醒','The bell','Loceng'],['网站开着时有新公告，铃铛会摇一摇','Rings when something new arrives while the site is open','Berbunyi apabila ada yang baharu semasa laman dibuka']],
 ['tray','bell',['公告箱','Notice box','Peti pengumuman'],['电脑从右边滑出，手机从下面升起','From the right on a computer, from below on a phone','Dari kanan di komputer, dari bawah di telefon']],
 ['festival','notice',['节日祝福','Greetings','Ucapan'],['跟着主题飘雪、放烟花或落花瓣','Snow, sparks or petals, following the theme','Salji, percikan atau kelopak, mengikut tema']]];
const css=`:host{--pad:max(14px,env(safe-area-inset-bottom))}
.open{position:fixed;right:20px;bottom:76px;z-index:40;display:flex;align-items:center;gap:8px;min-height:46px;padding:0 18px 0 14px;border-radius:23px;border:1px solid #ffe0a0a6;background:#101a24ee;color:#ffe9bf;font-weight:700;font-size:14px;box-shadow:0 8px 24px #0007}.open svg{width:20px;height:20px;color:var(--gold)}
.pickbox{width:min(760px,calc(100vw - 24px));max-height:min(88dvh,760px);margin:auto;border-radius:22px;border:1px solid var(--rim);background:linear-gradient(160deg,var(--face),var(--deep) 55%);box-shadow:0 30px 80px #000c;--away:scale(.97)}.pickbox[open]{display:flex;flex-direction:column;animation:rise .32s cubic-bezier(.2,.8,.2,1)}
.pickbox header{display:flex;align-items:center;gap:10px;padding:14px 12px 4px 20px}.pickbox h2{flex:1;margin:0;font-size:20px;color:#fff6e4}.pickbox>p{margin:0;padding:0 20px 12px;font-size:14px;color:#d6d0c3}
.ways{display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:4px 16px 14px;overflow:auto}.way{display:grid;grid-template-columns:44px minmax(0,1fr);gap:2px 12px;align-items:start;text-align:start;padding:12px;border-radius:16px;border:1px solid #ffffff2b;background:#ffffff0b}.way:hover{border-color:var(--gold)}.way .ic{grid-row:1/3}.way b{font-size:16px;color:#fff6e4}.way small{font-size:13.5px;line-height:1.5;color:#d0cabd}
.pickbox footer{padding:10px 16px var(--pad);border-top:1px solid #ffffff1f}.pickbox footer .btn{width:100%}
.remote{position:fixed;z-index:58;left:50%;bottom:calc(var(--pad) + var(--tab,0px));transform:translateX(-50%);display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:8px;width:max-content;max-width:calc(100vw - 20px);padding:8px 8px 8px 16px;border-radius:18px;border:1px solid var(--rim);background:var(--deep);box-shadow:0 14px 40px #000a}.remote b{font-size:14.5px;margin-inline-end:6px}.remote .btn{padding:0 14px;font-size:14px}
dialog .remote{position:static;transform:none;margin:0 auto 14px;box-shadow:none;border:0;background:none;padding:0 12px;width:auto}
@media(max-width:700px){.open{right:12px;bottom:calc(130px + env(safe-area-inset-bottom))}.ways{grid-template-columns:1fr}.remote{--tab:70px}.remote b{width:100%;text-align:center;margin:0}}`;
export function mountDemo(){
 const host=document.createElement('spower-notice-demo'),root=host.attachShadow({mode:'open'});dress(root);const own=new CSSStyleSheet();own.replaceSync(css);root.adoptedStyleSheets=[...root.adoptedStyleSheets,own];
 const line=document.createElement('spower-notices-demo'),place=line.attachShadow({mode:'open'});dress(place);line.style.cssText='display:block;margin:12px 0';
 const button=make('button','open'),layer=make('div');button.setAttribute('aria-haspopup','dialog');root.append(button,layer);document.body.append(host);const hide=make('style','','html[data-notice-demo] #theme-peek{visibility:hidden}');document.head.append(hide);
 const paint=()=>{button.innerHTML=ICON.notice+'<span></span>';button.lastChild.textContent=say('open')};paint();new MutationObserver(paint).observe(document.documentElement,{attributes:true,attributeFilter:['data-locale']});
 let run=0,timer=0,queue=[],cur=null,openNow=null;const live=()=>document.querySelector('spower-notices'),L=()=>language();
 function clean(){run++;clearTimeout(timer);const d=openNow;openNow=null;if(d){d.onclose=null;d.close();setTimeout(()=>d.remove(),260)}layer.replaceChildren(...(d?[d]:[]));place.replaceChildren();line.remove();const l=live();l?.style.removeProperty('display');document.getElementById('notice-bell')?.classList.remove('ring')}
 function stop(){queue=[];cur=null;delete document.documentElement.dataset.noticeDemo;clean()}
 function remote(done){const s=S.find(x=>x[0]===cur),e=make('div','remote'),add=(k,cls,fn)=>{const b=make('button','btn'+cls,say(k));b.onclick=fn;e.append(b)};e.append(make('b','',s[2][at()]));if(queue.length)add('next',' gold',()=>play(queue.shift()));else add('again',' gold',()=>play(cur));if(!queue.length)add('list','',()=>{stop();choose()});add('stop','',stop);return e}
 function top(n){/* takes the place of the real bar while it plays */const l=live(),anchor=l||document.querySelector('main>header');line.replaceChildren();l?.style.setProperty('display','none','important');anchor.after(line);const b=make('div',line.clientWidth<600?'narrow':'');place.replaceChildren(b);b.append(drawBar(n,{lang:L(),open:()=>play('tray'),close:()=>place.replaceChildren()}));scrollTo({top:0,behavior:'smooth'})}
 function must(n,more,then){const d=drawMust(n,{lang:L(),more,done:()=>{d.onclose=()=>{d.remove();if(openNow===d)openNow=null;then?.()};d.close()}});openNow=d;layer.append(d);d.showModal()}
 function box(){const d=make('dialog','tray'),h=make('header'),x=make('button','x'),l=make('div','list'),t=[['未读','Unread','Belum dibaca'],['已读','Read','Sudah dibaca']];x.innerHTML=ICON.x;x.setAttribute('aria-label',say('close'));x.onclick=()=>d.close();h.append(make('h2','',S[6][2][at()]),x);l.append(make('h3','',t[0][at()]),drawItem(N.important,{lang:L(),fresh:true}),drawItem(N.normal,{lang:L(),fresh:true}),make('h3','',t[1][at()]),drawItem(N.festival,{lang:L()}));d.append(h,l,remote());glide(d,h);d.onclick=e=>{if(e.target===d)d.close()};d.onclose=()=>{d.remove();if(openNow===d){openNow=null;if(queue.length)play(queue.shift());else if(cur)layer.append(remote())}};openNow=d;layer.append(d);d.showModal()}
 function ring(){const b=document.getElementById('notice-bell'),i=b?.querySelector('i');scrollTo({top:0,behavior:'smooth'});if(!b)return;b.classList.remove('ring');void b.offsetWidth;b.classList.add('ring');if(i&&!i.hidden)i.animate([{transform:'scale(1)'},{transform:'scale(1.7)'},{transform:'scale(1)'}],{duration:480,delay:150,easing:'ease-out'});b.animate([{boxShadow:'0 0 0 0 #ffd98a99'},{boxShadow:'0 0 0 18px #ffd98a00'}],{duration:900,iterations:2})}
 function play(k){
  clean();cur=k;document.documentElement.dataset.noticeDemo='';const me=run;layer.append(remote());
  if(k==='normal'||k==='important'||k==='festival')top(N[k]);
  else if(k==='corner'){const p=drawPop(N.important,{lang:L(),done:()=>p.remove()}),t=document.getElementById('vtop')?.getBoundingClientRect();p.style.setProperty('--under',Math.max(60,t?.height?t.bottom:60)+10+'px');layer.append(p)}
  else if(k==='must')must(N.must,0,()=>queue.length&&me===run&&play(queue.shift()));
  else if(k==='queue')must(N.must,1,()=>me===run&&must(N.second,0,()=>queue.length&&me===run&&play(queue.shift())));
  else if(k==='tray')box();else ring()}
 function choose(){
  const d=make('dialog','pickbox'),h=make('header'),x=make('button','x'),g=make('div','ways'),f=make('footer'),all=make('button','btn gold',say('all'));d.setAttribute('aria-label',say('title'));x.innerHTML=ICON.x;x.setAttribute('aria-label',say('close'));x.onclick=()=>d.close();h.append(make('h2','',say('title')),x);
  const go=(k,rest)=>{d.onclose=()=>{d.remove();openNow=null;queue=rest;play(k)};d.close()};
  for(const [k,icon,name,why] of S){const b=make('button','way '+icon),i=make('span','ic');i.innerHTML=ICON[icon];b.append(i,make('b','',name[at()]),make('small','',why[at()]));b.onclick=()=>go(k,[]);g.append(b)}
  all.onclick=()=>go(S[0][0],S.slice(1).map(x=>x[0]));f.append(all);d.append(h,make('p','',say('tip')),g,f);glide(d);d.onclick=e=>{if(e.target===d)d.close()};d.onclose=()=>{d.remove();openNow=null};openNow=d;layer.append(d);d.showModal()}
 button.onclick=()=>{stop();if(document.body.classList.contains('workspace-active'))location.hash='#home';setTimeout(choose,document.body.classList.contains('workspace-active')?350:0)};
 const away=()=>{button.hidden=document.body.classList.contains('workspace-active')||'noticeDemo' in document.documentElement.dataset};away();new MutationObserver(away).observe(document.documentElement,{attributes:true,attributeFilter:['data-notice-demo']});new MutationObserver(away).observe(document.body,{attributes:true,attributeFilter:['class']});
}
