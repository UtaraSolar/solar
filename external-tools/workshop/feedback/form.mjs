/* The feedback form. The home page panel and the page at /feedback/ draw the same form.
   The service knows four tools and three kinds; a finer tool name and the device line travel inside the text
   as "【…】" on the first line and "—— …" on the last, and the console (admin/feedback-admin.mjs) reads them back. */
import {CSS as BASE,make} from '../notices/view.mjs?v=3';
export {glide,make} from '../notices/view.mjs?v=3';
const API='https://spower-tools-rates.weiqianchan33.workers.dev/api/feedback',TEST=location.hostname==='workshop-beta.spower-tools.pages.dev',KEPT='spower:feedback-draft';
const W={
 title:['意见反馈','Feedback','Maklum balas'],lead:['写给我们，每一条都会看。','Write to us. We read every one.','Tulis kepada kami. Setiap satu dibaca.'],
 kind:['是哪一种？','What kind is it?','Jenis apa?'],bug:['遇到问题','A problem','Ada masalah'],suggestion:['有个建议','An idea','Ada cadangan'],other:['别的事','Something else','Lain-lain'],
 where:['关于哪个工具？','Which tool?','Alat yang mana?'],
 msg:['发生了什么？','What happened?','Apa yang berlaku?'],msgS:['想怎样改？','What would you change?','Apa yang ingin diubah?'],msgO:['想说什么？','What would you like to say?','Apa yang ingin disampaikan?'],
 hint:['例如：按「导出 PDF」后没有反应，换手机也一样。','For example: nothing happens after “Export PDF”, on my phone too.','Contoh: tiada apa berlaku selepas "Eksport PDF", di telefon pun sama.'],hintS:['例如：希望报价可以一次比较两种方案。','For example: compare two plans in one quotation.','Contoh: bandingkan dua pelan dalam satu sebut harga.'],hintO:['想到什么写什么。','Anything on your mind.','Apa sahaja.'],
 reply:['想收到回复？留个名字和联系方式','Want a reply? Leave your name and contact','Mahu jawapan? Tinggalkan nama dan nombor'],name:['名字','Name','Nama'],contact:['电话或邮箱','Phone or email','Telefon atau e-mel'],
 device:['一起送出设备资料，方便查问题','Include device details to help us find the cause','Sertakan maklumat peranti untuk mencari punca'],
 privacy:['只会送出您在这里看到的内容。请不要写客户资料或密码。','Only what you see here is sent. Please leave out customer details and passwords.','Hanya kandungan di sini dihantar. Jangan tulis maklumat pelanggan atau kata laluan.'],
 send:['送出','Send','Hantar'],sending:['正在送出…','Sending…','Menghantar…'],short:['再多写几个字，至少 5 个字。','Please write a little more, at least 5 characters.','Tulis sedikit lagi, sekurang-kurangnya 5 aksara.'],
 rate:['这个网络刚送出太多次，请一小时后再试。您写的还在。','Too many from this network just now. Try again in an hour; your text is kept.','Terlalu banyak daripada rangkaian ini. Cuba lagi sejam kemudian; teks anda disimpan.'],error:['没有送出去，您写的还在。请检查网络后再试。','Not sent. Your text is kept. Check the connection and try again.','Tidak dihantar. Teks anda disimpan. Semak sambungan dan cuba lagi.'],
 done:['收到了，谢谢您','Received, thank you','Diterima, terima kasih'],doneSub:['我们会看过再处理。留了联系方式的会回复您。','We will look into it, and reply if you left a contact.','Kami akan semak, dan menjawab jika anda tinggalkan nombor.'],doneTest:['这里是测试版，没有真的送出。','This is the test site, so nothing was sent.','Ini laman ujian, jadi tiada yang dihantar.'],receipt:['编号','Reference','Rujukan'],again:['再写一条','Write another','Tulis lagi']};
