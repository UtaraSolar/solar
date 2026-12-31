// V24.9 company prices. The amounts come from the price service; none are kept in this file.
// One request returns every plan with its own inverter, so nothing here may assume one inverter per quotation.
import * as tools from './quote-tools.mjs?v=7';
export * from './quote-tools.mjs?v=7';
import {ask as desk} from '/desk.mjs?v=1';
export const VERSION='v249',LABEL='V24.9';
const page=()=>{const l=document.documentElement.lang;return l==='ms'?'ms':l.startsWith('en')?'en':'zh'};
const pick=(l,zh,en,ms)=>l==='ms'?ms:l==='en'?en:zh,t=(zh,en,ms)=>pick(page(),zh,en,ms);
const rm=n=>'RM '+(n/100).toLocaleString('en-MY',{minimumFractionDigits:2,maximumFractionDigits:2});
const el=(name,word)=>{const x=document.createElement(name);if(word)x.textContent=word;return x};
const button=(word,fn)=>{const x=el('button',word);x.type='button';x.onclick=e=>{e.stopPropagation();fn()};return x};

// Regions with a transport fee, and the batteries of this price list.
const FAR=['kuantan','terengganu','kelantan','langkawi'];
export const isFar=area=>FAR.includes(area);
const BATTERIES={
 dyness:{brand:'Dyness',model:'PowerBrick Plus',batteryNominal:16.076,batteryUsable:14.4},
 genix:{brand:'GenixGreen',model:'ES-BOX12 MAX+',batteryNominal:16.08,batteryUsable:14.472}};

// Settings saved on a device before V24.9 keep the old default AFA and miss the new regions.
export function migrate(settings,base){
 if(!settings)return settings;
 const next={...settings,sun:{...base.sun,...settings.sun}};
 if(!settings.afaRev){if(settings.afa===.0359)next.afa=base.afa;next.afaRev=249}
 return next;
}
const SYSTEM=['bill','area','phase','brand','mode','count','device','markup','salesPromotion','device2','cccPick','panelW'];
const EVERYTHING=[...SYSTEM,'dayShare','afa','rebateEnabled','paybackNet','battery249','extras'];
const none=v=>v===''||v==null?null:v,same=(keys,a,b)=>keys.every(k=>Object.is(none(a[k]),none(b[k])));
export const sameSystem=(a,b)=>same(SYSTEM,a,b),sameInput=(a,b)=>same(EVERYTHING,a,b);

