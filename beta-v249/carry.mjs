// Fills payback, instalments or the agreement from one quotation plan.
// Data stays in this tab's memory: nothing is stored or sent anywhere.
// Existing entries are never replaced without asking, and every fill can be undone.
const say=(zh,en,ms)=>({en,ms})[document.documentElement.dataset.locale]||zh;
const rm=n=>'RM'+Number(n).toLocaleString('en-US'),plain=n=>Number(n).toLocaleString('en-US');
const NAMES={roi:()=>say('回本','Payback','Balik modal'),credit:()=>say('分期','Instalments','Ansuran'),ag:()=>say('协议','Agreement','Perjanjian')};
const LABELS={'split-price':()=>say('系统价钱（两张卡）','System price (two cards)','Harga sistem (dua kad)'),
 price:()=>say('系统价格','System price','Harga sistem'),annual:()=>say('每年节省','Yearly savings','Penjimatan tahunan'),
 amount:()=>say('分期金额','Instalment amount','Jumlah ansuran'),customer:()=>say('顾客姓名','Customer','Pelanggan'),custName:()=>say('顾客姓名','Customer','Pelanggan'),
 address:()=>say('安装地址','Site address','Alamat'),size:()=>say('系统容量','System size','Saiz sistem'),sysSize:()=>say('系统容量','System size','Saiz sistem'),
 sysPrice:()=>say('系统总价','System price','Harga sistem'),paymentScheduleId:()=>say('付款版本','Payment version','Versi bayaran'),paymentAgreedDate:()=>say('原报价日期','Agreed quote date','Tarikh sebut harga'),quantity:()=>say('太阳能板数量','Panels','Bilangan panel'),panelQty:()=>say('太阳能板数量','Panels','Bilangan panel'),
 panel:()=>say('太阳能板','Panel model','Model panel'),panelModelPicker:()=>say('太阳能板','Panel model','Model panel'),inverter:()=>say('逆变器','Inverter','Inverter'),inverterModelPicker:()=>say('逆变器','Inverter','Inverter'),
 battery:()=>say('电池','Battery','Bateri'),batteryModelPicker:()=>say('电池','Battery','Bateri'),batteryQty:()=>say('电池数量','Batteries','Bilangan bateri'),inverterQty:()=>say('逆变器数量','Inverters','Bilangan inverter')};
