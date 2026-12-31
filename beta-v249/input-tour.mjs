// A short introduction to the entry form: five pointers, shown once on each device. The page stays usable while it is open;
// pressing Calculate, Skip or Done ends it for good. It can be opened again from More settings.
const SEEN='spower:input-tour',lang=()=>{const l=document.documentElement.lang;return l==='ms'?'ms':l.startsWith('en')?'en':'zh'},t=(zh,en,ms)=>({zh,en,ms})[lang()];
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n},$=s=>document.querySelector(s);
const done=()=>{try{return localStorage.getItem(SEEN)==='1'}catch{return true}};
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const STEPS=[
 [()=>[$('.bill-field')],()=>t('填顾客每月的 TNB 电费','Enter the monthly TNB bill','Isi bil TNB bulanan'),()=>t('照电费单上的总额填。只填这一格，就能算出方案。','Use the total on the bill. This one box is enough to get a quotation.','Guna jumlah pada bil. Satu ruang ini sudah cukup untuk mendapat sebut harga.')],
 [()=>[$('#area')?.closest('label'),$('[data-phase]')?.closest('fieldset')],()=>t('选地区和供电相数','Choose the area and phase','Pilih kawasan dan fasa'),()=>t('地区影响发电量，有些地区也有附加费。单相还是三相，看顾客的电表。','The area changes the output, and some areas have an extra charge. Check the meter for single or three phase.','Kawasan mempengaruhi penjanaan, dan sesetengah kawasan ada caj tambahan. Semak meter untuk fasa tunggal atau tiga fasa.')],
 [()=>[$('.q5-who')],()=>t('顾客资料和 PDF 语言','Customer and PDF language','Pelanggan dan bahasa PDF'),()=>t('名字、电话会印在 PDF 上，可以先留空。PDF 可以选中文、英文或马来文。','The name and phone are printed on the PDF and can be left empty for now. The PDF can be in Chinese, English or Malay.','Nama dan telefon dicetak pada PDF dan boleh dikosongkan dahulu. PDF boleh dalam bahasa Cina, Inggeris atau Melayu.')],
 [()=>[$('.q5-more')],()=>t('要自己调，按“更多设置”','To adjust, open More settings','Untuk laras, buka Tetapan lain'),()=>t('自己定片数、换逆变器、送板优惠、附加费和备注都在里面。不改就用自动的。','Set the panels, change the inverter, free panels, extra charges and notes. Leave it closed to use the automatic choice.','Tetapkan panel, tukar inverter, panel percuma, caj tambahan dan nota. Biarkan sahaja untuk guna pilihan automatik.')],
 [()=>[$('.primary-action')],()=>t('最后按“计算方案”','Then press Calculate','Akhir sekali, tekan Kira'),()=>t('价钱、每月省多少和回本时间会出现在下面，也会自动存进报价记录。','The price, monthly saving and payback appear below, and the quotation is saved by itself.','Harga, penjimatan bulanan dan tempoh pulang modal muncul di bawah, dan sebut harga disimpan secara automatik.')]];
let now=null,css=false;
function style(){if(css)return Promise.resolve();css=true;return new Promise(ok=>{const l=el('link');l.rel='stylesheet';l.href='/quotation/input-tour.css?v=1';l.onload=l.onerror=ok;document.head.append(l)})}
export function stopTour(keep=true){if(!now)return;const end=now;now=null;end();if(keep)try{localStorage.setItem(SEEN,'1')}catch{}}
export async function startTour(again=false){
 if(now||!again&&done())return;now=()=>{};await style();if(!now)return;
 const ring=el('div','input-tour-ring'),box=el('div','input-tour'),step=el('small'),title=el('strong'),word=el('p'),row=el('div'),skip=el('button'),back=el('button'),next=el('button','main');let at=0,frame=0;
 box.setAttribute('role','dialog');box.setAttribute('aria-live','polite');ring.hidden=box.hidden=true;for(const b of[skip,back,next])b.type='button';
 const spot=()=>{const r=STEPS[at][0]().map(e=>e?.getBoundingClientRect()).filter(r=>r?.width);return r.length?{left:Math.min(...r.map(x=>x.left)),right:Math.max(...r.map(x=>x.right)),top:Math.min(...r.map(x=>x.top)),bottom:Math.max(...r.map(x=>x.bottom))}:null};
 const draw=()=>{const last=at===STEPS.length-1;step.textContent=`${at+1} / ${STEPS.length}`;title.textContent=STEPS[at][1]();word.textContent=STEPS[at][2]();box.setAttribute('aria-label',title.textContent);
  skip.textContent=t('跳过','Skip','Langkau');back.textContent=t('上一步','Back','Kembali');next.textContent=last?t('知道了','Got it','Faham'):t('下一步','Next','Seterusnya');skip.hidden=last;back.hidden=!at};
 const go=n=>{at=n;draw();const r=spot(),h=box.offsetHeight||190;if(r&&(r.top<70||r.bottom+h+24>innerHeight))scrollBy({top:r.top-Math.max(80,(innerHeight-h-(r.bottom-r.top))/3),behavior:calm()?'auto':'smooth'})};
 skip.onclick=()=>stopTour();back.onclick=()=>go(at-1);next.onclick=()=>at===STEPS.length-1?stopTour():go(at+1);
 // Stays beside its field while the page moves, and out of the way when the field is not on the screen.
 const follow=()=>{frame=requestAnimationFrame(follow);const r=spot(),off=!r||document.querySelector('dialog[open],.proposal-overlay')||r.bottom<40||r.top>innerHeight-20;ring.hidden=box.hidden=!!off;if(off)return;
  const w=box.offsetWidth,h=box.offsetHeight,below=r.bottom+h+22<innerHeight||r.top<h+22,x=Math.max(10,Math.min(document.documentElement.clientWidth-w-10,r.left)),y=below?r.bottom+16:r.top-h-16;
  ring.style.transform=`translate(${Math.round(r.left-5)}px,${Math.round(r.top-5)}px)`;ring.style.width=Math.round(r.right-r.left+10)+'px';ring.style.height=Math.round(r.bottom-r.top+10)+'px';
  box.style.transform=`translate(${Math.round(x)}px,${Math.round(Math.max(8,Math.min(innerHeight-h-8,y)))}px)`;box.dataset.side=below?'below':'above'};
 const press=e=>{if(e.target.closest?.('.primary-action'))stopTour()},key=e=>{if(e.key==='Escape')stopTour()};
 const words=new MutationObserver(draw);words.observe(document.documentElement,{attributes:true,attributeFilter:['lang']});document.addEventListener('click',press,true);document.addEventListener('keydown',key);
 now=()=>{cancelAnimationFrame(frame);words.disconnect();document.removeEventListener('click',press,true);document.removeEventListener('keydown',key);ring.remove();box.remove()};
 row.append(step,skip,back,next);box.append(title,word,row);document.body.append(ring,box);draw();follow();if(again)go(0);
}
// First visit: wait until the form is really on the screen and nothing else is asking for attention.
export function firstTour(){
 if(done())return;let n=0;const wait=setInterval(()=>{
  if(done()||++n>1200)return clearInterval(wait);
  const r=$('.input-card[data-q5] .bill-field')?.getBoundingClientRect();let busy=document.hidden||!!document.querySelector('dialog[open],.proposal-overlay,#results-slot>.result-section');
  try{if(window!==top)busy=busy||[...parent.document.querySelectorAll('dialog[open],[aria-modal=true]')].some(e=>e.getClientRects().length)}catch{}
  if(busy||!r?.width||r.bottom<0||r.top>innerHeight)return;clearInterval(wait);startTour()},700);
}