// Wei, 31 Dec 2026: an inverter picked automatically is never larger (kW) than the panels (kWp); a chosen one is free. With nothing small
// enough, the smallest: 5 kW single phase, 8 kW DEYE. The price table breaks this only at 10 to 12 panels, single phase, no battery (8 kW).
const five=q=>q.device==='auto'&&q.phase===1&&q.count>9&&q.count*655<8000;
// Panel counts where either inverter is reasonable, so the seller says whether to apply for CCC (Wei, 31 Dec 2026):
// single phase 12 to 15 panels, 5 or 8 kW, every plan; three phase DEYE 31 to 36 panels, 15 or 20 kW, only the plan without a battery.
// Another panel (q.w) counts as the number of 655W panels of the same size, rounded up.
const like=q=>q.w?Math.ceil(q.count*q.w/655-1e-9):q.count;
export const choice=q=>q.device!=='auto'||q.device2?null:q.phase===1&&like(q)>11&&like(q)<16?{no:'mg5',yes:'mg8',kw:[5,8]}:q.phase===3&&q.brand==='DEYE'&&like(q)>30&&like(q)<37?{no:'deye15',yes:'deye20',kw:[15,20],first:true}:null;
const chosen=q=>choice(q)?.[q.pick];
const SIZES={1:['mg5','mg8','mg10'],DEYE:['deye8','deye12','deye15','deye20'],Sungrow:['mg10tl','mg15tl']};
// The same table as for 655W, then never larger than the panels.
const autoW=(q,i)=>{const list=SIZES[q.phase]||SIZES[q.brand];let k=list.indexOf(autoKey(q.phase,q.brand,like(q),i>0));while(k>0&&Number(list[k].match(/\d+/)[0])>q.count*q.w/1000+1e-9)k--;return list[k]};
const deviceFor=(q,i)=>{if(q.device==='micro')return i===0?'micro':q.w?autoW(q,i):'auto';const c=choice(q),d=chosen(q);return d&&(!c.first||i===0)?d:q.w&&q.device==='auto'?autoW(q,i):i===0&&five(q)?'mg5':q.device};
const seen=new Map();
async function load({pick,...query}){
 const q={...query,pick},d=chosen(q);
 // Micro inverters only stand in the plan without a battery; the other plans keep the automatic inverter.
 if(q.device==='micro'){const [one,rest]=await Promise.all([fetchPlans(query),load({...query,device:'auto'})]);if(one.rev!==rest.rev)throw Error('Price mismatch');return{...rest,plans:[one.plans[0],...rest.plans.slice(1)]}}
 if(q.w){const use=[0,1,2,3,4].map(i=>deviceFor(q,i)),keys=[...new Set(use)],all=await Promise.all(keys.map(device=>fetchPlans({...query,device})));if(all.some(x=>x.rev!==all[0].rev))throw Error('Price mismatch');return{...all[0],plans:use.map((d,i)=>all[keys.indexOf(d)].plans[i])}}
 if(d&&!choice(q).first)return fetchPlans({...query,device:d});
 const own=deviceFor(q,0);if(own===query.device)return fetchPlans(query);
 const [auto,one]=await Promise.all([fetchPlans(query),fetchPlans({...query,device:own})]);if(auto.rev!==one.rev)throw Error('Price mismatch');
 return {...auto,plans:[one.plans[0],...auto.plans.slice(1)]};
}
async function fetchPlans(query){
 const id=JSON.stringify(query),old=seen.get(id);
 if(old&&Date.now()-old.at<60000)return old.data;
 let last;
 for(let i=0;i<3;i++){
  try{
   const r=await desk(query.w||query.device==='micro'?'ci':'price',query.w||query.device==='micro'?'home-plans':'plans',()=>({method:'POST',headers:{'Content-Type':'application/json'},body:id,cache:'no-store',signal:AbortSignal.timeout(9000)}));
   if(r.ok){const data=await r.json();seen.set(id,{at:Date.now(),data});return data}
   last=r.status;if(r.status===400)break;
  }catch{last=0}
  await new Promise(done=>setTimeout(done,350*(i+1)));
 }
 throw Error(last===400?t('这个配置没有新价，请检查片数和逆变器。','No price for this system. Check the panels and inverter.','Tiada harga untuk sistem ini. Semak panel dan inverter.')
  :t('暂时拿不到最新价格，请检查网络后再按一次计算。','Prices could not be loaded. Check the connection and calculate again.','Harga tidak dapat dimuatkan. Semak sambungan dan kira semula.'));
}
// Payback after the SuRIA rebate, as the company calculator does it, also when the rebate is not shown in the price.
const backBase=(input,original,settings)=>input.paybackNet===false?original:Math.max(0,original-(settings.rebateFull??settings.rebate));
export const netOf=q=>q.table?.net??(q.input.rebateEnabled!==false&&q.input.paybackNet!==false);
export const backNote=(q,lang)=>{if(!q.table?.net)return '';const n='RM'+Number(q.settings.rebateFull??q.settings.rebate).toLocaleString('en-MY');return lang==='zh'?`回本年数已先扣 SuRIA 回扣 ${n}，回扣须符合资格并获批。`:lang==='ms'?`Balik modal dikira selepas rebat SuRIA ${n}, tertakluk pada kelayakan dan kelulusan.`:`Payback is after the SuRIA rebate of ${n}, subject to eligibility and approval.`};
// Panel advice, the same rule as Quillar: compare n with n+1 panels and take the largest price step among 0, 1 and 2 batteries.
// Cheaper: use n+1. Less than a quarter of one panel, and earned back by the extra saving within 60 months: use n+1 too.
// Automatic counts only; a count typed by the user is never changed, the screen only shows a hint.
export async function calculate(input,settings,calc,devices){
 const sale=input.sale249||null,panel=tools.otherPanel(input.panelW);if(panel)settings={...settings,panelKwp:panel/1000,panelBrand:tools.PANELS[panel].name,panelModel:tools.PANELS[panel].model+' · '+panel+' Wp'};
 let quote=await advise({...input,sale249:null},settings,calc,devices);
 if(!sale)return quote;
 // The accepted offer belongs to one plan of the final panel count.
 const {better,moved}=quote.table,done=quote,use=await price({...input,mode:'manual',count:quote.count},settings,calc,devices);
 use.plans.forEach((p,i)=>{const q=done.plans[i];if(!p.available&&q.available){const {original,final}=p;Object.assign(p,q,{original,final});p.payback=p.annual>0?backBase(input,original,settings)/p.annual:null}});
 use.input={...use.input,mode:input.mode,count:input.count};use.suggested=done.suggested;Object.assign(use.table,{better,moved});return use;
}
async function advise(input,settings,calc,devices){
 const quote=await price(input,settings,calc,devices);
 if(input.device==='micro')return quote;
 if(quote.count>=60)return quote;
 const one=await step(quote,settings);if(!one)return quote;
 const next=await price({...input,mode:'manual',count:quote.count+1},settings,calc,devices),a=quote.plans[0];
 // One panel more may make slightly more than the home can use; the surplus is then left out of the saving.
 for(const p of next.plans)if(!p.available&&p.deficit>=0){
  const u=next.usage,cfg=next.settings,rate=u.bridge!=null?cfg.atapLow+(cfg.atapHigh-cfg.atapLow)*u.bridge:u.tier==='low'?cfg.atapLow:cfg.atapHigh,store=Math.min(p.capacity,p.extra,p.deficit);
  p.self=(p.direct+store)*30*input.bill/Math.max(u.kwh,.01);p.exportValue=(Math.min(p.extra,p.deficit)-store)*30*rate;p.saving=Math.min(input.bill,p.self+p.exportValue);
  p.annual=p.saving*12;p.after=Math.max(0,input.bill-p.saving);p.available=true;delete p.reason;p.payback=p.annual>0?backBase(input,p.original,settings)/p.annual:null;
 }
 const b=next.plans[0];
 if(!a.available||one==='near'&&(b.saving-a.saving)*60<b.original-next.table.added[0]/100-a.original+quote.table.added[0]/100)return quote;
 if(input.mode==='manual'){quote.table.better={count:quote.count+1,kind:one};return quote}
 next.input={...next.input,mode:'auto',count:input.count};next.suggested=quote.suggested;next.table.moved={from:quote.count,kind:one};return next;
}
async function step(quote,settings){
 const q=quote.query249;delete quote.query249;
 // A chosen inverter is not traded for one more panel that would need the other one.
 if(chosen(q)&&!choice({...q,count:quote.count+1}))return null;
 const promo=quote.input.salesPromotion,n=quote.count+1,free=['year-end','year-end-consented'].includes(promo)?Math.min(10,Math.floor(n/11)):0;
 const now=await load(q),then=await load({...q,count:n,free}),most=Math.max(...[0,1,2].map(i=>then.plans[i].standard-now.plans[i].standard));
 return most<0?'cheaper':most<now.panel/4?'near':null;
}
async function price(input,settings,calc,devices){
 const kind=input.battery249==='genix'?'genix':'dyness',battery=BATTERIES[kind];
 // Usage, generation and savings follow the same formula as before; prices and inverters are replaced below.
 const quote=calc({...input,version:'v244',device:'auto',markup:0},{...settings,v244Battery:{...battery,batteryPrice:1}});
 if(quote.count>60)throw Error(t('新价目前核对到 60 片。超过 60 片请另外询价。','The new prices cover up to 60 panels. Ask for a separate quotation above that.','Harga baharu meliputi sehingga 60 panel. Minta sebut harga berasingan jika lebih.'));
 const micro=input.device==='micro',kit=micro?{...devices,micro:tools.microOf(quote.count,input.phase)}:devices;
 if(micro&&quote.count%2){
  if(input.mode==='manual')throw Error(t('微逆变器只能配双数的板，请加一片或减一片。','Micro inverters need an even number of panels. Add or remove one.','Mikroinverter perlukan bilangan panel genap. Tambah atau kurangkan satu.'));
  const even=await price({...input,mode:'manual',count:quote.count-1},settings,calc,devices);even.input={...even.input,mode:input.mode,count:input.count};even.suggested=quote.suggested;return even;
 }
 const zone=isFar(input.area),query={phase:input.phase,brand:input.phase===1?'Sungrow':input.brand,count:quote.count,free:quote.panelPromotion.free,battery:kind,device:input.device||'auto',...(input.device2&&!micro?{device2:input.device2}:{}),zone,...(tools.otherPanel(input.panelW)?{w:tools.otherPanel(input.panelW)}:{})},want={...query,pick:input.cccPick};
 const data=await load(want),notes=[];
 // How the private service names each plan: the row of the price table, or the plain configuration when the table has no such row.
 const powers=data.plans.map(p=>[kit[p.device]?.power,...(query.device2?[devices[query.device2]?.power]:[])]),[extra,ccc]=await Promise.all([tools.extraFor(input,powers.map(p=>({powers:p})),quote.count),tools.cccFor(input.phase,powers.map(p=>({powers:p})))]),more=extra.parts;
 const ask=data.plans.map((p,i)=>({...(data.u>1?{u:data.u}:{}),...(p.key&&!more[i].r&&!more[i].s?{key:p.key}:{spec:{p:query.phase,b:query.brand,n:query.count,f:query.free,k:kind,d:deviceFor(want,i),q:p.batteries,...(query.device2?{d2:query.device2}:{}),...(query.w?{w:query.w}:{}),...more[i]}})})),ids=ask.map(a=>a.key||JSON.stringify(a.spec));
 if(data.count!==quote.count||data.plans?.length!==5)throw Error('Price mismatch');
 let sale=input.sale249||null;
 if(sale){
  const i=ids.indexOf(sale.id);let ok=false,low=false;
  if(i>=0&&sale.zone===zone)try{ok=(await parent.readSalesPrice(window,{...ask[i],zone,amount:sale.amount}).then(x=>{low=x?.allowed===false;return x}))?.allowed===true}catch{}
  if(!ok){sale=null;notes.push(low?t('原本的优惠价低过公司最低可卖价，已改回标准价。','The earlier offer is below the lowest selling price; the standard price is shown.','Tawaran awal di bawah harga jualan minimum; harga standard dipaparkan.'):t('原本的优惠价没有带过来，这里显示标准价。','The earlier offer was not carried over; the standard price is shown.','Tawaran awal tidak dibawa; harga standard dipaparkan.'))}
 }
 const markup=input.markup||0,second=query.device2?devices[query.device2]:null;
 quote.plans=quote.plans.map((plan,i)=>{
  const row=data.plans[i],spec=kit[row.device];
  if(row.batteries!==i||!spec||spec.phase!==input.phase||!Number.isSafeInteger(row.standard)||row.standard<=0)throw Error('Price mismatch');
  const original=sale&&sale.id===ids[i]?(sale.amount+extra.through[i])/100:row.standard/100+markup+extra.cents[i]/100,final=Math.max(0,original-settings.rebate);
  return {...plan,original,final,device:second?{...spec,cost:undefined,key:row.device+'+'+query.device2,brand:spec.brand===second.brand?spec.brand:spec.brand+' + '+second.brand,power:spec.power+'+'+second.power,model:spec.model+' + '+second.model}:{key:row.device,...spec,cost:undefined},payback:plan.available&&plan.annual>0?backBase(input,original,settings)/plan.annual:null};
 });
 // Whatever led to it, a price under the standard needs the service's approval; nothing below the lowest selling price becomes a quotation.
 if(quote.plans.some((p,i)=>Math.round(p.original*100)<(sale&&sale.id===ids[i]?sale.amount+extra.through[i]:data.plans[i].standard+extra.cents[i])))throw Error(t('价钱低过公司最低可卖价，不能报价。','This price is below the lowest selling price and cannot be quoted.','Harga ini di bawah harga jualan minimum dan tidak boleh disebut harga.'));
 const first=(input.plans||[]).find(i=>quote.plans[i])??0;
 quote.battery=battery;quote.device=quote.plans[first].device;quote.version=VERSION;quote.algorithmVersion='price-v249';
 quote.input={...input,version:VERSION,sale249:sale};delete quote.panelPromotion.discount;
 quote.settings.v244Battery=undefined;
 Object.defineProperty(quote,'query249',{value:want,configurable:true,enumerable:false});
 quote.table={v:249,net:input.paybackNet!==false,rev:data.rev,fee:data.fee,ids,ask,flags:data.plans.map(p=>p.flag),notes,extra:extra.through,added:extra.cents,items:extra.items,...(ccc?{ccc}:{})};
 if(input.cccPick==='no'&&chosen(want)){const c=choice(want);quote.table.small={kw:c.kw[0],loss:clipped(quote,c.kw[0]),...(c.first?{plans:[0]}:{})}}
 return quote;
}
// What the smaller inverter leaves unused around noon, in RM a month, at the price surplus electricity is sold for (it would have been surplus).
// With a battery some of it is still stored, so there it is the most that can be lost.
export function clipped(q,kw){const u=q.usage||{},c=q.settings,rate=u.bridge!=null?c.atapLow+(c.atapHigh-c.atapLow)*u.bridge:u.tier==='low'?c.atapLow:c.atapHigh;return tools.output(q).reduce((a,g)=>a+Math.max(0,g-kw),0)*30*rate}
// 10 and 11 panels, single phase, no battery: what the 8 kW inverter would cost beside the 5 kW one, on request.
const sized=q=>like({count:q.count,w:tools.otherPanel(q.input.panelW)});
export const mayCompare=q=>q.version===VERSION&&!('qty' in(q.table||{}))&&q.input.phase===1&&sized(q)>9&&sized(q)<12&&!q.input.device2&&deviceOf(q,0)?.key==='mg5';
export const askOf=q=>q.version===VERSION&&q.table?.v===249&&!('qty' in q.table)?choice({phase:q.input.phase,brand:q.input.brand,count:q.count,device:q.input.device||'auto',device2:q.input.device2,w:tools.otherPanel(q.input.panelW)}):null;
// Both inverters side by side for each plan: price, CCC, total. A discount already agreed stays on both.
export async function sideBySide(q,plans){
 const c=askOf(q)||{no:'mg5',yes:'mg8',kw:[5,8]},kind=q.input.battery249==='genix'?'genix':'dyness',query={phase:q.input.phase,brand:q.input.phase===1?'Sungrow':q.input.brand,count:q.count,free:q.panelPromotion?.free||0,battery:kind,zone:isFar(q.input.area),...(tools.otherPanel(q.input.panelW)?{w:tools.otherPanel(q.input.panelW)}:{})};
 const use=c.first?[0]:plans,[a,b,xa,xb,ccc]=await Promise.all([c.no,c.yes].map(device=>fetchPlans({...query,device})).concat(c.kw.map(kw=>tools.extraFor(q.input,use.map(()=>({powers:[kw]})),q.count)),tools.cccFor(q.input.phase,[{powers:[c.kw[1]]}])));
 const fee=Number.isFinite(ccc?.sen)?ccc.sen/100:null;
 return{kw:c.kw,fee,loss:clipped(q,c.kw[0]),rows:use.map((i,n)=>{const std=[a.plans[i].standard+xa.cents[n],b.plans[i].standard+xb.cents[n]],now=deviceOf(q,i).key===c.yes?1:0,price=std.map(v=>q.plans[i].original+(v-std[now])/100);return{i,price,total:[price[0],fee===null?null:price[1]+fee]}})};
}
// The inverter today's rule picks by itself, to notice a saved quotation made with an earlier rule. Same table as the price service.
export function autoKey(phase,brand,n,b){
 if(phase===1)return b?(n<=12?'mg5':n<=19?'mg8':'mg10'):(n<=12?'mg5':n<=15?'mg8':'mg10');
 if(brand==='Sungrow')return n<=(b?24:22)?'mg10tl':'mg15tl';
 return b?(n<=19?'deye8':n<=29?'deye12':n<=36?'deye15':'deye20'):(n<=18?'deye8':n<=23?'deye12':n<=30?'deye15':'deye20');
}
export function oldRule(q){
 if(q.version!==VERSION||q.table?.v!==249||'qty' in q.table||(q.input.device||'auto')!=='auto'||q.input.device2)return null;
 const c=askOf(q),d=c&&c[q.input.cccPick],w=tools.otherPanel(q.input.panelW);
 for(const i of q.input.plans){const want=d&&(!c.first||i===0)?d:w?autoW({phase:q.input.phase,brand:q.input.brand,count:q.count,w},i):autoKey(q.input.phase,q.input.brand,q.count,i>0),have=deviceOf(q,i)?.key;if(have&&have!==want)return{i,have,want}}
 return null;
}

