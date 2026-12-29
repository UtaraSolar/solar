// For signed-in colleagues with a confirmed name: a two-step pointer the first time the grey line appears, and the notes under More.
// No amounts in here, and nothing opens for a guest.
const SEEN='spower:sales-tip',lang=()=>{const l=document.documentElement.lang;return l==='ms'?'ms':l.startsWith('en')?'en':'zh'},t=(zh,en,ms)=>({zh,en,ms})[lang()];
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n},btn=(cls,text,fn)=>{const b=el('button',cls,text);b.type='button';b.onclick=e=>{e.stopPropagation();fn()};return b};
const may=()=>{try{return window!==top&&!!parent.spowerApprovedName&&!parent.spowerNameWaiting}catch{return false}},owner=()=>{try{return parent.spowerOwner===true}catch{return false}};
let css=false;const style=()=>{if(css)return;css=true;const l=el('link');l.rel='stylesheet';l.href='/quotation/sales-guide.css?v=1';document.head.append(l)};

let tip=null;
export const seen=()=>{try{return localStorage.getItem(SEEN)==='1'}catch{return true}};
export function stopTip(done){if(!tip)return;tip.end();tip=null;if(done)try{localStorage.setItem(SEEN,'1')}catch{}}
// code: the line; eye: the button that switches it off. Both are asked for again each time, because the cards are redrawn.
export function startTip(code,eye){
 if(tip||seen()||!may())return;style();
 const box=el('div','sale-tip'),word=el('p'),row=el('div'),step=el('small');let at=0,frame=0;box.setAttribute('role','status');box.hidden=true;
 const target=()=>at?eye():code();
 const draw=()=>{step.textContent=(at+1)+' / 2';word.textContent=at?t('给顾客看之前，按这个眼睛就能关掉。','Before you show a customer, press this eye to switch it off.','Sebelum tunjuk kepada pelanggan, tekan ikon mata ini untuk tutup.'):owner()?t('C 和 D 只给您看。点一下看明细，也可以改价。','C and D are only for you. Press for details and to change the price.','C dan D hanya untuk anda. Tekan untuk butiran dan tukar harga.'):t('C 只给您看。点一下看明细，也可以改价。','C is only for you. Press for details and to change the price.','C hanya untuk anda. Tekan untuk butiran dan tukar harga.');
  row.replaceChildren(step,...(at?[btn('',t('看说明','Read the notes','Baca nota'),()=>{stopTip(true);openGuide()}),btn('main',t('知道了','Got it','Faham'),()=>stopTip(true))]:[btn('main',t('下一步','Next','Seterusnya'),next)]))};
 const next=()=>{at=1;draw();const e=eye();if(e){const r=e.getBoundingClientRect();if(r.top<70||r.bottom>innerHeight-130)e.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}};
 // Stays beside its target while the page moves; out of sight when the target is.
 const follow=()=>{frame=requestAnimationFrame(follow);if(!may())return stopTip();const e=target(),r=e?.getBoundingClientRect(),busy=!!document.querySelector('dialog[open],.proposal-overlay');
  if(!r||!r.width||busy||r.bottom<60||r.top>innerHeight-40){box.hidden=true;return}box.hidden=false;
  const w=box.offsetWidth,h=box.offsetHeight,below=r.bottom+h+14<innerHeight,x=Math.max(10,Math.min(innerWidth-w-10,r.left)),y=below?r.bottom+10:r.top-h-10;box.style.transform=`translate(${Math.round(x)}px,${Math.round(y)}px)`;box.dataset.side=below?'below':'above';box.style.setProperty('--at',Math.max(14,Math.min(w-26,(at?r.left+r.width/2:r.left+24)-x-6))+'px')};
 const press=e=>{if(!at&&e.target.closest?.('.sale-code'))setTimeout(next);else if(at&&e.target.closest?.('.sales-eye'))stopTip(true)};
 const words=new MutationObserver(draw);words.observe(document.documentElement,{attributes:true,attributeFilter:['lang']});document.addEventListener('click',press,true);
 tip={end(){cancelAnimationFrame(frame);words.disconnect();document.removeEventListener('click',press,true);box.remove()}};
 box.append(word,row);document.body.append(box);draw();follow();
}