const at=l=>l==='ms'?2:l==='en'?1:0;export const say=(k,l)=>W[k][at(l)];
export const TOOLS=[['centre','工具中心','Tools centre','Pusat alat','centre'],['quotation','太阳能报价','Quotation','Sebut harga','centre'],['ag','协议 Agreement','Agreement','Perjanjian','ag'],['credit','信用卡分期','Instalments','Ansuran','credit'],['roi','投资回报','Payback','Pulang modal','roi'],['energy','能源模拟','Energy Studio','Simulasi tenaga','centre'],['snapdoc','文件扫描','SnapDoc AI','SnapDoc AI','centre']];
const svg=(d,s=24)=>`<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const ICON={bug:svg('M12 8v5m0 3v.1M10.3 3.9 2.6 17.5A2 2 0 0 0 4.3 20.5h15.4a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z'),suggestion:svg('M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3'),other:svg('M4 5h16v11H10l-5 4v-4H4zM8 9h8M8 12h5')};
export const CSS=BASE+`
.fb{display:grid;gap:20px;padding:8px 6px 4px}.fb .lead{margin:0;color:#ddd7ca}.fb fieldset{border:0;margin:0;padding:0;min-width:0}.fb :is(legend,.lab){font-size:15px;font-weight:650;color:#fff6e4;margin:0 0 10px;padding:0;display:block}
.fb input[type=radio]{position:absolute;opacity:0;width:1px;height:1px}
.kinds{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.kinds label{position:relative;display:grid;justify-items:center;gap:6px;padding:14px 6px 12px;border:1px solid #ffffff2b;border-radius:16px;background:#ffffff0a;font-weight:650;font-size:14.5px;line-height:1.35;text-align:center;cursor:pointer;transition:background .18s,border-color .18s,transform .18s}.kinds svg{color:#cfd5d3;transition:color .18s}.kinds label:active{transform:scale(.97)}
.kinds label:has(:checked){border-color:var(--gold);background:color-mix(in srgb,var(--gold) 14%,transparent);color:#fff}.kinds label:has(:checked) svg{color:var(--gold)}
.tools{display:flex;flex-wrap:wrap;gap:8px}.tools label{position:relative;display:inline-flex;align-items:center;min-height:44px;padding:0 15px;border-radius:22px;border:1px solid #ffffff2b;background:#ffffff0a;font-size:14.5px;cursor:pointer;transition:background .18s,border-color .18s}.tools label:has(:checked){background:var(--gold);border-color:var(--gold);color:#22160a;font-weight:700}
:is(.kinds,.tools) label:hover{border-color:#ffffff66}:is(.kinds,.tools) label:has(:focus-visible){outline:3px solid var(--gold);outline-offset:2px}
.fb :is(textarea,input:not([type])){width:100%;font:16px/1.55 system-ui,"Microsoft YaHei",sans-serif;color:#fff;background:color-mix(in srgb,var(--deep) 70%,#000);border:1px solid #ffffff38;border-radius:14px;padding:12px 14px;min-height:48px}.fb textarea:not([type]){min-height:132px;resize:vertical;field-sizing:content;max-height:42vh}.fb ::placeholder{color:#b1b5b0;opacity:1}.fb :is(textarea,input):focus-visible{outline:3px solid var(--gold);outline-offset:1px}
.count{display:block;text-align:end;font-size:13px;color:#c2bdb1;margin-top:4px;min-height:20px}
.fold{border:1px solid #ffffff24;border-radius:14px;background:#ffffff08}.fold summary{cursor:pointer;list-style:none;display:flex;justify-content:space-between;gap:10px;align-items:center;min-height:48px;padding:8px 14px;font-weight:600;font-size:14.5px;line-height:1.4}.fold summary::-webkit-details-marker{display:none}.fold summary svg{flex:none;transition:transform .2s;color:#c9c3b5}.fold[open] summary svg{transform:rotate(180deg)}.fold>div{display:grid;gap:12px;padding:4px 14px 14px}.fold label{display:grid;gap:6px;font-size:14px;color:#dcd6c9}
.dev{display:grid;grid-template-columns:24px minmax(0,1fr);gap:2px 10px;align-items:start;cursor:pointer;font-size:14.5px;min-height:44px;padding:4px 2px}.dev input{width:22px;height:22px;margin:1px 0 0;accent-color:var(--gold)}.dev small{grid-column:2;color:#c2bdb1;font-size:13px;overflow-wrap:anywhere}
.fb .fine{margin:0;font-size:13.5px;color:#c9c3b5}.fb .send{width:100%;min-height:52px;font-size:16px}.fb .send:disabled{opacity:.6;cursor:default}.fb .bad{margin:0;color:#ffbcad;font-size:14.5px}.fb .bad:empty{display:none}
.fine-end{position:sticky;bottom:-24px;display:grid;gap:10px;margin:0 -6px;padding:12px 6px 16px;background:linear-gradient(transparent,var(--deep) 18px)}
.ok{display:grid;justify-items:center;text-align:center;gap:10px;padding:clamp(28px,9vh,80px) 16px 32px}.ok .ring{width:84px;height:84px;border-radius:50%;display:grid;place-items:center;color:#22160a;background:var(--gold);animation:pop .5s cubic-bezier(.2,1.5,.4,1) both}.ok .ring path{stroke-dasharray:24;animation:tick .45s .28s ease-out both}@keyframes pop{from{transform:scale(.4);opacity:0}}@keyframes tick{from{stroke-dashoffset:24}to{stroke-dashoffset:0}}.ok h3{margin:10px 0 0!important;font-size:21px!important;color:#fff6e4!important}.ok p{margin:0;color:#ddd7ca}.ok code{font:600 14px ui-monospace,monospace;color:#e6dfcf;background:#ffffff14;padding:4px 10px;border-radius:8px;user-select:all}.ok .btn{margin-top:12px}
@media(max-width:360px){.kinds{gap:7px}.kinds label{font-size:13.5px}}`;
let sheet;export function dress(root){try{sheet||(sheet=new CSSStyleSheet(),sheet.replaceSync(CSS));root.adoptedStyleSheets=[sheet]}catch{const s=document.createElement('style');s.textContent=CSS;root.append(s)}}
export function device(){const u=navigator.userAgent,os=/iPhone|iPad/.test(u)?'iOS '+(/OS (\d+[_\d]*)/.exec(u)?.[1].replace(/_/g,'.')||''):/Android ([\d.]+)/.test(u)?'Android '+RegExp.$1:/Windows/.test(u)?'Windows':/Mac OS/.test(u)?'macOS':'',b=/Edg\/(\d+)/.exec(u)?.[1],s=/SamsungBrowser\/(\d+)/.exec(u)?.[1],c=/(?:Chrome|CriOS)\/(\d+)/.exec(u)?.[1],f=/(?:Firefox|FxiOS)\/(\d+)/.exec(u)?.[1],v=/Version\/([\d.]+).*Safari/.exec(u)?.[1];
 return [os.trim(),b?'Edge '+b:s?'Samsung '+s:f?'Firefox '+f:c?'Chrome '+c:v?'Safari '+v:'',(window.screen?.width||innerWidth)+'×'+(window.screen?.height||innerHeight),location.hostname].filter(Boolean).join(' · ')}

/** Draws the form in `box`. `lang` is asked each time, so the language menu keeps working. Returns {draw, setTool}. */
export function mountForm(box,{lang,tool='centre',scroller}){
 const blank=()=>({kind:'bug',tool,message:'',name:'',contact:'',device:true,id:crypto.randomUUID()});
 let d=blank(),busy=false,sent=false,why='',open=false;
 try{const k=JSON.parse(sessionStorage.getItem(KEPT));if(k?.message)d={...d,...k,tool:k.tool||tool}}catch{}
 const keep=()=>{try{d.message||d.name||d.contact?sessionStorage.setItem(KEPT,JSON.stringify(d)):sessionStorage.removeItem(KEPT)}catch{}};
 const pick=(name,value,label,icon)=>{const l=make('label'),i=make('input');i.type='radio';i.name='fb-'+name;i.value=value;i.checked=d[name]===value;i.onchange=()=>{d[name]=value;keep();if(name==='kind')ask()};l.append(i);if(icon){const s=make('span');s.innerHTML=icon;l.append(s)}l.append(label);return l};
 let area,lab,count,bad,go,dev;
 function ask(){const L=lang(),x={bug:'',suggestion:'S',other:'O'}[d.kind];lab.textContent=say('msg'+x,L);area.placeholder=say('hint'+x,L);dev.hidden=d.kind!=='bug'}
 function draw(){
  const L=lang();
  if(sent){const ok=make('div','ok'),ring=make('div','ring'),again=make('button','btn',say('again',L)),code=make('code','',d.id.slice(0,8).toUpperCase()),p=make('p','',say('receipt',L)+' ');ring.innerHTML=svg('M5 12.5 10 17 19 7.5',42);p.append(code);again.onclick=()=>{sent=false;d=blank();draw();area.focus()};const h=make('h3','',say('done',L));h.tabIndex=-1;ok.append(ring,h,make('p','',say(TEST?'doneTest':'doneSub',L)));if(!TEST)ok.append(p);ok.append(again);box.replaceChildren(ok);return h.focus({preventScroll:true})}
  const f=make('form','fb'),kinds=make('fieldset'),k=make('div','kinds'),tools=make('fieldset'),c=make('div','tools'),m=make('div'),fold=make('details','fold'),sum=make('summary','',say('reply',L)),in_=make('div'),end=make('div','fine-end');
  f.noValidate=true;for(const x of ['bug','suggestion','other'])k.append(pick('kind',x,say(x,L),ICON[x]));kinds.append(make('legend','',say('kind',L)),k);
  for(const [id,...n] of TOOLS)c.append(pick('tool',id,n[at(L)]));tools.append(make('legend','',say('where',L)),c);
  lab=make('label','lab');area=make('textarea');area.id='fb-text';lab.htmlFor='fb-text';area.maxLength=2700;area.value=d.message;count=make('span','count');const tally=()=>count.textContent=d.message.length>2200?d.message.length+' / 2700':'';area.oninput=()=>{d.message=area.value;why='';bad.textContent='';tally();keep()};m.append(lab,area,count);tally();
  dev=make('label','dev');const chk=make('input');chk.type='checkbox';chk.checked=d.device;chk.onchange=()=>{d.device=chk.checked;keep()};dev.append(chk,make('span','',say('device',L)),make('small','',device()));
  sum.insertAdjacentHTML('beforeend',svg('m7 10 5 5 5-5',20));for(const [key,ac,max] of [['name','name',80],['contact','off',160]]){const l=make('label','',say(key,L)),i=make('input');i.maxLength=max;i.autocomplete=ac;i.value=d[key];i.oninput=()=>{d[key]=i.value;keep()};l.append(i);in_.append(l)}fold.append(sum,in_);fold.open=open||!!(d.name||d.contact);fold.ontoggle=()=>open=fold.open;
  bad=make('p','bad',why?say(why,L):'');bad.setAttribute('role','alert');go=make('button','btn gold send',say(busy?'sending':'send',L));go.type='submit';go.disabled=busy;end.append(bad,go);
  f.append(make('p','lead',say('lead',L)),kinds,tools,m,dev,fold,make('p','fine',say('privacy',L)),end);f.onsubmit=e=>{e.preventDefault();void send(f)};box.replaceChildren(f);f.inert=busy;ask()}
 async function send(f){
  if(busy)return;const text=d.message.trim(),L=lang();if(text.length<5){why='short';bad.textContent=say(why,L);area.focus();return}
  const T=TOOLS.find(x=>x[0]===d.tool)||TOOLS[0],message=(T[4]!==T[0]?'【'+T[1]+'】\n':'')+text+(d.kind==='bug'&&d.device?'\n—— '+device():'');
  busy=true;why='';f.inert=true;go.disabled=true;go.textContent=say('sending',L);
  try{if(TEST)await new Promise(r=>setTimeout(r,500));else{const r=await fetch(API,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:d.id,tool:T[4],category:d.kind,message,name:d.name.trim(),contact:d.contact.trim()}),signal:AbortSignal.timeout(15000)}),v=await r.json().catch(()=>({}));if(!r.ok||!v.submitted){why=r.status===429?'rate':'error';throw 0}}
   sent=true;try{sessionStorage.removeItem(KEPT)}catch{}}catch{why||='error'}
  busy=false;draw();if(sent)scroller?.scrollTo({top:0});else bad.scrollIntoView({block:'nearest'})}
 draw();
 return{draw,setTool(v){if(!d.message&&!sent&&!busy&&TOOLS.some(x=>x[0]===v)){tool=v;d.tool=v;draw()}}}
}