// Card instalment per month: Hong Leong, 60 months, from the shared rate table. The Beta address may not read that table,
// so it uses the rate checked against the company calculator on 29 December 2026.
let rate=null,asked;
export const rate60=()=>asked??=(location.host.startsWith('workshop-beta')?Promise.reject():desk('rates','api/rates',()=>({cache:'no-store',signal:AbortSignal.timeout(6000)})).then(r=>r.json())).then(d=>Number(d.banks.find(b=>/hong leong/i.test(b.name)).rates['60'])).catch(()=>location.host.startsWith('workshop-beta')?7.2:NaN).then(v=>{rate=v>0&&v<30?v:null;if(rate===null)asked=undefined;return rate});
rate60();
export const monthly=price=>rate===null?null:price/(1-rate/100)/60;
export const monthlyText=(price,lang)=>{const v=monthly(price);return v===null?'':'RM'+v.toLocaleString('en-MY',{minimumFractionDigits:2,maximumFractionDigits:2})+(lang==='zh'?' / 月（HLB 60 期）':lang==='ms'?' / bulan (HLB, 60 bulan)':' / month (HLB, 60 months)')};

// Plans without and with batteries may use different inverters. For places that show one inverter
// for the whole quotation, name both and say which plan each belongs to.
export function mixed(result,indexes,lang=page()){
 const plans=(indexes||[]).map(i=>result.plans[i]).filter(p=>p?.device),kinds=[...new Set(plans.map(p=>p.device.key))];
 if(!kinds.length)return result.device;
 if(kinds.length===1)return plans[0].device;
 const word=p=>p.batteries?pick(lang,'有电池','with battery','dengan bateri'):pick(lang,'无电池','no battery','tanpa bateri');
 const uses=kinds.map(k=>plans.find(p=>p.device.key===k)),brands=[...new Set(uses.map(p=>p.device.brand))],wrap=(m,w)=>lang==='zh'?`${m}（${w}）`:`${m} (${w})`;
 return {...uses[0].device,brand:brands.join(' / '),key:'mixed',power:uses.map(p=>p.device.power).join(' / '),model:uses.map(p=>wrap(p.device.model,word(p))).join(' / ')};
}
export const several=(result,indexes)=>mixed(result,indexes)?.key==='mixed';
export const deviceOf=(result,i)=>result.plans[i]?.device||result.device;
export const money=(v,format)=>Math.round(v*100)%100?rm(Math.round(v*100)):format(v);