const deposit=price=>Math.round(price*5)/100;
const find=(doc,name)=>doc.getElementById(name)||doc.querySelector('[name="'+name+'"]');
const key=text=>String(text).toUpperCase().replace(/[^A-Z0-9.]/g,'');
function option(select,...tokens){
 const wanted=tokens.map(key).filter(Boolean);
 if(!select||!wanted.length)return null;
 const hits=[...select.options].filter(o=>o.value&&!['none','custom'].includes(o.value)&&wanted.every(t=>key(o.value).includes(t)));
 return hits.length===1?hits[0].value:hits.find(o=>key(o.value).endsWith(wanted.at(-1)))?.value||null;
}
function planFor(tool,doc,d){
 const missing=[],set=[];const add=(name,value)=>{if(value!==''&&value!=null&&find(doc,name))set.push([name,String(value)])};
 // Company practice: 5% deposit is paid separately, 45% + 50% goes on the card.
 if(tool==='credit'){add('amount',plain(d.price-deposit(d.price)));add('split-price',plain(d.price));return {set,missing}}
 if(tool==='roi'){
  add('price',plain(d.roi??d.net));add('annual',plain(d.annual));add('customer',d.customer.name);add('size',d.kwp);add('quantity',d.panels);
  add('panel',(d.watt===740?'Trina ':'LONGi ')+d.watt+'W');add('inverter',[d.inverter.brand,d.inverter.model].filter(Boolean).join(' '));
  add('battery',d.battery?d.batteries+' × '+[d.battery.brand,d.battery.model].join(' '):say('没有电池','None','Tiada'));return {set,missing};
 }
 const id=d.paymentScheduleId||'2026-std';if((d.priceCents!=null||id==='2027-std')&&!Number.isSafeInteger(d.priceCents))throw Error('Invalid exact quotation total');
 const exact=d.priceCents??Math.round(Number(d.price)*100);
 if(!Number.isSafeInteger(exact)||exact<=0||exact>1e12||!['2026-std','2027-std'].includes(id))throw Error('Invalid quotation payment metadata');
 const frozen=d.paymentSchedule;if(frozen&&(frozen.id!==id||frozen.termsVersion!==id||JSON.stringify(frozen.bps)!==JSON.stringify(id==='2027-std'?[500,6500,3000]:[500,4500,5000])))throw Error('Conflicting quotation payment schedule');
 if(d.paymentAgreedDate&&(!/^\d{4}-\d{2}-\d{2}$/.test(d.paymentAgreedDate)||!Number.isFinite(Date.parse(d.paymentAgreedDate+'T00:00:00Z'))||new Date(d.paymentAgreedDate+'T00:00:00Z').toISOString().slice(0,10)!==d.paymentAgreedDate))throw Error('Invalid quotation date');
 if(id==='2027-std'&&doc.defaultView.AGTemplateRevision!=='2026-12-24')throw Error('Start a fresh 2027 review AG before transferring from quotation');
 add('custName',d.customer.name);add('address',d.customer.address);add('sysSize',d.kwp);add('sysPrice',Math.floor(exact/100).toLocaleString('en-US')+'.'+String(exact%100).padStart(2,'0'));
 if(find(doc,'paymentScheduleId'))add('paymentScheduleId',id);else if(id==='2027-std')throw Error('AG must support 2027 review before transferring this quotation');
 if(find(doc,'paymentAgreedDate'))set.push(['paymentAgreedDate',String(d.paymentAgreedDate||'')]);
 const pick=(name,...tokens)=>{const value=option(find(doc,name),...tokens);value?add(name,value):missing.push(LABELS[name]())};
 pick('panelModelPicker',d.watt===740?'Trina':'LONGi',d.watt+'W');add('panelQty',d.panels);
 const micro=d.inverter.brand==='APsystems'&&/^(DS3D?-H) × (\d+)$/.exec(d.inverter.model);pick('inverterModelPicker',d.inverter.brand,micro?micro[1]:d.inverter.model);if(micro||d.inverter.brand!=='APsystems')add('inverterQty',micro?micro[2]:1);
 if(d.battery){pick('batteryModelPicker',d.battery.model);add('batteryQty',d.batteries)}else add('batteryModelPicker','none');
 return {set,missing};
}
export function mount({frames,navigate}){
 const DEFAULTS={roi:{price:'38,171',annual:'7,111'},credit:{amount:'30,000','split-price':'30,000'},ag:{batteryModelPicker:'none'}},last={};
 const css=document.createElement('style');
 css.textContent=`#carry-note{position:fixed;z-index:60;left:50%;bottom:calc(82px + env(safe-area-inset-bottom));transform:translateX(-50%);display:flex;flex-wrap:wrap;justify-content:flex-end;gap:10px;align-items:center;box-sizing:border-box;width:min(560px,calc(100vw - 24px));padding:12px 14px;border:1px solid #6fae93;border-radius:14px;background:#10302b;color:#e9fff5;font-size:14px;line-height:1.5;box-shadow:0 14px 40px #0008}
#carry-note[hidden]{display:none}#carry-note p{flex:1 1 170px;margin:0;color:#e9fff5!important;min-width:0;overflow-wrap:anywhere}#carry-note small{display:block;color:#ffd98a}
#carry-note button,#carry-ask button{min-height:44px;padding:8px 14px;border:1px solid #ffffff40;border-radius:10px;background:#ffffff14;color:inherit;font:inherit;font-weight:650;cursor:pointer;white-space:nowrap}
body[data-active-tool=ag] #carry-note{bottom:calc(76px + env(safe-area-inset-bottom))}
#carry-ask{box-sizing:border-box;width:min(520px,calc(100vw - 28px));max-height:calc(100dvh - 40px);overflow:auto;padding:22px;border:1px solid #46627a;border-radius:18px;background:#0f2233;color:#e6eef5}
#carry-ask::backdrop{background:#04101ccc}#carry-ask h2{margin:0 0 6px;font-size:20px;color:#fff4d8}#carry-ask p{margin:0 0 12px;line-height:1.6}
#carry-ask dl{margin:0 0 16px}#carry-ask dl div{padding:9px 0;border-top:1px solid #ffffff1f}#carry-ask dt{font-size:13px;color:#a9bccb}#carry-ask dd{margin:2px 0 0;overflow-wrap:anywhere}#carry-ask s{opacity:.65;margin-right:8px}
#carry-ask footer{display:flex;flex-wrap:wrap;gap:10px;justify-content:flex-end}#carry-ask [data-use]{background:#f0c778;border-color:#f0c778;color:#241807}
#carry-note :focus-visible,#carry-ask :focus-visible{outline:3px solid #ffd98a;outline-offset:2px}`;
 document.head.append(css);
 const note=document.createElement('div');note.id='carry-note';note.hidden=true;note.setAttribute('role','status');document.body.append(note);
 const ask=document.createElement('dialog');ask.id='carry-ask';ask.setAttribute('aria-labelledby','carry-title');document.body.append(ask);
 let timer;const hide=()=>{clearTimeout(timer);note.hidden=true};
 const shown=(el)=>el.tagName==='SELECT'?el.selectedOptions[0]?.text||el.value:el.value;
 function write(doc,pairs){
  for(const [name,value] of pairs){
   const el=find(doc,name);if(!el||el.value===value)continue;
   el.value=value;for(const type of ['input','change'])el.dispatchEvent(new (doc.defaultView.Event)(type,{bubbles:true}));
  }
 }
 function confirmReplace(tool,doc,clash){
  return new Promise(resolve=>{
   ask.replaceChildren();const h=document.createElement('h2'),p=document.createElement('p'),list=document.createElement('dl'),foot=document.createElement('footer');h.id='carry-title';
   h.textContent=say(NAMES[tool]()+'页已经有资料',NAMES[tool]()+' already has entries',NAMES[tool]()+' sudah ada maklumat');
   p.textContent=say('要换成报价里的吗？','Replace them with the quotation?','Gantikan dengan sebut harga?');
   for(const [name,value] of clash){const row=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd'),old=document.createElement('s');const el=find(doc,name);dt.textContent=LABELS[name]?.()||name;old.textContent=shown(el);dd.append(old,(el.tagName==='SELECT'?[...el.options].find(o=>o.value===value)?.text:value)||value);row.append(dt,dd);list.append(row)}
   const keep=document.createElement('button'),use=document.createElement('button');keep.type=use.type='button';use.dataset.use='';
   keep.textContent=say('保留原来的','Keep mine','Kekalkan');use.textContent=say('换成报价的','Use quotation','Guna sebut harga');
   let answer=false;keep.onclick=()=>ask.close();use.onclick=()=>{answer=true;ask.close()};ask.onclose=()=>resolve(answer);
   foot.append(keep,use);ask.append(h,p,list,foot);ask.showModal();keep.focus();
  });
 }
 async function carry(tool,d){
  hide();await navigate(tool);
  const frame=frames.get(tool);if(!frame?.classList.contains('loaded')||document.body.dataset.activeTool!==tool)return;
  const doc=frame.contentDocument;let plan;try{plan=planFor(tool,doc,d)}catch(e){note.textContent=say('报价付款版本不兼容，请核对。','Quotation payment version is incompatible; review it.','Versi bayaran tidak serasi; semak dahulu.');note.hidden=false;return;}const {set,missing}=plan;if(!set.length)return;
  const mine=last[tool]||{},clash=set.filter(([name,value])=>{const now=find(doc,name).value;return now&&now!==value&&now!==DEFAULTS[tool][name]&&now!==mine[name]});
  if(clash.length&&!await confirmReplace(tool,doc,clash))return;
  // Picking a model fills its text box, so keep that box for the undo as well.
  const watch=[...new Set(set.flatMap(([name])=>name.endsWith('Picker')?[name,name.replace('Picker',''),...(name==='batteryModelPicker'?['batteryQty']:[])]:[name]))],before=watch.map(name=>[name,find(doc,name)?.value]).filter(x=>x[1]!==undefined);
  const discount=tool==='roi'&&doc.getElementById('discountEnabled');const hadDiscount=discount?.checked;if(hadDiscount)discount.click();
  write(doc,set);last[tool]=Object.fromEntries(set);
  note.replaceChildren();const text=document.createElement('p'),undo=document.createElement('button');undo.type='button';undo.textContent=say('复原','Undo','Batal');
  const amount=tool==='roi'?rm(d.roi??d.net)+' · '+say('每年省 ','saves ','jimat ')+rm(d.annual)+say('',' a year',' setahun'):rm(tool==='credit'?d.price-deposit(d.price):d.price);
  text.textContent=say('已从报价带入：','From your quotation: ','Daripada sebut harga: ')+amount;
  const hints=[];
  if(tool==='roi'&&d.roi<d.price)hints.push(say('已先扣 SuRIA 回扣 '+rm(d.price-d.roi)+'，跟报价的回本年数一样。','After the SuRIA rebate of '+rm(d.price-d.roi)+', same as the quotation.','Selepas rebat SuRIA '+rm(d.price-d.roi)+', sama seperti sebut harga.'));
  if(tool==='credit')hints.push(say('已扣 5% 订金 '+rm(deposit(d.price))+'。','5% deposit of '+rm(deposit(d.price))+' taken off.','Tolak deposit 5% '+rm(deposit(d.price))+'.'));
  if(tool!=='roi'&&d.price!==d.net)hints.push(say('这是回扣前的价格，顾客先付全额。','Price before the rebate; the customer pays this first.','Harga sebelum rebat; pelanggan bayar dahulu.'));
  if(tool==='ag')hints.push(say('请核对后再出协议。','Check everything before issuing.','Semak semuanya sebelum dikeluarkan.'));
  if(missing.length)hints.push(say('没有对应的型号，请自己选：','Not matched, please choose: ','Tiada padanan, sila pilih: ')+missing.join(say('、',', ',', ')));
  if(hints.length){const small=document.createElement('small');small.textContent=hints.join(' ');text.append(small)}
  undo.onclick=()=>{write(doc,before);if(hadDiscount&&!discount.checked)discount.click();last[tool]=mine;hide()};
  note.append(text);
  if(tool==='credit'){const full=document.createElement('button');full.type='button';full.textContent=say('改用全额','Use full price','Guna harga penuh');full.onclick=()=>{const all=plain(d.price);write(doc,[['amount',all]]);last[tool]={amount:all};text.firstChild.textContent=say('已从报价带入：','From your quotation: ','Daripada sebut harga: ')+rm(d.price);text.querySelector('small')?.remove();full.remove()};note.append(full)}
  const close=document.createElement('button');close.type='button';close.dataset.close='';close.textContent='×';close.setAttribute('aria-label',say('关闭','Close','Tutup'));close.onclick=hide;undo.dataset.undo='';note.append(undo,close);note.hidden=false;timer=setTimeout(hide,14000);
 }
 addEventListener('message',event=>{
  if(event.origin!==location.origin||event.source!==frames.get('quotation')?.contentWindow)return;
  const {type,tool,data}=event.data||{};
  if(type==='spower-carry'&&NAMES[tool]&&data?.price>0&&data.annual>0)carry(tool,data);
 });
 // The note belongs to the tool it describes.
 new MutationObserver(()=>{if(!note.hidden&&!ask.open&&document.body.dataset.activeTool!==note.dataset.tool)hide();}).observe(document.body,{attributes:true,attributeFilter:['data-active-tool']});
 const show=new MutationObserver(()=>{if(!note.hidden)note.dataset.tool=document.body.dataset.activeTool});show.observe(note,{attributes:true,attributeFilter:['hidden']});
}
