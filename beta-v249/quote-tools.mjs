// Quotation number, extra charges, inverter limit, battery by the hour, and the private money view of saved quotations.
// No amounts are kept here: fees come from the price service, commission only after the service has checked the sign-in.
import {ask as desk} from '/desk.mjs?v=1';
const page=()=>{const l=document.documentElement.lang;return l==='ms'?'ms':l.startsWith('en')?'en':'zh'};
const pick=(l,zh,en,ms)=>l==='ms'?ms:l==='en'?en:zh,t=(zh,en,ms)=>pick(page(),zh,en,ms);
const rm=c=>'RM '+(c/100).toLocaleString('en-MY',{minimumFractionDigits:c%100?2:0,maximumFractionDigits:2});
const el=(tag,cls,text)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(text!=null)x.textContent=text;return x};

// ---- quotation number exactly in the company's format. It starts at 501 each month so that it does not meet the company system's own 001, 002 ...; -R2 for a changed copy of an earlier one
const mark=()=>{let v='';try{v=localStorage.getItem('spower-quote-mark')||'';if(!v){v='SP'+Array.from(crypto.getRandomValues(new Uint8Array(2)),b=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b%32]).join('');localStorage.setItem('spower-quote-mark',v)}}catch{}return v||'SP'};
function owner(){let n='';try{n=String(parent.spowerApprovedName||'')}catch{}const w=n.toUpperCase().match(/[A-Z0-9]{2,}/);return w?w[0].slice(0,8):mark()}
export const noText=i=>i?.quoteNo?i.quoteNo+(i.quoteRev>1?'-R'+i.quoteRev:''):'';
export const autoNo=v=>!v||/^(SP-R-\d{4}-[A-Z0-9]{2,8}-T?\d{3,}|[A-Z0-9]{2,8}-\d{4}-\d{3,})(-R\d+)?$/.test(v);
const headNow=()=>{const d=new Date(Date.now()+288e5);return `SP-R-${String(d.getUTCFullYear()).slice(2)}${String(d.getUTCMonth()+1).padStart(2,'0')}-${owner()}-`};
const counted=()=>{try{return JSON.parse(localStorage.getItem('spower-quote-count')||'{}')||{}}catch{return{}}};
// Signed in, the number comes from the counter everybody shares. One is kept ready, so saving never waits; it belongs to this device until used.
const READY='spower-quote-ready',ready=()=>{try{const v=JSON.parse(localStorage.getItem(READY)||'null');return v&&typeof v.id==='string'?v:null}catch{return null}},shared=()=>{try{return window!==top&&!!parent.spowerApprovedName&&/[A-Z0-9]{2,}/.test(String(parent.spowerApprovedName).toUpperCase())&&typeof parent.nextQuoteNumber==='function'}catch{return false}};
let asking=null,later=0;
function reserve(){
 if(!shared()||asking)return;const head=headNow();let r=ready();if(r?.head===head&&r.no)return;
 // The request keeps its id until it is answered: a lost answer is asked for again and gives the same number.
 if(r?.head!==head)r={head,id:crypto.randomUUID()};try{localStorage.setItem(READY,JSON.stringify(r))}catch{return}
 const seen=Math.max(0,Number(counted()[head])||0);clearTimeout(later);
 asking=parent.nextQuoteNumber(window,r.id,seen).then(no=>{if(typeof no==='string'&&no.startsWith(head)&&/^\d{3,}$/.test(no.slice(head.length))&&ready()?.id===r.id)localStorage.setItem(READY,JSON.stringify({...r,no}))}).catch(()=>{later=setTimeout(reserve,20000)}).finally(()=>{asking=null});
}
if(window!==top){try{parent.document.addEventListener('spower-approved-name',reserve)}catch{}addEventListener('online',reserve);document.addEventListener('visibilitychange',()=>{if(!document.hidden)reserve()});setTimeout(reserve,2500)}
export function nextNo(list){
 const head=headNow(),keep=n=>{try{localStorage.setItem('spower-quote-count',JSON.stringify({[head]:n}))}catch{}},numbers=new Set(list.map(x=>String(x.snapshot?.input?.quoteNo||'')));
 let n=Math.max(500,Number(counted()[head])||0);for(const v of numbers)if(v.startsWith(head)&&/^\d+$/.test(v.slice(head.length)))n=Math.max(n,Number(v.slice(head.length))||0);
 if(shared()){
  const r=ready();if(r?.head===head&&r.no){try{localStorage.removeItem(READY)}catch{}keep(Math.max(n,Number(r.no.slice(head.length))));setTimeout(reserve,0);if(!numbers.has(r.no))return r.no}
  // No answer from the counter (no network): T and five random digits, so it still meets no other number.
  keep(n);setTimeout(reserve,0);let no;do no=head+'T'+String(1e4+crypto.getRandomValues(new Uint32Array(1))[0]%9e4);while(numbers.has(no));return no;
 }
 keep(++n);return head+String(n).padStart(3,'0');
}
export const nextRev=(list,no)=>Math.max(1,...list.filter(x=>x.snapshot?.input?.quoteNo===no).map(x=>x.snapshot.input.quoteRev||1))+1;
// Has a reopened quotation really changed? Things a newer version adds by itself, or the language, do not count.
const WORTH=['name','phone','address','bill','area','phase','brand','mode','count','device','device2','markup','salesPromotion','dayShare','afa','rebateEnabled','paybackNet','battery249','extras','cccPick','panelW','paymentScheduleId','recommendedPlan'];
const flat=v=>v===''||v==null||v===false?null:v;
export const sameQuote=(a,b)=>WORTH.every(k=>k==='rebateEnabled'||k==='paybackNet'?(a.input[k]!==false)===(b.input[k]!==false):Object.is(flat(a.input[k]),flat(b.input[k])))&&JSON.stringify([...(a.input.plans||[])].sort())===JSON.stringify([...(b.input.plans||[])].sort())&&JSON.stringify((a.plans||[]).map(p=>p.original))===JSON.stringify((b.plans||[]).map(p=>p.original));