const parts=o=>[
 [t('灰字是什么','What the grey line is','Apa itu baris kelabu'),
  t(o?'C 是佣金。D 是还可以给顾客优惠多少。':'C 是佣金的大约范围。',o?'C is the commission. D is how much more you can take off for the customer.':'C is the approximate commission range.',o?'C ialah komisen. D ialah baki diskaun yang masih boleh diberi.':'C ialah anggaran julat komisen.'),
  t('登录并填了名字的同事才看得到。','Only colleagues who signed in and gave a name can see it.','Hanya rakan sekerja yang log masuk dan mengisi nama boleh melihatnya.')],
 [t('看明细','See the details','Lihat butiran'),
  t('点灰字就会展开，再点一次收起。换去别的工具，或两分钟没动，明细会自己收起。','Press the grey line to open it, press again to close. It closes by itself when you go to another tool or after two minutes without use.','Tekan baris kelabu untuk buka, tekan lagi untuk tutup. Ia tertutup sendiri apabila anda ke alat lain atau selepas dua minit tidak digunakan.')],
 [t('改价','Change the price','Tukar harga'),
  t('在明细里按「改价」，'+(o?'拉滑杆或直接打价钱':'打上您要的价钱')+'，再按「应用报价」。这个价钱会跟着去 PDF 和报价记录。','In the details press Change price, '+(o?'drag the slider or type a price':'type your price')+', then press Apply price. The PDF and the saved quotation use this price.','Dalam butiran tekan Tukar harga, '+(o?'gerakkan slider atau taip harga':'taip harga anda')+', kemudian tekan Guna harga. PDF dan rekod sebut harga akan guna harga ini.')],
 [t('最低可以卖多少','The lowest price','Harga minimum'),
  t('打的价钱太低，系统会告诉您最低可以卖多少，低过它就不能报。刚好等于最低价可以。','If your price is too low, the system tells you the lowest price. You cannot quote below it; exactly at it is fine.','Jika harga terlalu rendah, sistem akan beritahu harga minimum. Anda tidak boleh sebut harga di bawahnya; sama dengan harga minimum dibenarkan.'),
  t('地区费和少片数的附加费不能打折。另外加的项目，例如电线，没有佣金。','Regional fees and the extra charge for few panels cannot be discounted. Added items such as cable carry no commission.','Caj kawasan dan caj tambahan untuk bilangan panel sedikit tidak boleh didiskaun. Item tambahan seperti kabel tiada komisen.')],
 [t('给顾客看之前','Before you show a customer','Sebelum tunjuk kepada pelanggan'),
  t('按片数旁边的眼睛，灰字就会关掉，再按一次打开。这台设备会记住您的选择。','Press the eye beside the panel count to switch the line off; press again to bring it back. This device remembers your choice.','Tekan ikon mata di sebelah bilangan panel untuk tutup baris ini; tekan lagi untuk buka. Peranti ini mengingati pilihan anda.'),
  t('关掉以后想看一眼：按住价钱不放，放手就不见。','For a quick look while it is off, hold down a price. Let go and it is gone.','Untuk lihat sekejap semasa ditutup, tekan dan tahan harga. Lepaskan dan ia hilang.'),
  t('PDF 不会印出灰字。但是截图会拍到，截图给顾客之前请先关掉。','The PDF never shows the line. A screenshot does, so switch it off before you send one to a customer.','PDF tidak memaparkan baris ini. Tangkapan skrin akan memaparkannya, jadi tutup dahulu sebelum menghantar kepada pelanggan.')]];
let guide=null;
export function openGuide(){
 if(!may()||guide)return;style();const box=guide=el('dialog','sales-guide'),head=el('header'),body=el('div'),title=el('h2'),close=btn('','×',()=>box.close());title.id='sales-guide-title';box.setAttribute('aria-labelledby',title.id);
 const draw=()=>{if(!may())return box.close();title.textContent=t('销售说明','Sales notes','Nota jualan');close.setAttribute('aria-label',t('关闭','Close','Tutup'));body.replaceChildren(...parts(owner()).map(([h,...p])=>{const s=el('section');s.append(el('h3','',h),...p.map(x=>el('p','',x)));return s}))};
 const words=new MutationObserver(draw);words.observe(document.documentElement,{attributes:true,attributeFilter:['lang']});parent.document.addEventListener('spower-approved-name',draw);
 box.onclose=()=>{words.disconnect();parent.document.removeEventListener('spower-approved-name',draw);box.remove();guide=null};box.onclick=e=>{if(e.target===box)box.close()};
 head.append(title,close);box.append(head,body);document.body.append(box);draw();if(box.isConnected)box.showModal();
}
