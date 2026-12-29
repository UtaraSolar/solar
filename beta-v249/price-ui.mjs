// V24.9 company prices. The amounts come from the price service; none are kept in this file.
// One request returns every plan with its own inverter, so nothing here may assume one inverter per quotation.
import * as tools from './quote-tools.mjs?v=3';
export * from './quote-tools.mjs?v=3';
const API='https://spower-price-desk.weiqianchan33.workers.dev/';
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
const SYSTEM=['bill','area','phase','brand','mode','count','device','markup','salesPromotion','device2'];
const EVERYTHING=[...SYSTEM,'dayShare','afa','rebateEnabled','paybackNet','battery249','extras'];
const none=v=>v===''||v==null?null:v,same=(keys,a,b)=>keys.every(k=>Object.is(none(a[k]),none(b[k])));
export const sameSystem=(a,b)=>same(SYSTEM,a,b),sameInput=(a,b)=>same(EVERYTHING,a,b);

const seen=new Map();
async function load(query){
 const id=JSON.stringify(query),old=seen.get(id);
 if(old&&Date.now()-old.at<60000)return old.data;
 let last;
 for(let i=0;i<3;i++){
  try{
   const r=await fetch(API+'plans',{method:'POST',headers:{'Content-Type':'application/json'},body:id,cache:'no-store',signal:AbortSignal.timeout(9000)});
   if(r.ok){const data=await r.json();seen.set(id,{at:Date.now(),data});return data}
   last=r.status;if(r.status===400)break;
  }catch{last=0}
  await new Promise(done=>setTimeout(done,350*(i+1)));
 }
 throw Error(last===400?t('这个配置没有新价，请检查片数和逆变器。','No price for this system. Check the panels and inverter.','Tiada harga untuk sistem ini. Semak panel dan inverter.')
  :t('暂时拿不到最新价格，请检查网络后再按一次计算。','Prices could not be loaded. Check the connection and calculate again.','Harga tidak dapat dimuatkan. Semak sambungan dan kira semula.'));
}
// Panel advice, the same rule as Quillar: compare n with n+1 panels and take the largest price step among 0, 1 and 2 batteries.
// Cheaper: use n+1. Less than a quarter of one panel, and earned back by the extra saving within 60 months: use n+1 too.
// Automatic counts only; a count typed by the user is never changed, the screen only shows a hint.
export async function calculate(input,settings,calc,devices){
 const sale=input.sale249||null;
 let quote=await advise({...input,sale249:null},settings,calc,devices);
 if(!sale)return quote;
 // The accepted offer belongs to one plan of the final panel count.
 const {better,moved}=quote.table,done=quote,use=await price({...input,mode:'manual',count:quote.count},settings,calc,devices);
 use.plans.forEach((p,i)=>{const q=done.plans[i];if(!p.available&&q.available){const {original,final}=p;Object.assign(p,q,{original,final});p.payback=p.annual>0?(input.paybackNet===false?original:final)/p.annual:null}});
 use.input={...use.input,mode:input.mode,count:input.count};use.suggested=done.suggested;Object.assign(use.table,{better,moved});return use;
}
async function advise(input,settings,calc,devices){
 const quote=await price(input,settings,calc,devices);
 if(quote.count>=60)return quote;
 const one=await step(quote,settings);if(!one)return quote;
 const next=await price({...input,mode:'manual',count:quote.count+1},settings,calc,devices),a=quote.plans[0];
 // One panel more may make slightly more than the home can use; the surplus is then left out of the saving.
 for(const p of next.plans)if(!p.available&&p.deficit>=0){
  const u=next.usage,cfg=next.settings,rate=u.bridge!=null?cfg.atapLow+(cfg.atapHigh-cfg.atapLow)*u.bridge:u.tier==='low'?cfg.atapLow:cfg.atapHigh,store=Math.min(p.capacity,p.extra,p.deficit);
  p.self=(p.direct+store)*30*input.bill/Math.max(u.kwh,.01);p.exportValue=(Math.min(p.extra,p.deficit)-store)*30*rate;p.saving=Math.min(input.bill,p.self+p.exportValue);
  p.annual=p.saving*12;p.after=Math.max(0,input.bill-p.saving);p.available=true;delete p.reason;p.payback=p.annual>0?(input.paybackNet===false?p.original:p.final)/p.annual:null;
 }
 const b=next.plans[0];
 if(!a.available||one==='near'&&(b.saving-a.saving)*60<b.original-next.table.added[0]/100-a.original+quote.table.added[0]/100)return quote;
 if(input.mode==='manual'){quote.table.better={count:quote.count+1,kind:one};return quote}
 next.input={...next.input,mode:'auto',count:input.count};next.suggested=quote.suggested;next.table.moved={from:quote.count,kind:one};return next;
}
async function step(quote,settings){
 const q=quote.query249;delete quote.query249;
 const promo=quote.input.salesPromotion,n=quote.count+1,free=['year-end','year-end-consented'].includes(promo)?Math.min(10,Math.floor(n/11)):0;
 const now=await load(q),then=await load({...q,count:n,free}),most=Math.max(...[0,1,2].map(i=>then.plans[i].standard-now.plans[i].standard));
 return most<0?'cheaper':most<now.panel/4?'near':null;
}
async function price(input,settings,calc,devices){
 const kind=input.battery249==='genix'?'genix':'dyness',battery=BATTERIES[kind];
 // Usage, generation and savings follow the same formula as before; prices and inverters are replaced below.
 const quote=calc({...input,version:'v244',device:'auto',markup:0},{...settings,v244Battery:{...battery,batteryPrice:1}});
 if(quote.count>60)throw Error(t('新价目前核对到 60 片。超过 60 片请另外询价。','The new prices cover up to 60 panels. Ask for a separate quotation above that.','Harga baharu meliputi sehingga 60 panel. Minta sebut harga berasingan jika lebih.'));
 const zone=isFar(input.area),query={phase:input.phase,brand:input.phase===1?'Sungrow':input.brand,count:quote.count,free:quote.panelPromotion.free,battery:kind,device:input.device||'auto',...(input.device2?{device2:input.device2}:{}),zone};
 const data=await load(query),notes=[];
 // How the private service names each plan: the row of the price table, or the plain configuration when the table has no such row.
 const powers=data.plans.map(p=>[devices[p.device]?.power,...(query.device2?[devices[query.device2]?.power]:[])]),extra=await tools.extraFor(input,powers.map(p=>({powers:p})),quote.count),more=extra.parts;
 const ask=data.plans.map((p,i)=>({...(data.u>1?{u:data.u}:{}),...(p.key&&!more[i].r&&!more[i].s?{key:p.key}:{spec:{p:query.phase,b:query.brand,n:query.count,f:query.free,k:kind,d:query.device,q:p.batteries,...(query.device2?{d2:query.device2}:{}),...more[i]}})})),ids=ask.map(a=>a.key||JSON.stringify(a.spec));
 if(data.count!==quote.count||data.plans?.length!==5)throw Error('Price mismatch');
 let sale=input.sale249||null;
 if(sale){
  const i=ids.indexOf(sale.id);let ok=false,low=false;
  if(i>=0&&sale.zone===zone)try{ok=(await parent.readSalesPrice(window,{...ask[i],zone,amount:sale.amount}).then(x=>{low=x?.allowed===false;return x}))?.allowed===true}catch{}
  if(!ok){sale=null;notes.push(low?t('原本的优惠价低过公司最低可卖价，已改回标准价。','The earlier offer is below the lowest selling price; the standard price is shown.','Tawaran awal di bawah harga jualan minimum; harga standard dipaparkan.'):t('原本的优惠价没有带过来，这里显示标准价。','The earlier offer was not carried over; the standard price is shown.','Tawaran awal tidak dibawa; harga standard dipaparkan.'))}
 }
 const markup=input.markup||0,second=query.device2?devices[query.device2]:null;
 quote.plans=quote.plans.map((plan,i)=>{
  const row=data.plans[i],spec=devices[row.device];
  if(row.batteries!==i||!spec||spec.phase!==input.phase||!Number.isSafeInteger(row.standard)||row.standard<=0)throw Error('Price mismatch');
  const original=sale&&sale.id===ids[i]?(sale.amount+extra.through[i])/100:row.standard/100+markup+extra.cents[i]/100,final=Math.max(0,original-settings.rebate);
  return {...plan,original,final,device:second?{...spec,cost:undefined,key:row.device+'+'+query.device2,brand:spec.brand===second.brand?spec.brand:spec.brand+' + '+second.brand,power:spec.power+'+'+second.power,model:spec.model+' + '+second.model}:{key:row.device,...spec,cost:undefined},payback:plan.available&&plan.annual>0?(input.paybackNet===false?original:final)/plan.annual:null};
 });
 // Whatever led to it, a price under the standard needs the service's approval; nothing below the lowest selling price becomes a quotation.
 if(quote.plans.some((p,i)=>Math.round(p.original*100)<(sale&&sale.id===ids[i]?sale.amount+extra.through[i]:data.plans[i].standard+extra.cents[i])))throw Error(t('价钱低过公司最低可卖价，不能报价。','This price is below the lowest selling price and cannot be quoted.','Harga ini di bawah harga jualan minimum dan tidak boleh disebut harga.'));
 const first=(input.plans||[]).find(i=>quote.plans[i])??0;
 quote.battery=battery;quote.device=quote.plans[first].device;quote.version=VERSION;quote.algorithmVersion='price-v249';
 quote.input={...input,version:VERSION,sale249:sale};delete quote.panelPromotion.discount;
 quote.settings.v244Battery=undefined;
 Object.defineProperty(quote,'query249',{value:query,configurable:true,enumerable:false});
 quote.table={v:249,rev:data.rev,fee:data.fee,ids,ask,flags:data.plans.map(p=>p.flag),notes,extra:extra.through,added:extra.cents,items:extra.items};
 return quote;
}