// ---- extra charges. RC blocks and RSD are priced by the service with their own commission; everything else goes to the company in full,
// without commission, and raises the lowest selling price by the same amount ("through").
let fees,at=0;
export async function loadFees(){
 if(fees&&Date.now()-at<60000)return fees;
 for(let i=0;i<3;i++){try{const r=await desk('price','fees',()=>({method:'POST',headers:{'Content-Type':'application/json'},body:'{}',cache:'no-store',signal:AbortSignal.timeout(8000)}));if(r.ok){fees=await r.json();at=Date.now();return fees}}catch{}await new Promise(d=>setTimeout(d,300*(i+1)))}
 return fees||null;
}
// The AFA set in the console replaces the built-in one, but never a figure the user typed in the settings.
export async function officeAfa(get,set,base){
 const f=await loadFees();if(!f)return;const v=Number.isInteger(f.fees?.afa)?f.fees.afa/1e4:null;let last='';try{last=localStorage.getItem('spower-office-afa')||''}catch{}
 const now=get(),ours=now===base||String(now)===last;if(ours&&now!==(v??base))set(v??base);
 try{v===null?localStorage.removeItem('spower-office-afa'):ours&&localStorage.setItem('spower-office-afa',String(v))}catch{}
}
export const KINDS=['cable','rc','rsd','sky','ct','dc','own'];
const NAME={cable:['AC 线','AC cable','Kabel AC'],rc:['RC Block','RC Block','RC Block'],rsd:['RSD','RSD','RSD'],sky:['Skylift','Skylift','Skylift'],ct:['CT 线','CT cable','Kabel CT'],dc:['DC 线','DC cable','Kabel DC'],own:['其他','Other item','Lain-lain']};
const UNIT={cable:['米','m','m'],ct:['米','m','m'],dc:['米','m','m'],sky:['次','time(s)','kali'],rc:['个','pcs','unit'],rsd:['个','pcs','unit'],own:['个','unit(s)','unit']};
const by=(o,k,l)=>pick(l,...o[k]);
export const kindName=(k,l=page())=>by(NAME,k,l);
export function list(text){try{const v=JSON.parse(text||'[]');return Array.isArray(v)?v.filter(x=>x&&KINDS.includes(x.k)).slice(0,20):[]}catch{return[]}}
const amountOf=(x,count)=>x.k==='rsd'&&x.qty==null?Math.ceil(count/2):Number(x.qty);
// Price in sen of one unit for one plan: {unit} from the company table, {refused} when that size is not accepted, {} when it has to be typed.
export function tablePrice(x,phase,powers){
 const f=fees?.fees;if(!f)return{};
 if(x.k!=='cable')return x.k!=='own'&&f[x.k]!=null?{unit:f[x.k]}:{};
 if(powers.length!==1)return{};
 const row=f.cable.find(r=>r.phase===phase&&r.kw.includes(powers[0]));if(!row)return{};
 const v=row[x.size===16?'mm16':'mm10'];return v===0?{refused:true}:v==null?{}:{unit:v};
}
export async function extraFor(input,plans,count){
 const items=list(input.extras),nil=()=>plans.map(()=>0);if(!items.length)return{cents:nil(),through:nil(),parts:plans.map(()=>({})),items:[]};
 if(items.some(x=>!x.inc))if(!await loadFees())throw Error(t('暂时拿不到附加收费的价钱，请再按一次计算。','The extra charges could not be loaded. Calculate again.','Caj tambahan tidak dapat dimuatkan. Kira semula.'));
 const cents=nil(),through=nil(),parts=plans.map(()=>({})),out=[];
 for(const x of items){
  const qty=amountOf(x,count),name=(x.k==='own'&&x.name?.trim())||kindName(x.k);
  if(!(qty>0)||qty>1e5||(x.k==='rc'||x.k==='rsd')&&!(Number.isInteger(qty)&&qty<=500))throw Error(t(`「${name}」还没填数量。`,`Enter the quantity of "${name}".`,`Isi kuantiti "${name}".`));
  if(x.k==='own'&&!x.name?.trim())throw Error(t('「其他」还没填名称。','Enter the name of the other item.','Isi nama item lain.'));
  const units=plans.map((p,i)=>{
   if(x.plans&&!x.plans.includes(i))return null;if(x.inc)return 0;
   const table=tablePrice(x,input.phase,p.powers);
   if(table.refused)throw Error(t(`${p.powers[0]}kW 逆变器不接受 10mm² 的 AC 线，请选 16mm²。`,`10mm² AC cable is not accepted for the ${p.powers[0]}kW inverter. Choose 16mm².`,`Kabel AC 10mm² tidak diterima untuk inverter ${p.powers[0]}kW. Pilih 16mm².`));
   const typed=x.unit===''||x.unit==null?NaN:Math.round(Number(x.unit)*100),unit=table.unit??typed;
   if(!(unit>0)||unit>1e8)throw Error(t(`「${name}」选了收费，但还没填单价。`,`"${name}" is charged but has no unit price.`,`"${name}" dicaj tetapi tiada harga seunit.`));
   return unit;
  });
  if(units.every(u=>u===null))continue;
  units.forEach((u,i)=>{if(!u)return;const v=Math.round(u*qty),k={rc:'r',rsd:'s'}[x.k];cents[i]+=v;if(k)parts[i][k]=(parts[i][k]||0)+qty;else through[i]+=v});
  out.push({k:x.k,...(x.k==='own'?{name:x.name.trim()}:{}),...(x.k==='cable'?{size:x.size===16?16:10}:{}),qty,inc:!!x.inc,units});
 }
 return{cents,through,parts,items:out};
}
const planName=(i,l)=>i?pick(l,`${i} 粒电池`,`${i} ${i>1?'batteries':'battery'}`,`${i} bateri`):pick(l,'无电池','no battery','tanpa bateri');
// One line for each extra, for the screen and for the customer's PDF.
export function extraLines(result,lang=page(),ticked=result.input.plans){
 return (result.table?.items||[]).map(x=>{
  const use=x.units.map((u,i)=>[u,i]).filter(([u,i])=>u!==null&&(ticked||[]).includes(i));if(!use.length)return'';
  const title=(x.k==='own'?x.name:kindName(x.k,lang))+(x.size?` ${x.size}mm²`:'')+(x.k==='cable'?pick(lang,'（额外部分）',' (extra length)',' (panjang tambahan)'):''),qty=`${x.qty.toLocaleString('en-MY')} ${by(UNIT,x.k,lang)}`,only=use.length<(ticked||[]).length?pick(lang,`（只限${use.map(([,i])=>planName(i,lang)).join('、')}）`,` (${use.map(([,i])=>planName(i,lang)).join(', ')} only)`,` (${use.map(([,i])=>planName(i,lang)).join(', ')} sahaja)`):'';
  if(x.inc)return`${title} ${qty}${pick(lang,'，已包含',', included',', termasuk')}${only}`;
  const kinds=[...new Set(use.map(([u])=>u))];
  return`${title} ${qty} × ${kinds.map(rm).join(' / ')} = ${kinds.map(u=>rm(Math.round(u*x.qty))).join(' / ')}${pick(lang,'，已算进价钱',', in the price',', dalam harga')}${only}`;
 }).filter(Boolean);
}
export const extraNote=(result,lang)=>{const v=extraLines(result,lang),c=cccNote(result,lang);return[v.length?pick(lang,'附加项目：','Extra items: ','Item tambahan: ')+v.join(pick(lang,'；','; ','; ')):'',c].filter(Boolean).join(pick(lang,'。','. ','. '))};