// Battery choice, under the phase and language row.
export function form(app,input,choose){
 const box=app.querySelector('.book249');if(!box)return;
 const set=el('fieldset'),group=el('div');set.append(el('legend',t('电池品牌','Battery brand','Jenama bateri')),group);
 group.className='segmented';
 for(const [key,name] of [['dyness','Dyness'],['genix','GenixGreen']]){
  const on=(input.battery249||'dyness')===key,b=button(name,()=>{if(!on)choose(key)});b.dataset.battery249=key;b.classList.toggle('selected',on);b.setAttribute('aria-pressed',String(on));group.append(b);
 }
 const panels=el('fieldset'),row=el('div'),now=tools.otherPanel(input.panelW)||655;panels.className='panel249';panels.append(el('legend',t('太阳板','Solar panel','Panel solar')),row);row.className='segmented';
 for(const p of Object.values(tools.PANELS).sort((a,b)=>(a.w!==655)-(b.w!==655)||b.w-a.w)){
  const on=p.w===now,b=button(`${p.brand} ${p.w}W`,()=>{if(!on)tools.lent()?.change({panelW:p.w===655?'':String(p.w),sale249:null,...(input.cccPick?{cccPick:''}:{})})});b.dataset.panel249=p.w;b.classList.toggle('selected',on);b.setAttribute('aria-pressed',String(on));row.append(b);
 }
 box.replaceChildren(set,panels);
}
export function hideOldPrices(app){
 for(const input of app.querySelectorAll('[data-setting]'))if(/^(panelPrices|devices|v243Battery|v244Battery)\.|^battery/.test(input.dataset.setting)){
  (input.closest('label')||input).hidden=true;
  const card=input.closest('.settings-card,section');
  if(card&&![...card.querySelectorAll('[data-setting]')].some(x=>!(x.closest('label')||x).hidden))card.hidden=true;
 }
}

