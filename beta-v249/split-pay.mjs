// Pay one system with two cards: one part before installation, the other after completion.
// Uses the same rate table and formula as the calculator above; amounts are shown to the sen.
const en=()=>document.documentElement.lang==='en',t=(a,b)=>en()?b:a;
const rm=v=>'RM '+v.toLocaleString('en-MY',{minimumFractionDigits:2,maximumFractionDigits:2}),make=(tag,cls,text)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(text!=null)x.textContent=text;return x};
const state={deposit:true,later:30,apart:true,cards:[{bank:0,months:60},{bank:1,months:60}]};
const box=make('section','split-pay');box.id='split-pay';
box.innerHTML=`<h2></h2><p class="split-help"></p>
<div class="split-top"><label><span></span><span class="split-money"><i>RM</i><input id="split-price" type="text" inputmode="decimal" autocomplete="off" value="30,000"></span></label>
<label class="split-check"><input type="checkbox" checked><span></span></label></div>
<div class="split-share"><span></span><div role="group"></div><label hidden><span></span><input type="number" min="1" max="94" step="1" inputmode="numeric" value="40"></label></div>
<p class="split-error" role="alert" hidden></p>
<div class="split-body"><div class="split-cards"></div><div class="split-sum" aria-live="polite"></div></div>
<div class="split-best"><h3></h3><label class="split-check"><input type="checkbox" checked><span></span></label><ol></ol></div><p class="split-note"></p>`;
// In the page at once, so that a price handed over from a quotation finds its field.
box.style.visibility='hidden';document.querySelector('.share-row').before(box);
await new Promise(done=>{let n=0;const poll=()=>document.querySelector('.rate-source-note')&&(document.querySelector('#bank-compare')||++n>60)?done():setTimeout(poll,40);poll()});
const {banks,calculate,parseAmount}=await import('./app.js');
if(document.querySelector('#bank-compare'))document.querySelector('#bank-compare').before(box);box.style.visibility='';
const $=s=>box.querySelector(s),price=$('#split-price'),deposit=$('.split-top [type=checkbox]'),own=$('.split-share input'),apart=$('.split-best input');
const NAMES=()=>[t('安装前','Before installation'),t('完工后','After completion')];
const cents=v=>Math.round(v*100)/100;
function parts(){
 const total=parseAmount(price.value);if(!Number.isFinite(total)||total<100||total>99999999)return null;
 const first=state.deposit?cents(total*.05):0,later=cents(total*state.later/100);return{total,first,amounts:[cents(total-first-later),later]};
}
const pay=(amount,c)=>({...c,amount,rate:banks[c.bank].rates[c.months],...calculate(amount,banks[c.bank].rates[c.months],c.months)});
// Every bank with every term, for both cards.
function best(p){
 const all=p.amounts.map(a=>banks.flatMap((b,bank)=>Object.keys(b.rates).map(m=>pay(a,{bank,months:Number(m)})))),pairs=[];
 for(const a of all[0])for(const b of all[1])if(!state.apart||a.bank!==b.bank)pairs.push({a,b,month:a.monthly+b.monthly,fee:a.fee+b.fee});
 return pairs.sort((x,y)=>x.month-y.month||x.fee-y.fee).slice(0,3);
}
const same=(a,b)=>a.bank===b.bank&&a.months===b.months,word=c=>banks[c.bank].name+' · '+c.months+t(' 期',' months');
function cards(p){
 const wrap=$('.split-cards');wrap.replaceChildren(...state.cards.map((c,n)=>{
  const card=make('article'),bank=make('select'),term=make('select'),label=(w,x)=>{const l=make('label');l.append(make('span','',w),x);return l};
  banks.forEach((b,i)=>bank.add(new Option(b.name,String(i))));bank.value=String(c.bank);
  for(const m of Object.keys(banks[c.bank].rates))term.add(new Option(m+t(' 个月',' months')+' · '+banks[c.bank].rates[m]+'%',m));term.value=String(c.months);
  bank.onchange=()=>{c.bank=Number(bank.value);const r=Object.keys(banks[c.bank].rates).map(Number);if(!r.includes(c.months))c.months=Math.max(...r);draw()};term.onchange=()=>{c.months=Number(term.value);draw()};
  card.append(make('h3','',t('第 ','Card ')+(n+1)+t(' 张卡 · ',' · ')+NAMES()[n]));
  const v=p&&pay(p.amounts[n],c);card.append(make('p','split-part',v?t('这部分 ','This part ')+rm(v.amount):'—'),label(t('银行','Bank'),bank),label(t('期数和手续费','Term and fee'),term));
  if(v){const d=make('p','split-month');d.append(make('b','',rm(v.monthly)),make('span','',t(' / 月',' / month')));card.append(d,make('small','',t('总刷卡 ','Card total ')+rm(v.total)+t('，手续费 ',', fee ')+rm(v.fee)))}
  return card;
 }));
}
function sum(p){
 const side=$('.split-sum');if(!p){side.replaceChildren();return}
 const [a,b]=state.cards.map((c,n)=>pay(p.amounts[n],c)),short=a.months<=b.months?a:b,long=short===a?b:a,row=(k,v,cls)=>{const d=make('div',cls);d.append(make('span','',k),make('strong','',v));return d};
 side.replaceChildren(make('span','split-cap',t('两张卡一起，每月合计','Both cards together, per month')),make('strong','split-total',rm(a.monthly+b.monthly)),
  ...(a.months===b.months?[make('p','',t(`共 ${a.months} 个月`,`For ${a.months} months`))]:[make('p','',t(`两张卡都在还的 ${short.months} 个月。之后 ${long.months-short.months} 个月只剩一张卡，每月 ${rm(long.monthly)}`,`For the first ${short.months} months. After that one card is left: ${rm(long.monthly)} a month for ${long.months-short.months} months`))]),
  ...(p.first?[row(t('先付 5% 订金','5% deposit first'),rm(p.first))]:[]),row(t('第一张卡 · 安装前','Card 1 · before installation'),rm(a.monthly)),row(t('第二张卡 · 完工后','Card 2 · after completion'),rm(b.monthly)),row(t('手续费合计','Total fees'),rm(a.fee+b.fee)),row(t('全部付出去','Total paid'),rm(p.first+a.total+b.total),'split-all'));
}
function choices(p){
 const list=$('.split-best ol');list.replaceChildren();if(!p)return;
 for(const x of best(p)){const li=make('li'),text=make('div'),b=make('button','',''),on=same(x.a,state.cards[0])&&same(x.b,state.cards[1]);text.append(make('strong','',rm(x.month)+t(' / 月',' / month')),make('span','',NAMES()[0]+'：'.replace('：',en()?': ':'：')+word(x.a)),make('span','',NAMES()[1]+(en()?': ':'：')+word(x.b)),make('small','',t('手续费合计 ','Total fees ')+rm(x.fee)));b.type='button';b.textContent=on?t('已选','Selected'):t('用这个','Use this');b.disabled=on;b.onclick=()=>{state.cards=[{bank:x.a.bank,months:x.a.months},{bank:x.b.bank,months:x.b.months}];draw();$('.split-sum').scrollIntoView({block:'nearest'})};li.append(text,b);list.append(li)}
}
function draw(){
 const p=parts();
 $('h2').textContent=t('分两张卡付款','Pay with two cards');$('.split-help').textContent=t('一部分安装前刷卡，一部分完工后刷卡。两张卡可以选不同银行和期数。','Charge one part before installation and the rest after completion. Each card can have its own bank and term.');
 $('.split-top label span').textContent=t('系统价钱（全额）','System price (full amount)');$('.split-top .split-check>span').textContent=t('先付 5% 订金，不刷分期','Pay a 5% deposit first, without instalment');
 $('.split-share>span').textContent=t('怎样分','How to split');
 const group=$('.split-share>div'),front=v=>100-v-(state.deposit?5:0),fixed=[30,50].includes(state.later)&&!state.own;group.replaceChildren(...[[30],[50],[0]].map(([v])=>{const on=v?fixed&&state.later===v:!fixed,b=make('button','',v?t(`前 ${front(v)}% · 后 ${v}%`,`${front(v)}% then ${v}%`):t('自己填','Custom'));b.type='button';b.setAttribute('aria-pressed',String(on));b.onclick=()=>{if(v){state.own=false;state.later=v}else{state.own=true;state.later=Number(own.value)||40}draw()};return b}));
 const line=own.parentElement;line.hidden=fixed;line.firstElementChild.textContent=t('完工后付几多 %','Percent after completion');
 const error=$('.split-error');error.hidden=!!p;error.textContent=t('请填有效的价钱，最少 RM100。','Enter a valid price of at least RM100.');price.setAttribute('aria-invalid',String(!p));
 $('.split-best h3').textContent=t('每月最低的组合','Lowest monthly combinations');$('.split-best .split-check>span').textContent=t('两张卡用不同银行','Use a different bank for each card');
 $('.split-note').textContent=t('分期越长，每月越少，手续费通常越多。每家银行的最低消费、可用额度和批准以银行为准。','A longer term lowers the monthly amount and usually costs more in fees. Minimum spending, card limit and approval are up to the bank.');
 cards(p);sum(p);choices(p);
}
price.addEventListener('input',draw);price.addEventListener('blur',()=>{const v=parseAmount(price.value);if(Number.isFinite(v))price.value=v.toLocaleString('en-MY',{maximumFractionDigits:2})});
deposit.onchange=()=>{state.deposit=deposit.checked;draw()};own.addEventListener('input',()=>{const v=Number(own.value);if(v>=1&&v<=94){state.later=v;draw()}});apart.onchange=()=>{state.apart=apart.checked;draw()};
new MutationObserver(draw).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});draw();