// ---- CCC: a separate fee when the inverters together are above 5 kW (single phase) or 15 kW (three phase). Never part of the system price,
// the commission or the lowest price. The amount is the CCC line of the owner's price list. A saved quotation keeps what it had.
let cccSen,cccAt=0;
async function cccFee(){
 if(cccAt&&Date.now()-cccAt<60000)return cccSen;
 for(let i=0;i<3;i++){try{const r=await desk('ci','ccc',()=>({method:'POST',headers:{'Content-Type':'application/json'},body:'{}',cache:'no-store',signal:AbortSignal.timeout(6000)}));if(r.ok){cccSen=(await r.json()).sen;cccAt=Date.now();return cccSen}}catch{}await new Promise(d=>setTimeout(d,300*(i+1)))}
 return null;
}
const overCcc=(phase,powers)=>powers.reduce((a,b)=>a+(b||0),0)>(phase===1?5:15);
export async function cccFor(phase,plans){const on=plans.map(p=>overCcc(phase,p.powers));return on.some(Boolean)?{sen:await cccFee(),on}:null}
export const cccOf=(result,i)=>result.table?.ccc?.on?.[i]?result.table.ccc:null;
export const cccText=(sen,lang=page())=>{const v=Number.isFinite(sen)?rm(sen).replace('RM ','RM'):'';return pick(lang,`另加 CCC 申请费${v?' '+v:''}，要等 TNB 批准`,`CCC application fee${v?' of '+v:''} is extra, subject to TNB approval`,`Yuran permohonan CCC${v?' '+v:''} dikenakan berasingan, tertakluk pada kelulusan TNB`)};
// "No CCC": the smaller inverter is really applied for and installed. Say what that costs at noon; the savings in the quotation do not have it taken off.
export const smallOf=(result,i)=>{const v=result.table?.small;return v&&(v.plans===undefined||v.plans.includes(i))?v:null};
export const smallText=(v,lang=page())=>{const less=v.loss>=1?Math.round(v.loss):0;return pick(lang,
 `配 ${v.kw}kW 逆变器，不用申请 CCC`+(less?`。中午发电受 ${v.kw}kW 限制，每月约少省 RM${less}，节省数字还没扣`:''),
 `${v.kw} kW inverter, no CCC application needed`+(less?`. Output is held at ${v.kw} kW around noon, about RM${less} less saved a month; the savings shown do not have this taken off`:''),
 `Inverter ${v.kw} kW, permohonan CCC tidak diperlukan`+(less?`. Penjanaan tengah hari dihadkan pada ${v.kw} kW, penjimatan kurang kira-kira RM${less} sebulan; belum ditolak daripada angka penjimatan`:''))};