export function present(node,result,apply){
 const table=result.table;if(!table)return;
 // Quotations saved by the 28 December Beta hold one plan only.
 if('qty' in table){node.querySelectorAll('.plan-card').forEach(x=>{if(Number(x.dataset.plan)!==table.qty)x.remove()});node.querySelectorAll('.pdf-plan-picker,.recommendation-controls').forEach(x=>x.remove());return}
 node.querySelectorAll('.plan-card').forEach(card=>{
  const i=Number(card.dataset.plan),d=deviceOf(result,i),line=el('p',`${d.brand} ${d.power}kW · ${d.model}`);
  line.className='plan-inverter';line.style.cssText='margin:4px 0 0;font-size:13px;line-height:1.45;opacity:.86';
  card.querySelector('.plan-battery')?.after(line);
 });
 const words=[...table.notes];
 if(table.fee)words.push(t('价格已含地区费 ','Regional fee included: ','Termasuk caj kawasan: ')+'RM '+(table.fee/100).toLocaleString('en-MY'));
 if([0,1,2].some(i=>{const most=tools.limitOf(tools.powersOf(deviceOf(result,i)),result.input.panelW);return result.plans[i]&&most>0&&result.count>most}))words.push(t('片数超过逆变器的上限。可以照样报价，但要先请工程部确认','More panels than the inverter limit. You can still quote, but check with engineering first','Bilangan panel melebihi had inverter. Masih boleh disebut harga, tetapi semak dengan jurutera dahulu'));
 if(words.length){const p=el('p',words.join(' · '));p.className='price-note';p.style.cssText='margin:10px 0;line-height:1.6;color:#e4c68e';node.querySelector('.result-heading').after(p)}
 sales(node,result,apply);
}

const lowest=v=>t(`低过公司最低可卖价，不能用。最低可以卖 ${rm(v)}`,`Below the lowest selling price. You can sell from ${rm(v)}`,`Di bawah harga jualan minimum. Boleh dijual dari ${rm(v)}`);
// The sales line. On by default for a signed-in name that may see commission; the eye switches it off and on, and the choice stays on
// this device. The line itself reads like a specification. Details open with a press and close by themselves.
// Nothing of it enters a PDF, a share link or a saved quotation, and nothing shows when signed out.
const IDLE=120000,CHOICE='spower:sales-line',may=()=>{try{return window!==top&&!!parent.spowerApprovedName&&!parent.spowerNameWaiting}catch{return false}};
let off=false;try{off=localStorage.getItem(CHOICE)==='off'}catch{}
const mode={get on(){return !off&&may()},peek:false,edit:null,show:null,seen:0,keep:false,node:null,paint:()=>{},forget:()=>{}};
const EYE='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="2.8"/></svg>';
// The first time a signed-in colleague sees the line: two short pointers (sales-guide.mjs), then never again on this device.
let asking=false;const pointer=()=>{if(asking||!mode.on)return;try{if(localStorage.getItem('spower:sales-tip')==='1')return}catch{return}asking=true;import('./sales-guide.mjs?v=2').then(m=>m.startTip(()=>mode.on?[...document.querySelectorAll('.sale-strip button.sale-code')].find(x=>x.getClientRects().length):null,()=>document.querySelector('.q5-size .sales-eye'))).catch(()=>{}).finally(()=>{asking=false})};
const shut=()=>{if(mode.peek||mode.show!==null||mode.edit!==null){mode.peek=false;mode.edit=mode.show=null;mode.paint()}};
export const salesOpen=()=>mode.on||mode.peek;
function tell(...lines){const dlg=el('dialog');dlg.className='price-private';dlg.append(...lines.map(x=>el('p',x)),button(t('知道了','OK','OK'),()=>dlg.close()));dlg.onclose=()=>dlg.remove();document.body.append(dlg);dlg.showModal()}
function mayOpen(quiet){
 if(!parent.spowerApprovedName){if(!quiet)tell(t('为了安全，请先登录 Google 才能查看。','For security, sign in with Google first to view this.','Demi keselamatan, sila log masuk dengan Google dahulu.'),t('登录后填上您的名字就可以。','Then enter your name.','Kemudian masukkan nama anda.'));return false}
 if(parent.spowerNameWaiting){if(!quiet)tell(t('等待确认。','Awaiting confirmation.','Menunggu pengesahan.'),t('报价可以照常用。管理员确认您的名字后，这里就会显示佣金。','You can quote as usual. Commission appears here once the admin confirms your name.','Sebut harga boleh digunakan. Komisen dipaparkan selepas admin mengesahkan nama anda.'));return false}
 return true}