// Card instalment per month: Hong Leong, 60 months, from the shared rate table. The Beta address may not read that table,
// so it uses the rate checked against the company calculator on 29 December 2026.
let rate=null,asked;
export const rate60=()=>asked??=(location.host.startsWith('workshop-beta')?Promise.reject():fetch('https://spower-tools-rates.weiqianchan33.workers.dev/api/rates',{cache:'no-store',signal:AbortSignal.timeout(6000)}).then(r=>r.json())).then(d=>Number(d.banks.find(b=>/hong leong/i.test(b.name)).rates['60'])).catch(()=>location.host.startsWith('workshop-beta')?7.2:NaN).then(v=>{rate=v>0&&v<30?v:null;if(rate===null)asked=undefined;return rate});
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
 const uses=kinds.map(k=>plans.find(p=>p.device.key===k)),wrap=(m,w)=>lang==='zh'?`${m}（${w}）`:`${m} (${w})`;
 return {...uses[0].device,key:'mixed',power:uses.map(p=>p.device.power).join(' / '),model:uses.map(p=>wrap(p.device.model,word(p))).join(' / ')};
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
 box.replaceChildren(set);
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
 if([0,1,2].some(i=>table.flags[i]))words.push(t('板数超过建议的逆变器比例，请工程部确认','Panel to inverter ratio is above the guideline; check with engineering','Nisbah panel ke inverter melebihi panduan; semak dengan jurutera'));
 if(words.length){const p=el('p',words.join(' · '));p.className='price-note';p.style.cssText='margin:10px 0;line-height:1.6;color:#e4c68e';node.querySelector('.result-heading').after(p)}
 sales(node,result,apply);
}