export function cccNote(result,lang=page(),ticked=result.input.plans){
 const c=result.table?.ccc,plans=ticked||[],only=use=>use.length<plans.length?pick(lang,`（只限${use.map(i=>planName(i,lang)).join('、')}）`,` (${use.map(i=>planName(i,lang)).join(', ')} only)`,` (${use.map(i=>planName(i,lang)).join(', ')} sahaja)`):'';
 const big=plans.filter(i=>c?.on?.[i]),low=plans.filter(i=>smallOf(result,i));
 return[big.length?cccText(c.sen,lang)+only(big):'',low.length?smallText(result.table.small,lang)+only(low):''].filter(Boolean).join(pick(lang,'。','. ','. '));
}
// One way to write the panels everywhere: the total, how many are paid for and how many are free, and the size, which counts them all.
export const panelCount=(q,lang=page())=>{const p=q.panelPromotion;return p?.free?pick(lang,`共 ${q.count} 片（付 ${p.paid} + 送 ${p.free}）`,`${q.count} panels in total (${p.paid} paid + ${p.free} free)`,`${q.count} panel semuanya (${p.paid} bayar + ${p.free} percuma)`):pick(lang,`${q.count} 片`,`${q.count} panels`,`${q.count} panel`)};
export const panelText=(q,lang=page())=>(panelCount(q,lang)+(otherPanel(q.input?.panelW)?' · '+panelOf(q).brand+' '+panelOf(q).w+'W':'')+' · '+q.kwp.toFixed(2)+' kWp').replace('） ·','）·');