let guarded=false;
function guard(){
 if(guarded)return;guarded=true;
 for(const n of ['pointerdown','keydown','input','wheel','touchmove'])document.addEventListener(n,()=>{mode.seen=Date.now()},{capture:true,passive:true});
 for(const n of ['pointerup','pointercancel'])addEventListener(n,()=>{if(mode.peek){mode.peek=false;mode.paint()}},true);
 for(const n of ['spower-approved-name','spower-workshop-ag-scope'])parent.document.addEventListener(n,()=>{mode.peek=false;mode.edit=mode.show=null;mode.forget();mode.paint()});
 parent.addEventListener('hashchange',shut); addEventListener('pagehide',shut);document.addEventListener('visibilitychange',()=>{if(document.hidden)shut()});
 setInterval(()=>{if((mode.peek||mode.show!==null)&&(document.hidden||!mode.node?.isConnected&&Date.now()-mode.seen>8000||!window.frameElement?.getClientRects().length||Date.now()-mode.seen>IDLE))shut()},250);
}
function sales(node,result,apply){
 if(window===top)return;
 const {ids,ask,rev,fee}=result.table,more=result.table.extra||[],plus=i=>more[i]||0;if(!ask)return;
 guard();mode.node=node;if(!mode.keep)mode.show=null;mode.edit=null;mode.keep=false;const known=new Map(),zone=!!fee,amountOf=i=>Math.round(result.plans[i].original*100)-plus(i),live=()=>mode.node===node&&node.isConnected&&salesOpen();
 const read=(i,amount)=>parent.readSalesPrice(window,{...ask[i],zone,amount});
 const toggle=()=>{if(!mayOpen())return;off=!off;try{off?localStorage.setItem(CHOICE,'off'):localStorage.removeItem(CHOICE)}catch{}mode.edit=mode.show=null;mode.seen=Date.now();mode.paint()};
 // A colleague's lines come in one request for all cards; the full answer of one plan is asked for when its details are opened.
 let round=null;const lines=()=>round??=(async()=>{const use=result.plans.map((p,i)=>i).filter(i=>ask[i]&&cards().some(c=>Number(c.dataset.plan)===i)),d=await parent.readSalesPrice(window,{list:use.map(i=>({...ask[i],zone,amount:amountOf(i)}))},'many');if(d.rev!==rev)throw Error();return new Map(use.map((i,n)=>[i,d.list[n]]))})();
 const full=i=>{const load=known.get(i)||read(i,amountOf(i)).then(d=>{if(d.rev!==rev)throw Error();return d});known.set(i,load);load.catch(()=>known.delete(i));return load};
 mode.forget=()=>{known.clear();round=null;for(const x of node.querySelectorAll('.sale-strip'))x.remove()};
 const eye=button('',toggle);eye.className='sales-eye';eye.innerHTML=EYE;
 const strip=(card,i)=>{
  let box=card.querySelector('.sale-strip');if(!salesOpen()){box?.remove();return}
  if(box||!ask[i])return;
  box=el('div');box.className='sale-strip';box.onclick=e=>e.stopPropagation();const wait=el('span','…');wait.className='sale-code';box.append(wait);card.querySelector('.carry-row')?card.querySelector('.carry-row').before(box):card.append(box);
  const go=(again=0)=>{(parent.spowerOwner?full(i).then(d=>fill(box,i,d)):lines().then(m=>{const x=m.get(i);if(!x)throw Error();return x.ok&&!x.range?full(i).then(d=>fill(box,i,d)):short(box,i,x)})).catch(()=>{round=null;if(!box.isConnected)return;if(!again)return setTimeout(()=>box.isConnected&&go(1),2500);const b=button('C —',()=>{box.replaceChildren(wait);go(1)});b.className='sale-code';b.title=t('暂时看不到，点一下再试','Not available. Press to try again','Tidak tersedia. Tekan untuk cuba lagi');box.replaceChildren(b)})};go();
 };
 const range=(v,c)=>c!=null?'C '+(c/100).toLocaleString('en-MY',{minimumFractionDigits:2}):'C '+v.map(x=>Math.round(x/100).toLocaleString('en-MY')).join('–');
 const short=(box,i,x)=>{if(!live()||!box.isConnected)return;const b=button(x.ok&&x.range?range(x.range,x.commission):'C —',async()=>{b.disabled=true;try{const d=await full(i);if(!live()||!box.isConnected)return;mode.show=i;fill(box,i,d);mode.paint()}catch{b.disabled=false;b.title=t('暂时看不到，点一下再试','Not available. Press to try again','Tidak tersedia. Tekan untuk cuba lagi')}});b.className='sale-code';b.title=t('点一下看明细','Press for details','Tekan untuk butiran');b.setAttribute('aria-expanded','false');box.replaceChildren(b);pointer()};
 const fill=(box,i,data)=>{
  if(!live()||!box.isConnected)return;
  const owner=data.role==='owner',add=plus(i),now=amountOf(i),big=el('strong'),small=el('p'),top=el('div'),head=el('span',owner||data.commission!=null?t('佣金','Commission','Komisen'):t('佣金约','Commission about','Komisen kira-kira'));top.className='sale-top';
  // Commission is what is left above the company's receipts; checked once against the service before it is used while dragging.
  const linear=owner&&data.allowed&&Math.abs(data.commission-(now-data.receipts))<=1,facts=v=>{small.replaceChildren(...(owner?[[t('还可优惠 ','Room left ','Baki diskaun '),v-data.floor],[t('公司实收 ','Company receives ','Terimaan syarikat '),data.receipts+add],[t('最低可卖 ','Lowest ','Minimum '),data.floor+add]].map(([w,n])=>{const s=el('span',w);s.append(el('b',rm(Math.max(0,n))));return s}):[]))};
  // The share of the equipment price, as the company's history shows it: fixed fees and extras are not in it. Owner only.
  const share=(c,v)=>{const base=v-(data.fee||0);return base>0?`（${(c/base*100).toFixed(2)}%）`:''},paren=x=>document.documentElement.lang.startsWith('zh')?x:x.replace('（',' (').replace('）',')');
  const show=(r,v=now)=>{big.textContent=!r.allowed?t('低过最低可卖价','Below the lowest price','Di bawah harga minimum'):r.role==='owner'?rm(r.commission)+paren(share(r.commission,v)):r.commission!=null?rm(r.commission):r.range.map(v=>'RM '+Math.round(v/100).toLocaleString('en-MY')).join(' – ');big.classList.toggle('low',!r.allowed)};
  show(data);facts(now);
  const change=button(t('改价','Change price','Tukar harga'),()=>{mode.edit=mode.edit===i?null:i;for(const c of node.querySelectorAll('.sale-strip'))c.redraw?.()});change.className='sale-change';
  const words=el('div');words.append(head,big);top.append(words,change);
  const notes=[];if(data.pending)notes.push(t('佣金和最低可卖价待确认：卖价改了，公司价还没更新。','Commission and lowest price to be confirmed: the price changed, the company price has not been updated.','Komisen dan harga minimum belum disahkan: harga berubah, harga syarikat belum dikemas kini.'));
  if(add)notes.push(t(`已包括附加收费 ${rm(add)}，全归公司，没有佣金。`,`Includes ${rm(add)} of extra charges. They go to the company and carry no commission.`,`Termasuk caj tambahan ${rm(add)}. Semuanya milik syarikat, tiada komisen.`));
  const panel=el('div');panel.className='sale-edit';
  box.redraw=()=>{const on=mode.edit===i&&mode.on;change.hidden=!mode.on;change.setAttribute('aria-expanded',String(on));change.textContent=on?t('收起','Close','Tutup'):t('改价','Change price','Tukar harga');if(!on){panel.replaceChildren();panel.hidden=true;show(data);facts(now)}else if(panel.hidden||!panel.children.length){panel.hidden=false;edit()}};
  // Closed: one grey line that reads like a specification, no word a customer would notice. A press opens the details.
  const plain=v=>(v/100).toLocaleString('en-MY',{minimumFractionDigits:2}),code=button(!data.allowed?'C —':owner?`C ${plain(data.commission)} · D ${plain(Math.max(0,now-data.floor))}`:range(data.range,data.commission),()=>{mode.show=mode.show===i?null:i;if(mode.show===null)mode.edit=null;for(const c of node.querySelectorAll('.sale-strip'))c.redraw?.()}),more=el('div');
  code.className='sale-code';code.title=t('点一下看明细','Press for details','Tekan untuk butiran');more.className='sale-more';const inner=box.redraw;
  box.redraw=()=>{const on=mode.on&&mode.show===i;code.setAttribute('aria-expanded',String(on));more.hidden=!on;box.classList.toggle('open',on);inner()};
  more.append(top,small,...notes.map(x=>el('p',x)),panel);box.replaceChildren(code,more);small.hidden=!small.children.length;box.redraw();pointer();
  function edit(){
   const field=el('input'),label=el('label',t('卖价 RM','Selling price RM','Harga jualan RM')),info=el('p'),marks=el('div'),std=data.standard,cap=owner?Math.max(std,now):0;let turn=0,slide=null;
   Object.assign(field,{type:'number',step:'0.01',min:'0',max:'1000000',inputMode:'decimal',value:((now+add)/100).toFixed(2)});label.append(field);info.className='sale-info';info.setAttribute('role','status');marks.className='sale-marks';
   const cents=()=>field.validity.valid&&field.value!==''?Math.round(field.valueAsNumber*100)-add:NaN;
   const save=button(t('应用报价','Apply price','Guna harga'),async()=>{const v=cents(),at=turn;if(!Number.isSafeInteger(v)||owner&&v<data.floor)return;save.disabled=true;
    try{const r=await read(i,v);if(!live()||at!==turn||cents()!==v)return;if(r.rev!==rev||!r.allowed)throw Error();mode.edit=null;mode.keep=true;apply(v===std?null:{id:ids[i],zone,rev,amount:v})}catch{if(live()&&at===turn){info.textContent=t('没有改到，请再试一次。','Not changed. Try again.','Tidak ditukar. Cuba lagi.');save.disabled=false}}});save.className='sale-save';
   const low=v=>{info.textContent=lowest(v);info.classList.add('low');save.disabled=true};
   const draw=async from=>{const at=++turn,v=cents();info.classList.remove('low');info.textContent='';save.disabled=true;
    if(slide&&from!==slide&&Number.isSafeInteger(v))slide.value=String(cap-Math.min(cap,Math.max(data.floor,v)));
    if(!Number.isSafeInteger(v)||v<=0||v>1e8)return;if(owner&&v<data.floor){show({allowed:false});facts(data.floor);return low(data.floor+add)}
    if(owner){facts(v);const cut=std-v;if(cut>0)info.textContent=t(`比标准价少 ${rm(cut)}（${(cut/std*100).toFixed(1)}%）`,`${rm(cut)} below standard (${(cut/std*100).toFixed(1)}%)`,`${rm(cut)} di bawah standard (${(cut/std*100).toFixed(1)}%)`);if(linear){show({allowed:true,role:'owner',commission:v-data.receipts},v);save.disabled=v===now;return}}
    big.textContent='…';await new Promise(done=>setTimeout(done,350));const same=()=>live()&&at===turn&&cents()===v&&box.isConnected;if(!same())return;
    try{const r=await read(i,v);if(!same())return;if(r.rev!==rev||r.role!==data.role)throw Error();show(r,v);if(!r.allowed)return low((r.min??r.floor)+add);save.disabled=v===now}catch{if(same())info.textContent=t('试得太快了，请等一分钟再试。','Too many tries. Wait a minute.','Terlalu kerap. Tunggu seminit.')}};
   const put=v=>{field.value=((v+add)/100).toFixed(2);draw()};
   if(owner){
    slide=el('input');Object.assign(slide,{type:'range',min:'0',max:String(cap-data.floor),step:'1',value:String(cap-now)});slide.setAttribute('aria-label',t('优惠多少','Discount','Diskaun'));
    // Whole ringgit while dragging; the two ends stay exact.
    slide.oninput=()=>{const n=Number(slide.value),max=cap-data.floor;let v=n>=max?data.floor:n<=0?cap:Math.max(data.floor,Math.ceil((cap+add-n)/100)*100-add);field.value=((v+add)/100).toFixed(2);draw(slide)};
    marks.append(button(t('标准价 ','Standard ','Standard ')+rm(std+add),()=>put(std)),button(t('最低 ','Lowest ','Minimum ')+rm(data.floor+add),()=>put(data.floor)));panel.append(slide,marks);
   }else{marks.append(button(t('标准价 ','Standard ','Standard ')+rm(std+add),()=>put(std)));panel.append(marks)}
   const row=el('div');row.className='sale-row';row.append(label,save);panel.append(row,info);field.oninput=()=>draw();save.disabled=true;
  }
 };
 const cards=()=>[...node.querySelectorAll('.plan-card')];
 mode.paint=()=>{if(mode.node!==node)return;const on=mode.on;eye.setAttribute('aria-pressed',String(on));eye.title=on?t('隐藏小灰字','Hide the grey line','Sembunyikan baris kelabu'):t('显示小灰字','Show the grey line','Tunjuk baris kelabu');eye.setAttribute('aria-label',eye.title);
  node.classList.toggle('sales-on',salesOpen());for(const c of cards())strip(c,Number(c.dataset.plan));for(const x of node.querySelectorAll('.sale-strip'))x.redraw?.()};
 // Hold a price to look; let go and it is gone.
 let hold;node.addEventListener('pointerdown',e=>{const x=e.target.closest?.('.q5-price,.final-price');if(!x||mode.on||e.button)return;clearTimeout(hold);hold=setTimeout(()=>{if(node.isConnected&&!mode.on&&mayOpen(true)){mode.peek=true;mode.seen=Date.now();mode.paint()}},420)});
 for(const n of ['pointerup','pointercancel','pointerleave'])node.addEventListener(n,()=>clearTimeout(hold));node.addEventListener('contextmenu',e=>{if(e.target.closest?.('.q5-price'))e.preventDefault()});
 node.querySelector('.result-heading').after(eye);mode.paint();
}

