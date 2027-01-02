// The price list of the quotation centre: everything in one place, every cell editable. The owner's account only.
// Opened from More, which shows the button to nobody else; the price service checks the account again on every call.
// No name, price or cost is kept in this file.
const lang=()=>document.documentElement.lang,t=(zh,en,ms=en)=>lang().startsWith('zh')?zh:lang()==='ms'?ms:en;
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n};
const GROUPS=[['panel','太阳能板','Solar panels','Panel solar'],['one','逆变器 · 单相','Inverters · single phase','Inverter · fasa tunggal'],['three','逆变器 · 三相','Inverters · three phase','Inverter · tiga fasa'],['ci','逆变器 · 工商业大型号','Inverters · commercial','Inverter · komersial'],['micro','微型逆变器','Micro inverters','Inverter mikro'],['battery','电池','Batteries','Bateri'],['fee','附加费和地区费','Surcharges','Caj tambahan'],['extra','额外项目','Extra items','Item tambahan'],['cable','AC 线（每米，超过 15 米或改装用）','AC cable (per metre, beyond 15 m or for changes)','Kabel AC (semeter, melebihi 15 m atau untuk pengubahsuaian)'],['sarawak','东马 · 砂拉越','East Malaysia · Sarawak','Malaysia Timur · Sarawak'],['sabah','东马 · 沙巴','East Malaysia · Sabah','Malaysia Timur · Sabah'],['afa','AFA','AFA']];
const NOTE={panel:['每片','each','sekeping'],battery:['每粒','each','seunit'],fee:['全归公司，没有佣金','All to the company, no commission'],extra:['RC Block 和 RSD 有佣金；其他全归公司','RC Block and RSD carry commission; the others go to the company'],cable:['全归公司。0 = 不接受这个尺寸','All to the company. 0 = size not accepted'],ci:['未含 SST；工商业卖价要再 × 1.003','Before SST; the commercial price is this × 1.003','Belum termasuk SST; harga komersial ialah harga ini × 1.003'],afa:['同事报价时的预设，自己改过的不会动','Default for colleagues; a figure they typed stays']};
let dialog,data=null,edit=null,seen=null,plan=null,busy=false,cost=false,find='';
const DAY=1798535160000,date=v=>new Date(v||DAY).toLocaleDateString('en-GB',{timeZone:'Asia/Kuala_Lumpur'}),label=b=>t(b[2],b[3]),full=b=>({sarawak:t('砂拉越 ','Sarawak '),sabah:t('沙巴 ','Sabah ')}[b[1]]||'')+label(b);
const scale=id=>id==='afa'?1e4:100,shown=(id,v)=>v==null?'':id==='afa'?(v/1e4).toFixed(4):(v/100).toLocaleString('en-MY',{minimumFractionDigits:Math.round(v)%100?2:0,maximumFractionDigits:2}),rm=(id,v)=>v==null?t('待填','To fill'):(id==='afa'?'':'RM ')+shown(id,v);
async function call(op,body={}){return parent.readSalesPrice(window,body,op)}
const say=(s,bad)=>{const p=dialog.querySelector('[role=status]');p.textContent=s;p.classList.toggle('bad',!!bad)};
const why=e=>({403:t('只有老板的账号可以看和改。','Only the owner\'s account can see and change this.'),409:t('刚刚有人改过，已重新载入，请再看一次。','It was just changed. Reloaded, please check again.'),400:t('有数字不对，没有保存。','A number is not valid. Nothing was saved.')}[e.message]||t('暂时无法连接，没有保存。','Service unavailable. Nothing was saved.'));
const blank=()=>({sell:{},cost:{}});
// Typed text to a stored figure; '' empties the cell. Throws on anything that is not a number.
function read(id,s){s=s.trim().replaceAll(',','');if(!s)return null;if(!(id==='afa'?/^-?\d(\.\d{1,4})?$/:/^\d+(\.\d{1,2})?$/).test(s))throw Error('number');const v=Math.round(Number(s)*scale(id));if(id!=='afa'&&v>1e8)throw Error('number');return v}
const count=()=>Object.keys(edit.sell).length+Object.keys(edit.cost).length;
function cell(kind,b){
 const id=b[0],was=data.units[kind][id],i=el('input'),then=shown(id,was);i.inputMode='decimal';i.autocomplete='off';i.value=edit[kind][id]??then;i.placeholder=t('待填','To fill');i.setAttribute('aria-label',full(b)+' '+(kind==='sell'?t('卖价','Price'):t('公司价','Company cost')));
 const mark=()=>i.classList.toggle('changed',id in edit[kind]);mark();
 i.onfocus=()=>i.select();i.oninput=()=>{const same=i.value.trim().replaceAll(',','')===then.replaceAll(',','');if(same)delete edit[kind][id];else edit[kind][id]=i.value;mark();bar()};
 i.onkeydown=e=>{if(e.key==='Enter'){const all=[...dialog.querySelectorAll('.price-row:not([hidden]) input')];all[all.indexOf(i)+1]?.focus()}};return i;
}
function bar(){const b=dialog.querySelector('.price-bar');if(!b)return;const n=count();b.hidden=!n;b.firstChild.textContent=t(`改了 ${n} 格`,`${n} changed`)}
function filter(){const q=find.trim().toLowerCase().replace(/[\s-]/g,'');let any=0;for(const g of dialog.querySelectorAll('.price-group')){let n=0;for(const r of g.querySelectorAll('.price-row')){const on=!q||r.dataset.w.includes(q);r.hidden=!on;n+=on}g.hidden=!n;any+=n}const e=dialog.querySelector('.price-none');if(e)e.hidden=!!any}
function draw(){
 dialog.querySelector('h2').textContent=t('价钱表','Price list');dialog.querySelector('header button').textContent=t('关闭','Close');const host=dialog.querySelector('[data-body]');host.replaceChildren();if(!data)return;if(seen)return check(host);
 const u=data.units,top=el('div',null,'price-top'),s=el('input'),sw=el('label',null,'price-switch'),box=el('input'),go=el('nav');
 s.type='search';s.value=find;s.placeholder=t('搜索型号，例如 MG10、SG50','Search a model, e.g. MG10, SG50','Cari model, contoh MG10, SG50');s.setAttribute('aria-label',t('搜索','Search'));s.oninput=()=>{find=s.value;filter()};
 box.type='checkbox';box.checked=cost;box.onchange=()=>{cost=box.checked;draw()};sw.append(box,el('span',t('也看公司价和佣金','Show company cost and commission')));
 const groups=GROUPS.filter(g=>data.book.some(b=>b[1]===g[0]));for(const g of groups){const b=el('button',t(g[1].replace(/（.*/,''),g[2].replace(/ \(.*/,'')));b.type='button';b.onclick=()=>{if(find){find=s.value='';filter()}dialog.querySelector('#pg-'+g[0]).scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'})};go.append(b)}
 top.append(s,go);host.append(el('p',t('直接点价钱就可以改，全部单位 RM。空着的写「待填」。','Tap a price to change it, all in RM. Empty cells say "To fill".')+' '+t('最后更新 ','Last updated ')+date(u.at)),top,sw);shareRow(sw);
 for(const g of groups){
  const sec=el('section',null,'price-group');sec.id='pg-'+g[0];const h=el('h3',t(g[1],g[2]));sec.append(h);if(NOTE[g[0]])sec.append(el('p',t(...NOTE[g[0]])));
  for(const b of data.book.filter(b=>b[1]===g[0])){
   const id=b[0],r=el('div',null,'price-row'+(cost?' with-cost':'')),n=el('div',null,'price-name'),w=u.when[id]||[],known=data.costed.includes(id);r.dataset.w=(b[2]+b[3]+id).toLowerCase().replace(/[\s-]/g,'');
   n.append(el('b',label(b)));if(b[4]!=='no')n.append(el('small',t('更新 ','Updated ')+date(Math.max(w[0]||0,w[1]||0))));if(u.pend.includes(id))n.append(el('small',t('公司价待确认','Company cost to be confirmed'),'wait'));r.append(n);
   if(b[4]==='no')r.append(el('span',t('不能报价','Cannot be quoted'),'price-no'));else{
    if(cost){const c=el('div',null,'price-cost');c.append(cell('sell',b),el('small',t('卖价','Price')));r.append(c)}else r.append(cell('sell',b));
    if(cost){if(known){const c=el('div',null,'price-cost'),gap=u.sell[id]!=null&&u.cost[id]!=null?u.sell[id]-u.cost[id]:null;c.append(cell('cost',b),el('small',gap==null?t('公司价待填','Cost to fill'):t('公司价 · 佣金 ','Cost · commission ')+rm(id,gap)));r.append(c)}else r.append(el('small',id==='afa'?'':t('全归公司','All to the company'),'price-all249'))}}
   sec.append(r)}
  host.append(sec)}
 const none=el('p',t('找不到这个型号。','No such model.'),'price-none');none.hidden=true;host.append(none);
 const back=el('button',t('退回上一版','Go back one version'));back.type='button';back.disabled=!data.before;back.onclick=()=>review(true);host.append(back);
 const foot=el('div',null,'price-bar'),look=el('button',t('看改了什么','Review changes'),'gold'),undo=el('button',t('取消','Discard'));look.type=undo.type='button';look.onclick=()=>review(false);undo.onclick=()=>{edit=blank();say('');draw()};foot.append(el('b',''),undo,look);host.append(foot);filter();bar();
}
async function review(back){
 if(busy)return;const body={rev:data.units.rev};
 if(back)body.back=true;else{let at='';try{for(const kind of ['sell','cost']){body[kind]={};for(const [k,v] of Object.entries(edit[kind])){at=k;body[kind][k]=read(k,v)}}}catch{return say(full(data.book.find(b=>b[0]===at))+t('：数字不对，只能填数字，最多两位小数。',': not a valid number, digits only, up to 2 decimals.'),true)}}
 busy=true;say(t('计算中…','Calculating…'));
 try{const r=await call('units-preview',body);if(r.low.length)say(t(`卖价太低：${r.low.map(name).join('、')} 低过公司价 ÷ 0.95。公司价也降了的话，请一起填。`,`Price too low: ${r.low.map(name).join(', ')} is under the company cost ÷ 0.95. If the cost dropped too, fill it in.`),true);else{plan=body;seen=r;say('');draw();dialog.scrollTop=0}}
 catch(e){if(e.message==='400')say(t('有数字不对：常用的板、逆变器、电池和附加费不能空着。','A number is not valid: the panels, inverters, batteries and surcharges in use cannot be empty.'),true);else{await reload(e);say(why(e),true)}}busy=false;
}
const name=k=>full(data.book.find(b=>b[0]===k));
async function reload(e){if(e.message==='409')try{data=await call('units');edit=blank();seen=null;draw()}catch{}}
function check(host){
 const a=data.units,b=seen.units,table=el('table'),row=(tag,...c)=>{const r=el('tr');c.forEach((x,n)=>r.append(el(tag,x,n?'money'+(n===c.length-1&&tag==='td'?' new':''):'')));return r};
 host.append(el('h3',t('改了这些','These change')));table.append(row('th','',t('现在','Now'),t('改成','New')));let any=false;
 for(const x of data.book)for(const [kind,w] of [['sell',''],['cost',t(' · 公司价',' · company cost')]]){const id=x[0];if(id in a[kind]&&a[kind][id]!==b[kind][id]&&!(kind==='cost'&&shown(id,a.cost[id])===shown(id,b.cost[id]))){any=true;table.append(row('td',full(x)+w,rm(id,a[kind][id]),rm(id,b[kind][id])))}}
 host.append(any?table:el('p',t('价钱没变，只是确认公司价。','No figure changes; this only confirms the company cost.')));
 if(b.pend.length){const f=el('div',null,'price-same');f.append(el('p',t('下面几样改了卖价，公司价有没有跟着变？没打勾的，用到它的方案，佣金和最低价会写「待确认」。','The price of these changed. Did the company cost change too? Without a tick, commission and lowest price say "to be confirmed".')));for(const k of b.pend){const l=el('label',null,'price-switch'),c=el('input');c.type='checkbox';c.value=k;l.append(c,el('span',name(k)+t('：公司价没变，还是 ',': company cost is still ')+rm(k,b.cost[k])));f.append(l)}host.append(f)}
 if(seen.next.length){host.append(el('h3',t('常用配置的总价','Totals of common systems')));const list=el('table');list.append(row('th','',t('现在','Now'),t('改成','New')));
  seen.next.forEach((x,n)=>list.append(row('td',(x.phase===1?t('单相','Single phase'):t('三相','Three phase'))+` · ${x.n}`+t(' 片',' panels')+(x.q?' · '+x.q+t(' 粒 ',' × ')+(x.battery==='genix'?'GenixGreen':'Dyness'):t(' · 无电池',' · no battery'))+' · '+name(x.device)+(x.r?` · ${x.r} RC Block`:'')+(x.s?` · ${x.s} RSD`:''),rm('',seen.old[n].standard),rm('',x.standard))));host.append(list)}
 host.append(el('p',t('确认后，同事最慢一分钟内用新价。已经保存的报价不会变。','After you confirm, colleagues get the new prices within a minute. Saved quotations do not change.')));
 const acts=el('div',null,'actions'),yes=el('button',t('确认，开始用新价','Confirm and use the new prices'),'gold'),no=el('button',t('返回修改','Go back'));yes.type=no.type='button';no.onclick=()=>{seen=null;say('');draw()};
 yes.onclick=async()=>{if(busy)return;busy=true;yes.disabled=no.disabled=true;say(t('保存中…','Saving…'));const same=[...host.querySelectorAll('.price-same input:checked')].map(c=>c.value);try{const r=await call('units-change',{...plan,...(same.length?{same}:{})});if(!r.book||r.low?.length)throw Error('400');data=r;edit=blank();seen=null;draw();dialog.scrollTop=0;say(t('已保存，新价开始用了。','Saved. The new prices are in use.'))}catch(e){seen=null;await reload(e);draw();say(why(e),true)}busy=false};acts.append(yes,no);host.append(acts);
}
// The colleagues' board: the same list, prices only, nothing to change. Closed until the owner opens it.
let board=null;
function drawBoard(){
 const d=board;if(!d?.data)return;const host=d.box.querySelector('[data-body]');host.replaceChildren();d.box.querySelector('h2').textContent=t('价钱参考','Price reference','Rujukan harga');d.box.querySelector('header button').textContent=t('关闭','Close','Tutup');
 const s=el('input'),top=el('div',null,'price-top'),go=el('nav');s.type='search';s.value=d.find;s.placeholder=t('搜索型号，例如 MG10、SG50','Search a model, e.g. MG10, SG50','Cari model, contoh MG10, SG50');s.setAttribute('aria-label',t('搜索','Search','Cari'));
 const sift=()=>{const q=d.find.trim().toLowerCase().replace(/[\s-]/g,'');let any=0;for(const g of host.querySelectorAll('.price-group')){let n=0;for(const r of g.querySelectorAll('.price-row')){r.hidden=!!q&&!r.dataset.w.includes(q);n+=!r.hidden}g.hidden=!n;any+=n}none.hidden=!!any};
 s.oninput=()=>{d.find=s.value;sift()};top.append(s,go);
 host.append(el('p',t('仅供参考 · 更改功能后续会开放。最后价钱以系统算出的报价单为准。','For reference only · Editing will open later. The quotation from the system decides the final price.','Untuk rujukan sahaja · Pengubahan akan dibuka kemudian. Harga akhir ikut sebut harga daripada sistem.'),'price-ref'),el('p',t('单位 RM · 最后更新 ','In RM · last updated ','Dalam RM · kemas kini terakhir ')+date(d.data.at)),top);
 for(const g of GROUPS){const items=d.data.list.filter(x=>x.group===g[0]);if(!items.length)continue;const sec=el('section',null,'price-group');sec.append(el('h3',t(g[1],g[2],g[3])));const w=el('button',t(g[1].replace(/（.*/,''),g[2].replace(/ \(.*/,''),g[3]?.replace(/ \(.*/,'')));w.type='button';w.onclick=()=>{if(d.find){d.find=s.value='';sift()}sec.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'})};go.append(w);
  if({panel:1,battery:1,ci:1,cable:1}[g[0]])sec.append(el('p',g[0]==='cable'?t('0 = 不接受这个尺寸','0 = size not accepted','0 = saiz tidak diterima'):t(...NOTE[g[0]])));
  for(const x of items){const r=el('div',null,'price-row'),n=el('div',null,'price-name');r.dataset.w=(x.zh+x.en).toLowerCase().replace(/[\s-]/g,'');n.append(el('b',t(x.zh,x.en)),el('small',x.no?'':t('更新 ','Updated ','Dikemas kini ')+date(x.at)));r.append(n,el('span',x.no?t('不能报价','Cannot be quoted','Tidak boleh disebut harga'):x.price==null?t('待定','To be set','Belum ditetapkan'):shown('',x.price),x.no||x.price==null?'price-no':'price-fixed'));sec.append(r)}host.append(sec)}
 const none=el('p',t('找不到这个型号。','No such model.','Model tidak dijumpai.'),'price-none');host.append(none);sift();
}
export async function openBoard(){
 const box=el('dialog');box.id='pricesDialog';style();const h=el('header'),c=el('button',t('关闭','Close','Tutup')),p=el('p');p.setAttribute('role','status');c.type='button';c.onclick=()=>box.close();h.append(el('h2',t('价钱参考','Price reference','Rujukan harga')),c);const b=el('div');b.dataset.body='';box.append(h,p,b);document.body.append(box);
 const mine={box,data:null,find:''};board=mine;const name=parent.spowerApprovedName,off=()=>{if(parent.spowerApprovedName!==name)box.close()};parent.document.addEventListener('spower-approved-name',off);box.onclose=()=>{parent.document.removeEventListener('spower-approved-name',off);if(board===mine)board=null;box.remove()};
 box.showModal();p.textContent=t('载入中…','Loading…','Memuatkan…');try{const d=await parent.readSalesPrice(window,{},'board');if(board!==mine)return;if(!d.list){p.textContent=t('价钱参考还没开放。','The price reference is not open yet.','Rujukan harga belum dibuka.');return}mine.data=d;p.textContent='';drawBoard()}catch{if(board===mine)p.textContent=t('暂时无法连接，请稍后再试。','Service unavailable. Try again later.','Perkhidmatan tidak tersedia. Cuba lagi nanti.')}
}
new MutationObserver(drawBoard).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
// The owner's switch for it, shown under the list's own controls.
async function shareRow(at){
 const row=el('div',null,'price-share'),text=el('span',t('同事版（只能看，写明仅供参考）','Colleagues\' version (view only, for reference)')),state=el('b','…'),look=el('button',t('看同事版','Preview')),turn=el('button','');look.type=turn.type='button';turn.disabled=true;row.append(text,state,look,turn);at.after(row);look.onclick=()=>openBoard();let open=shareRow.open;
 const show=()=>{state.textContent=open?t('已开放','Open'):t('没开放','Closed');turn.textContent=open?t('关掉','Close it'):t('开放给同事','Open to colleagues');turn.disabled=false};if(open===undefined)try{open=shareRow.open=(await call('board')).open}catch{state.textContent='—';return}show();
 let sure=false;turn.onclick=async()=>{if(!open&&!sure){sure=true;turn.textContent=t('确定开放？再按一次','Sure? Press again');setTimeout(()=>{if(sure){sure=false;show()}},5000);return}sure=false;turn.disabled=true;try{open=shareRow.open=(await call('board-open',{open:!open})).open;say(open?t('已开放，同事在「更多」会看到「价钱参考」。','Open. Colleagues find it under More.'):t('已关掉，同事看不到了。','Closed. Colleagues no longer see it.'))}catch(e){say(why(e),true)}show()};
}
let styled=false;function style(){if(styled)return;styled=true;const css=el('link');css.rel='stylesheet';css.href='prices.css?v=1';document.head.append(css)}
const clear=()=>{shareRow.open=undefined;data=edit=seen=plan=null;find='';cost=false;dialog.querySelector('[data-body]').replaceChildren()};
export const isOwner=()=>{try{return window!==top&&parent.spowerOwner===true&&typeof parent.readSalesPrice==='function'}catch{return false}};
export async function openPrices(){
 if(!isOwner())return;
 if(!dialog){dialog=el('dialog');dialog.id='pricesDialog';style();const h=el('header'),c=el('button');c.type='button';c.onclick=()=>{if(edit&&count()&&!dialog.dataset.leave){dialog.dataset.leave='1';say(t('还有没保存的改动。再按一次「关闭」就不要了。','There are unsaved changes. Press Close again to drop them.'),true);return}clear();dialog.close()};h.append(el('h2'),c);const s=el('p');s.setAttribute('role','status');const b=el('div');b.dataset.body='';dialog.append(h,s,b);document.body.append(dialog);
  dialog.addEventListener('close',()=>{if(!dialog.open)clear()});parent.document.addEventListener('spower-approved-name',()=>{if(!isOwner()&&dialog.open){clear();dialog.close()}});new MutationObserver(()=>{if(dialog.open&&data){say('');draw()}}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})}
 delete dialog.dataset.leave;data=seen=null;edit=blank();draw();dialog.showModal();say(t('载入中…','Loading…'));try{const d=await call('units');if(!dialog.open)return;data=d;draw();say('')}catch(e){say(why(e),true)}
}