// ---- the three panels on the price list. Warranty years and power left after 30 years are from the makers' data sheets.
export const PANELS={
 655:{w:655,brand:'LONGi',name:'LONGi Hi-MO 9',model:'LR8-66HYD-655M',years:15,keep:'88.85%',image:'/quotation/catalog/products/longi.png'},
 740:{w:740,brand:'Trina',name:'Trina Vertex N',model:'TSM-NEG21C.20',years:12,keep:'87.4%',image:'/quotation/catalog/products/trina.png'},
 620:{w:620,brand:'LONGi',name:'LONGi Hi-MO 7',model:'LR8-66HGD-620M',years:12,keep:'87.4%',image:'/quotation/catalog-20261028/longi7-product.png'}};
// 740 or 620 when chosen, undefined for the usual 655.
export const otherPanel=v=>+v===740||+v===620?+v:undefined;
export const panelOf=q=>{const w=Math.round((q?.settings?.panelKwp||.655)*1000);return PANELS[w]||{...PANELS[655],w,model:''}};
// The same wording with the product warranty of the panel in this quotation (all written texts say 15 years).
export const forPanel=(words,panel)=>{
 if(panel.years===15)return words;
 const fix=v=>typeof v==='string'?v.replace(/\b15( ?年|-year| tahun)/g,panel.years+'$1'):Array.isArray(v)?v.map(fix):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).map(([k,x])=>[k,fix(x)])):v;
 return fix(words)};

// ---- APsystems micro inverters: one DS3D-H for every four panels, one DS3-H for the last two. Even counts only, never with a battery.
export const microOf=(n,phase)=>{const four=Math.floor(n/4),two=n%4?1:0;return{brand:'APsystems',model:[four&&`DS3D-H × ${four}`,two&&`DS3-H × ${two}`].filter(Boolean).join(' + '),power:Math.round((four*2+two*.96)*100)/100,phase}};
export const microWord=()=>t('APsystems 微逆变器（没有电池的方案）','APsystems micro inverters (plan without a battery)','Mikroinverter APsystems (pelan tanpa bateri)');