// Battery wording of the simple PDF.
export function pdf(root,result,en){
 const panel=tools.otherPanel(result.input.panelW)&&tools.panelOf(result);
 if(panel){
  const [item]=root.querySelectorAll('.quote-products article'),[cover]=root.querySelectorAll('.quote-warranty article');
  if(item){item.querySelector('img').src=panel.image;item.querySelector('h3').textContent=panel.name}
  if(cover){cover.querySelector('h3').textContent=panel.brand+' Solar Panel';const p=cover.querySelectorAll('p');p[0].textContent=en?`${panel.years}-year product · 30-year performance`:`${panel.years}年产品保固 · 30年性能保固`;p[1].textContent=en?`About ${panel.keep} power left after 30 years`:`30年后约剩 ${panel.keep} 功率`}
 }
 if(result.device?.key==='micro'){const i=root.querySelectorAll('.quote-products article')[1]?.querySelector('img');if(i)i.src='/quotation/catalog/products/ds3d-machine-v2.png'}
 if(result.battery?.brand!=='GenixGreen')return;
 const product=root.querySelectorAll('.quote-products article')[2],warranty=root.querySelectorAll('.quote-warranty article')[2];
 if(product){
  product.querySelector('img').src='/quotation/catalog/products/genix-box.png';product.querySelector('h3').textContent='GenixGreen';
  const lines=product.querySelectorAll('p');lines[0].textContent='16.08kWh';if(lines[1])lines[1].textContent='ES-BOX12 MAX+';
  const tail=product.querySelector('span');if(tail)tail.textContent=en?'14.47kWh usable':'14.47kWh 可用';
 }
 if(warranty){warranty.querySelector('h3').textContent='GenixGreen Battery';warranty.querySelectorAll('p').forEach((p,i)=>{if(i)p.remove();else p.textContent=en?'10 years':'10 年'})}
}