const lowest=v=>t(`低过公司最低可卖价，不能用。最低可以卖 ${rm(v)}`,`Below the lowest selling price. You can sell from ${rm(v)}`,`Di bawah harga jualan minimum. Boleh dijual dari ${rm(v)}`);
// Discount and commission view. It appears only where the shell provides readSalesPrice (Beta).
function sales(node,result,apply){
 if(window===top||!parent.readSalesPrice)return;
 const {ids,ask,rev,fee}=result.table,more=result.table.extra||[],plus=i=>more[i]||0;if(!ask)return;
 const choices=[...new Set([0,1,2,...result.input.plans])].filter(i=>ask[i]).sort();
 const open=button(t('销售模式','Sales mode','Mod jualan'),async()=>{
  const dlg=el('dialog');dlg.className='price-private';
  if(parent.spowerApprovedName&&parent.spowerNameWaiting){dlg.append(el('p',t('等待确认。','Awaiting confirmation.','Menunggu pengesahan.')),el('p',t('报价可以照常用。管理员确认您的名字后，这里就会显示佣金。','You can quote as usual. Commission appears here once the admin confirms your name.','Sebut harga boleh digunakan. Komisen dipaparkan selepas admin mengesahkan nama anda.')),button(t('知道了','OK','OK'),()=>dlg.close()));dlg.onclose=()=>dlg.remove();document.body.append(dlg);dlg.showModal();return}
  if(!parent.spowerApprovedName){dlg.append(el('p',t('为了安全，请先登录 Google 才能查看。','For security, sign in with Google first to view this.','Demi keselamatan, sila log masuk dengan Google dahulu.')),el('p',location.host.startsWith('workshop-beta')?t('登录后填上您的名字就可以。','Then enter your name.','Kemudian masukkan nama anda.'):t('登录后，名字通过审核就能打开。','It opens once your name has been approved.','Ia dibuka selepas nama anda diluluskan.')),button(t('知道了','OK','OK'),()=>dlg.close()));dlg.onclose=()=>dlg.remove();document.body.append(dlg);dlg.showModal();return}
  const all=el('ul'),body=el('div');all.className='price-all';dlg.append(button(t('返回顾客模式','Customer view','Paparan pelanggan'),()=>dlg.close()),all,body);
  document.body.append(dlg);dlg.showModal();
  const close=()=>dlg.close(),scope='spower-workshop-ag-scope';
  const timer=setInterval(()=>{if(!node.isConnected||document.hidden||!window.frameElement?.getClientRects().length)close()},250);
  parent.document.addEventListener('spower-approved-name',close);parent.document.addEventListener(scope,close);window.addEventListener('pagehide',close);
  dlg.onclose=()=>{clearInterval(timer);parent.document.removeEventListener('spower-approved-name',close);parent.document.removeEventListener(scope,close);window.removeEventListener('pagehide',close);dlg.replaceChildren();dlg.remove()};
  let view=0;
  // Commission of every plan at its present price.
  for(const i of choices){const li=el('li'),name=el('b',i?i+t(' 粒电池',' × battery',' bateri'):t('无电池','No battery','Tanpa bateri')),price=el('span',rm(Math.round(result.plans[i].original*100))),value=el('strong','…');li.append(name,price,value);all.append(li);
   (async()=>{try{const r=await parent.readSalesPrice(window,{...ask[i],zone:!!fee,amount:Math.round(result.plans[i].original*100)-plus(i)});if(!dlg.open)return;
    value.title='';if(r.pending)setTimeout(()=>{if(value.isConnected)value.textContent+=t('（待确认）',' (to confirm)',' (belum sah)')});value.textContent=!r.allowed?t('低过最低可卖价','Below the lowest price','Di bawah harga minimum'):r.role==='owner'?t('佣金 ','Commission ','Komisen ')+rm(r.commission):t('佣金约 ','Commission about ','Komisen kira-kira ')+r.range.map(v=>'RM'+Math.round(v/100).toLocaleString('en-MY')).join(' – ')}catch{if(dlg.open)value.textContent='—'}})()}
  const show=async index=>{
   const mine=++view,live=()=>mine===view&&dlg.open&&node.isConnected,query={...ask[index],zone:!!fee},id=ids[index],zone=!!fee,add=plus(index),now=Math.round(result.plans[index].original*100)-add;
   const tabs=el('div'),status=el('p',t('正在核验权限…','Checking access…','Menyemak akses…'));
   for(const i of choices){const b=button(i?i+t(' 粒电池',' × battery',' bateri'):t('无电池','No battery','Tanpa bateri'),()=>show(i));b.setAttribute('aria-pressed',String(i===index));tabs.append(b)}
   body.replaceChildren(tabs,status);
   try{
    const data=await parent.readSalesPrice(window,{...query,amount:now});
    if(!live())return;if(data.rev!==rev)throw Error();
    const owner=data.role==='owner';status.textContent=t('仅供销售 · 不进入报价单','Sales only · excluded from exports','Jualan sahaja · tidak dieksport');
    if(data.pending)status.after(el('p',t('佣金和最低可卖价待确认：卖价改了，公司价还没更新。','Commission and lowest price to be confirmed: the price changed, the company price has not been updated.','Komisen dan harga minimum belum disahkan: harga berubah, harga syarikat belum dikemas kini.')));
    const field=el('input'),info=el('p');Object.assign(field,{type:'number',step:'0.01',min:'0',max:'1000000',value:((now+add)/100).toFixed(2)});
    const cents=()=>field.validity.valid?Math.round(field.valueAsNumber*100)-add:NaN;let turn=0;
    const save=button(t('应用报价','Apply price','Guna harga'),async()=>{
     const value=cents(),at=turn;if(!Number.isSafeInteger(value)||(owner&&value<data.floor))return;save.disabled=true;
     try{const ok=await parent.readSalesPrice(window,{...query,amount:value});if(!live()||at!==turn||cents()!==value)return;if(ok.rev!==rev||!ok.allowed)throw Error();dlg.close();apply(value===data.standard?null:{id,zone,rev,amount:value})}
     catch{if(live()&&at===turn)close()}
    });
    const draw=async()=>{
     const at=++turn,value=cents(),low=owner&&value<data.floor;save.disabled=true;
     const base=!Number.isSafeInteger(value)?'—':low?lowest(data.floor+add):owner?t('可优惠 ','Discount room ','Ruang diskaun ')+rm(value-data.floor):'';
     info.textContent=base;info.style.color=low?'#ff8080':'inherit';
     if(!Number.isSafeInteger(value)||low||value>1e8)return;
     const current=()=>live()&&at===turn&&cents()===value;
     info.textContent=base+t(' · 正在核实佣金…',' · Verifying commission…',' · Menyemak komisen…');
     await new Promise(done=>setTimeout(done,180));if(!current())return;
     try{
      const r=await parent.readSalesPrice(window,{...query,amount:value});if(!current())return;
      if(r.rev!==rev||r.role!==data.role)throw Error();
      if(!r.allowed){info.textContent=lowest((r.min??r.floor)+add);info.style.color='#ff8080';return}
      if(owner)info.textContent=base+' · '+t('佣金 ','Commission ','Komisen ')+rm(r.commission);
      else{if(!Array.isArray(r.range))throw Error();info.textContent=t('预计佣金 ','Estimated commission ','Anggaran komisen ')+r.range.map(rm).join(' – ')}
      save.disabled=false;
     }catch{if(current())close()}
    };
    field.oninput=draw;
    body.append(button(t('标准价 ','Standard ','Standard ')+rm(data.standard+add),()=>{field.value=(data.standard+add)/100;draw()}),...(owner?[el('p',t('价表公司实收 ','Table receipts ','Terimaan syarikat ')+rm(data.receipts+add)),button(t('最低可卖 ','Lowest ','Minimum ')+rm(data.floor+add),()=>{field.value=(data.floor+add)/100;draw()})]:[]),...(add?[el('p',t(`已包括附加收费 ${rm(add)}，全归公司，没有佣金。`,`Includes ${rm(add)} of extra charges. They go to the company and carry no commission.`,`Termasuk caj tambahan ${rm(add)}. Semuanya milik syarikat, tiada komisen.`))]:[]),el('p',t('实际售价 RM','Selling price RM','Harga jualan RM')),field,info,save);draw();
   }catch{if(live())status.textContent=t('请使用获批销售账号登录，或重新计算。','Sign in with an approved sales account, or calculate again.','Log masuk dengan akaun jualan diluluskan, atau kira semula.')}
  };
  show(choices.includes(Number(result.input.recommendedPlan))&&result.input.recommendedPlan!=null?Number(result.input.recommendedPlan):choices[0]);
 });
 open.className='sales-only';node.querySelector('.result-heading').after(open);
}

// Battery wording of the simple PDF.
export function pdf(root,result,en){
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
 try{try{if(!parent.spowerApprovedName)throw 0;r=await parent.readSalesPrice(window,query,'bound')}catch{const x=await fetch(API+'bound',{method:'POST',headers:{'Content-Type':'application/json'},body:id,cache:'no-store',signal:AbortSignal.timeout(9000)});if(!x.ok)throw Error();r=await x.json()}
  if(r.ok){passed=id;note.remove()}else note.textContent=r.role==='guest'?t(`低过标准价。先登录才可以给优惠；没登录最低是 ${rm(r.min)}`,`Below the standard price. Sign in to give a discount; without it the lowest is ${rm(r.min)}`,`Di bawah harga standard. Log masuk untuk memberi diskaun; tanpa log masuk minimum ${rm(r.min)}`):lowest(r.min);
 }catch{note.textContent=t('暂时不能核对最低价，请检查网络再试。','The lowest price could not be checked. Try again.','Harga minimum tidak dapat disemak. Cuba lagi.')}
 b.disabled=false;if(r?.ok)b.click();else note.scrollIntoView({block:'nearest'});
},true);