// ---- inverter limit, the company's rule: panels up to twice the inverter's kW, whole panels only
const PANEL=.655;
export const powersOf=d=>String(d?.power??'').split('+').map(Number).filter(v=>v>0);
export const limitOf=(powers,w)=>powers.reduce((s,p)=>s+Math.floor(2*p/Math.max(PANEL,(otherPanel(w)||0)/1000)+1e-9),0);
export const limitWord=(p,w)=>t(`最多 ${limitOf([p],w)} 片`,`up to ${limitOf([p],w)} panels`,`maks ${limitOf([p],w)} panel`);
// Share of the daily output per kWp in each hour from 08:00 to 20:00, in percent, for each sun-hour area.
const SHAPE={3:[3,11,24,49,72,51,32,25,15,12,5,1],3.2:[3,13,26,51,75,53,34,27,17,14,6,1],3.3:[4,14,27,52,75,55,35,29,18,13,7,1],3.5:[5,16,29,54,77,57,37,31,20,15,8,1],3.7:[6,18,31,57,77,60,40,33,22,16,9,1]};
const shape=sun=>{const k=Object.keys(SHAPE).map(Number).sort((a,b)=>Math.abs(a-sun)-Math.abs(b-sun))[0];return SHAPE[k]};
export const output=result=>shape(result.sun).map(v=>v/100*result.kwp);
export function peak(result,powers){const made=result.kwp*Math.max(...shape(result.sun))/100,cap=powers.reduce((a,b)=>a+b,0);return{made,cap,out:Math.min(made,cap)}}
// A day from 08:00, the same way as the company calculator: solar serves the house first, the rest charges the battery.
export function hours(result,i,powers){
 const month=result.usage.kwh,share=result.input.dayShare,sun=shape(result.sun),cap=powers.reduce((a,b)=>a+b,0),full=(result.battery?.batteryUsable||0)*i;let left=0,day;
 for(let d=0;d<3;d++){day=[];for(let h=0;h<24;h++){
  const need=month*(h<12?share:1-share)/360,made=h<12?Math.min(result.kwp*sun[h]/100,cap):0,solar=Math.min(need,made),into=Math.min(made-solar,full-left),out=Math.min(need-solar,left);
  left+=into-out;day.push({need,made,solar,battery:out,grid:Math.max(0,need-solar-out),into,sold:Math.max(0,made-solar-into),left});
 }}
 return day;
}
export function lasts(day){
 const from=day.findIndex((x,h)=>h>=5&&x.battery>1e-6);if(from<0)return null;
 const end=day.findIndex((x,h)=>h>=from&&x.grid>1e-6);if(end<0)return{all:true};
 // Said to the nearest half hour; raw is the exact point for the chart.
 const raw=end+day[end].battery/(day[end].battery+day[end].grid);return{raw,at:Math.round(raw*2)/2};
}
export function clock(at,l=page()){
 const half=Math.round((8+at)*2)/2%24,h=Math.floor(half),m=half%1?30:0,h12=h%12||12;
 if(l==='en')return h12+(m?':30':'')+(h<12?' am':' pm');if(l==='ms')return h12+(m?'.30':'.00')+(h<12?(h<1?' tengah malam':' pagi'):h<14?' tengah hari':h<19?' petang':' malam');
 return(h<5?'凌晨 ':h<12?'早上 ':h<13?'中午 ':h<18?'下午 ':'晚上 ')+(h===0?12:h12)+' 点'+(m?'半':'');
}
export const lastWord=v=>!v?'':v.all?t('电池约可以用到早上','Battery lasts about until morning','Bateri tahan kira-kira hingga pagi'):t(`电池约用到${clock(v.at)}`,`Battery lasts until about ${clock(v.at)}`,`Bateri tahan hingga kira-kira ${clock(v.at)}`);

// ---- what app.js lends to the screen
let host=null;
export const lend=v=>{host=v};
export const lent=()=>host;