// The professional proposal lets the price be typed. It is checked by the service before it is saved, exported or shared.
let passed='';
document.addEventListener('click',async e=>{
 const b=e.target.closest?.('#proposal-export,#proposal-save,#proposal-share,[data-proposal-share]');if(!b)return;
 const box=b.closest('.proposal-overlay,[role=dialog],dialog')||document,read=k=>box.querySelector(`[data-proposal="${k}"]`)?.value??'';
 if(!/^company/.test(read('edition'))&&read('projectType')!=='commercial')return;
 const amount=Math.round(Number(read('commercialPrice'))*100),query={n:Math.round(Number(read('companyPanels'))||0),b:Math.round(Number(read('commercialBatteries'))||0),w:Number(read('companyWatts'))||0,amount},id=JSON.stringify(query);
 if(!(amount>0)||passed===id)return;
 e.preventDefault();e.stopImmediatePropagation();
 let note=box.querySelector('.price-low');if(!note){note=el('p');note.className='price-low';note.setAttribute('role','alert');note.style.cssText='margin:8px 0;color:#c62828;font-weight:600;line-height:1.5';(box.querySelector('#proposal-save')||b).before(note)}
 note.textContent=t('正在核对最低价…','Checking the lowest price…','Menyemak harga minimum…');b.disabled=true;let r;
 try{try{if(!parent.spowerApprovedName)throw 0;r=await parent.readSalesPrice(window,query,'bound')}catch{const x=await desk(query.w>700?'ci':'price',query.w>700?'home-bound':'bound',()=>({method:'POST',headers:{'Content-Type':'application/json'},body:id,cache:'no-store',signal:AbortSignal.timeout(9000)}));if(!x.ok)throw Error();r=await x.json()}
  if(r.ok){passed=id;note.remove()}else note.textContent=r.role==='guest'?t(`低过标准价。先登录才可以给优惠；没登录最低是 ${rm(r.min)}`,`Below the standard price. Sign in to give a discount; without it the lowest is ${rm(r.min)}`,`Di bawah harga standard. Log masuk untuk memberi diskaun; tanpa log masuk minimum ${rm(r.min)}`):lowest(r.min);
 }catch{note.textContent=t('暂时不能核对最低价，请检查网络再试。','The lowest price could not be checked. Try again.','Harga minimum tidak dapat disemak. Cuba lagi.')}
 b.disabled=false;if(r?.ok)b.click();else note.scrollIntoView({block:'nearest'});
},true);