// ---- selling price, company receipts and commission of saved quotations. Hidden until asked for; nothing is stored.
let open=false;const known=new Map();
export async function recordMoney(box,records){
 const rows=records.filter(r=>r.snapshot?.plans?.some(p=>p?.original>0)&&r.entrySource!=='direct');let bar=box.parentElement.querySelector('.record-money-bar');
 if(!bar){bar=el('div','record-money-bar');box.before(bar)}bar.hidden=!rows.length;
 const b=el('button','',open?t('隐藏价钱和佣金','Hide prices and commission','Sembunyi harga dan komisen'):t('显示价钱和佣金','Show prices and commission','Papar harga dan komisen'));b.type='button';b.setAttribute('aria-pressed',String(open));b.onclick=e=>{e.stopPropagation();open=!open;if(!open)known.clear();recordMoney(box,records)};
 bar.replaceChildren(b,...(open?[el('small','',t('只有自己看得到，不会出现在 PDF 或分享链接','Only you see this. It never appears in a PDF or share link','Hanya anda nampak. Tidak dipaparkan dalam PDF atau pautan'))]:[]));
 box.querySelectorAll('.record-money').forEach(x=>x.remove());if(!open)return;
 let signed=false;try{signed=window!==top&&!!parent.spowerApprovedName&&!parent.spowerNameWaiting&&!!parent.readSalesPrice}catch{}
 const wait=[];
 for(const r of rows){
  const card=box.querySelector(`[data-record-id="${CSS.escape(r.id)}"]`);if(!card)continue;const q=r.snapshot,table=q.table,ul=el('ul','record-money');card.querySelector('p')?.after(ul);
  for(const i of [...(q.input.plans||[])].sort()){
   const p=q.plans[i];if(!p?.available&&!(p?.original>0))continue;const li=el('li'),price=Math.round(p.original*100),extra=table?.extra?.[i]||0,note=el('span','',!table?.ask?t('旧价版本，没有佣金资料','Earlier price list, no commission data','Senarai harga lama, tiada data komisen'):signed?'…':t('登录后看佣金','Sign in to see commission','Log masuk untuk lihat komisen'));
   li.append(el('b','',planName(i,page())),el('strong','',rm(price)),note);ul.append(li);
   if(signed&&table?.ask?.[i])wait.push({note,price,extra,q:{...table.ask[i],zone:!!table.fee,amount:price-extra}});
  }
 }
 const say=(w,v)=>{
  if(!v){w.note.textContent=t('暂时查不到佣金','Commission not available now','Komisen tidak dapat dipaparkan');return}
  if(!v.ok){w.note.textContent=t('低过现在的最低可卖价','Below the present lowest price','Di bawah harga minimum semasa');return}
  const wait=v.pending?t(' · 待确认：公司价还没更新',' · to be confirmed: company price not updated',' · belum disahkan: harga syarikat belum dikemas kini'):'';
  const round=c=>'RM '+Math.round(c/100).toLocaleString('en-MY');
  w.note.textContent=v.range&&v.commission!=null?t(`佣金 ${rm(v.commission)}`,`Commission ${rm(v.commission)}`,`Komisen ${rm(v.commission)}`):v.range?t(`公司实收约 ${round(w.price-v.range[1])} – ${round(w.price-v.range[0])} · 佣金约 ${v.range.map(round).join(' – ')}`,`Company receives about ${round(w.price-v.range[1])} – ${round(w.price-v.range[0])} · Commission about ${v.range.map(round).join(' – ')}`,`Syarikat terima kira-kira ${round(w.price-v.range[1])} – ${round(w.price-v.range[0])} · Komisen kira-kira ${v.range.map(round).join(' – ')}`)
   :t(`公司实收 ${rm(w.price-v.commission)} · 佣金 ${rm(v.commission)}`,`Company receives ${rm(w.price-v.commission)} · Commission ${rm(v.commission)}`,`Syarikat terima ${rm(w.price-v.commission)} · Komisen ${rm(v.commission)}`);w.note.textContent+=wait;
 };
 const ask=wait.filter(w=>{const k=JSON.stringify(w.q);if(known.has(k)){say(w,known.get(k));return false}return true});
 for(let n=0;n<ask.length;n+=40){const part=ask.slice(n,n+40);let got=[];try{got=(await parent.readSalesPrice(window,{list:part.map(w=>w.q)},'many')).list}catch{}if(!open||!box.isConnected)return;part.forEach((w,k)=>{const v=got[k];if(v)known.set(JSON.stringify(w.q),v);say(w,v)})}
}
addEventListener('pagehide',()=>{open=false;known.clear()});
try{parent.document.addEventListener('spower-approved-name',()=>{open=false;known.clear();document.querySelectorAll('.record-money').forEach(x=>x.remove());const b=document.querySelector('.record-money-bar button');if(b){b.textContent=t('显示价钱和佣金','Show prices and commission','Papar harga dan komisen');b.setAttribute('aria-pressed','false')}})}catch{}
