import {scene,calm} from './quote-scene.mjs?v=1';
// The quotation screen: customer entry on the left, plans on the right (one column on a phone).
// It only moves and dresses the controls app.js made. Every choice still goes through those controls,
// so calculation, saving, syncing and hand-over are untouched. Removing this file and quote-ui.css restores the old screen.
import {deviceOf,money,monthly,rate60,lent,list,KINDS,kindName,tablePrice,loadFees,extraLines,powersOf,limitOf,peak,hours,lasts,lastWord,clock,noText,cccOf,cccText,smallOf,smallText,panelText,mayCompare,askOf,sideBySide,oldRule} from './price-ui.mjs?v=262';
const app=document.getElementById('quote-app'),root=document.documentElement;
const say=(zh,en,ms)=>root.lang==='ms'?ms:root.lang.startsWith('en')?en:zh;
const whole=v=>'RM'+Math.round(v).toLocaleString('en-MY');
const rm=v=>money(v,n=>'RM'+Math.round(n).toLocaleString('en-MY')).replace('RM ','RM');
const el=(tag,cls,text)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(text!=null)x.textContent=text;return x};
const put=(node,text)=>{if(node&&node.textContent!==text)node.textContent=text};
const $=(s,from=app)=>from.querySelector(s);
root.dataset.q5='';
const wide=()=>{try{return parent.innerWidth}catch{return innerWidth}};
const desk=matchMedia('(min-width:1000px)');
const open={who:desk.matches||wide()>=1000,more:false,extra:false,detail:desk.matches,hours:false};let last=null,look=1;

function fold(key,cls){
 const d=el('details','q5-fold '+cls),s=el('summary');s.append(el('b'),el('span'));d.append(s);d.open=open[key];d.ontoggle=()=>{open[key]=d.open};return d;
}
function group(more,key,...nodes){const g=el('div','q5-group');g.dataset.g=key;g.append(el('h3'),...nodes.filter(Boolean));more.append(g);return g}

function layout(){
 const work=$('.workspace'),card=work&&$(':scope>.input-card',work),go=card&&$('.primary-action',card);
 if(!go||!$('#rebate-enabled',card))return;
 // The payment version (Beta) may be added after the first pass.
 const pay=$('#payment-version',work),slot=$('.q5-pay',card);
 if(slot&&pay&&pay.parentElement!==slot){slot.append(pay);slot.hidden=false}
 if(card.dataset.q5)return;card.dataset.q5='1';
 const box=id=>$('#'+id,card)?.closest('label,fieldset'),rows=card.querySelectorAll('.choice-row'),[phase,tongue]=rows[0].querySelectorAll('fieldset');
 const key=el('div','q5-key'),who=fold('who','q5-who'),more=fold('more','q5-more');
 const bill=$('.bill-field',card),brand=$('.brand-picker',card),cell=$('.book249',card),afa=$('.version-picker',work);
 key.append(bill,box('area'),phase,brand,cell);
 const people=el('div','q5-people');people.append(box('name'),box('phone'),box('address'),tongue);who.append(people);
 const mode=$('.system-mode-picker',card);
 group(more,'system',mode,el('label','q5-second'));
 group(more,'price',box('sales-promotion'),$('.rebate-option',card),$('#payback-choice',card),$('#markup',card).closest('label'));
 group(more,'extra',el('div','q5-extras'));
 group(more,'usage',$('.usage-ratio-field',card),afa,$('.beta-validation-note',work));
 const payBox=group(more,'pay');payBox.classList.add('q5-pay');payBox.hidden=!pay;if(pay)payBox.append(pay);
 const again=el('button','q5-again');again.type='button';again.onclick=async()=>(await import('./input-tour.mjs?v=1')).startTour(true);
 group(more,'notes',$('#quotation-notes',card),again);
 const head=el('h2','q5-title');
 card.replaceChildren(head,key,go,who,more);
 $(':scope>.v4-assumptions',work)?.remove();
}

const chosen=s=>{const e=$(s);return e?.tagName==='SELECT'?e.selectedOptions[0]?.textContent.trim():e?.value.trim()};
function words(){
 const card=$('.input-card[data-q5]');if(!card)return;
 put($('.q5-title'),say('顾客用电','Customer usage','Penggunaan pelanggan'));
 put($('.brand-picker legend'),say('逆变器品牌','Inverter brand','Jenama inverter'));
 if(desk.matches)for(const b of app.querySelectorAll('.brand-picker button')){if(!b.title)b.title=b.textContent.trim();put(b,b.title.split(' ')[0])}
 for(const [id,x] of [['name','Mr. Tan'],['phone','012-345 6789'],['address','Alor Setar, Kedah']]){const e=$('#'+id),w=say('例如：','e.g. ','cth. ')+x;if(e&&e.placeholder!==w)e.placeholder=w}
 const who=$('.q5-who>summary'),more=$('.q5-more>summary');
 put(who.children[0],say('顾客资料','Customer','Pelanggan'));put(who.children[1],chosen('#name')||say('还没填','Not filled in','Belum diisi'));
 put(more.children[0],say('更多设置','More settings','Tetapan lain'));put($('.q5-again'),say('再看一次填写教学','Show the form guide again','Lihat semula panduan borang'));
 // The closed section always says what is set inside it.
 const manual=$('[data-mode=manual]')?.classList.contains('selected'),parts=[manual?say(`${chosen('#count')} 片`,`${chosen('#count')} panels`,`${chosen('#count')} panel`):say('自动片数','Auto panels','Panel automatik')];
 if($('#device')&&$('#device').value!=='auto')parts.push(chosen('#device').split(' · ')[0]);
 const day=Math.round(Number($('#dayShare')?.value)*100);parts.push(say(`白天用电 ${day}%`,`${day}% daytime`,`Siang ${day}%`));
 if(Number($('#markup')?.value)>0)parts.push(say('加价 ','Mark-up ','Tambahan ')+rm(Number($('#markup').value)));
 if($('#sales-promotion')&&$('#sales-promotion').value!=='none')parts.push(chosen('#sales-promotion'));
 parts.push($('#rebate-enabled')?.checked?say('扣回扣','With rebate','Dengan rebat'):say('不扣回扣','No rebate','Tanpa rebat'));
 second();extras();
 const own=lent()?.get(),count=list(own?.extras).length;if(own?.device2)parts.push(say('两台逆变器','Two inverters','Dua inverter'));if(count)parts.push(say(`附加 ${count} 项`,`${count} extra${count>1?'s':''}`,`${count} tambahan`));
 if($('#quote-afa-mode')?.value==='manual')parts.push('AFA '+$('#quote-afa').value);
 put(more.children[1],parts.join(' · '));
 const afa=$('.quote-afa-field>strong');if(afa&&root.lang==='ms'){put(afa,'AFA untuk sebut harga ini (RM/kWh)');put($('.quote-afa-field>small'),'Ikut bil pelanggan; 3.61 sen = RM0.0361.')}
 const titles={system:say('太阳板和逆变器','Panels and inverter','Panel dan inverter'),usage:say('用电和 AFA','Usage and AFA','Penggunaan dan AFA'),price:say('价钱','Price','Harga'),extra:say('附加收费','Extra charges','Caj tambahan'),pay:say('付款条件','Payment terms','Syarat bayaran'),notes:say('报价单备注','Notes on the quotation','Nota sebut harga')};
 for(const g of app.querySelectorAll('.q5-group'))put(g.firstElementChild,titles[g.dataset.g]);
 if(desk.matches&&!$('.q5-who').open)$('.q5-who').open=true;
 const go=$('.primary-action');put(go,say('计算方案','Calculate plans','Kira pelan'));
}

// Second inverter of the same phase and brand.
function second(){
 const box=$('.q5-second'),h=lent();if(!box||!h)return;const l=h.get(),key=[root.lang,l.phase,l.brand,l.device2||'',l.panelW||''].join();if(box.dataset.key===key)return;box.dataset.key=key;
 const pick=el('select');pick.id='device2';pick.add(new Option(say('不加','None','Tiada'),''));
 for(const [k,d] of Object.entries(h.devices))if(d.phase===l.phase&&(l.phase===1||d.brand===l.brand))pick.add(new Option(`${d.power} kWac · ${d.brand} · ${say(`多 ${limitOf([d.power],l.panelW)} 片`,`+${limitOf([d.power],l.panelW)} panels`,`+${limitOf([d.power],l.panelW)} panel`)}`,k));
 pick.value=l.device2||'';pick.onchange=e=>{e.stopPropagation();h.change({device2:pick.value,sale249:null},!!last)};
 box.replaceChildren(document.createTextNode(say('第二台逆变器','Second inverter','Inverter kedua')),pick);
}
const unitWord={cable:['米','m','m'],ct:['米','m','m'],dc:['米','m','m'],sky:['次','times','kali'],rc:['个','pcs','unit'],rsd:['个','pcs','unit'],own:['个','units','unit']};
// Extra charges: what, how many, included or charged, and for which plans.
function extras(){
 const box=$('.q5-extras'),h=lent();if(!box||!h)return;
 const l=h.get(),items=list(l.extras),q=last?.isConnected?last.quoteResult:null,powers=q?.table?q.plans.map(p=>powersOf(p.device)):null,key=JSON.stringify([root.lang,l.extras||'',l.phase,l.device2||'',powers,!!extras.ready]);
 if(box.dataset.key===key)return;if(box.contains(document.activeElement)&&/INPUT/.test(document.activeElement.tagName)&&!extras.force)return;extras.force=false;box.dataset.key=key;
 if(items.length&&!extras.ready){extras.ready=true;loadFees().then(()=>{box.dataset.key='';soon()})}
 const save=next=>{extras.force=true;h.change({extras:next.length?JSON.stringify(next):''},!!last)},edit=(n,patch)=>save(items.map((x,i)=>i===n?{...x,...patch}:x));
 const seg=(label,choices,now,fn)=>{const g=el('div','segmented');g.setAttribute('role','group');g.setAttribute('aria-label',label);for(const [v,w] of choices){const b=el('button',v===now?'selected':'',w);b.type='button';b.setAttribute('aria-pressed',String(v===now));b.onclick=e=>{e.stopPropagation();if(v!==now)fn(v)};g.append(b)}return g};
 const field=(label,value,hint,fn,type='number')=>{const w=el('label'),i=el('input');w.append(label,i);i.type=type;if(type==='number'){i.min='0';i.step='any';i.inputMode='decimal'}i.value=value??'';i.placeholder=hint||'';for(const t of ['change','input'])i.addEventListener(t,e=>{e.stopPropagation();if(t==='change')fn(i.value.trim())});return w};
 const cards=items.map((x,n)=>{
  const c=el('div','q5-item'),top=el('div','q5-item-top'),off=el('button','','×');off.type='button';off.setAttribute('aria-label',say('删除','Remove','Buang'));off.onclick=e=>{e.stopPropagation();save(items.filter((_,i)=>i!==n))};top.append(el('b','',kindName(x.k)),off);c.append(top);
  if(x.k==='own')c.append(field(say('名称','Name','Nama'),x.name,'',v=>edit(n,{name:v.slice(0,60)}),'text'));
  if(x.k==='cable')c.append(seg(say('粗细','Size','Saiz'),[[10,'10mm²'],[16,'16mm²']],x.size===16?16:10,v=>edit(n,{size:v})),el('small','',say('只填超过 15 米的部分。ATS 改装屋外要用的线也算在这里，不用另外加。','Enter only the length beyond 15 m. Cable for moving the ATS outside is counted here too.','Isi panjang melebihi 15 m sahaja. Kabel untuk pindah ATS ke luar juga dikira di sini.')));
  const row=el('div','q5-item-row'),word=say(...unitWord[x.k]);
  row.append(field(say('数量（','Quantity (','Kuantiti (')+word+say('）',')',')'),x.qty,x.k==='rsd'?say('自动','Auto','Auto')+(q?' '+Math.ceil(q.count/2):''):'',v=>edit(n,{qty:v===''?null:Number(v)})));
  c.append(seg(say('收费方式','Charge','Caj'),[[true,say('包含','Included','Termasuk')],[false,say('收费','Charged','Dicaj')]],!!x.inc,v=>edit(n,{inc:v})),row);
  if(!x.inc){
   const seen=(powers||[]).filter((_,i)=>!x.plans||x.plans.includes(i)).map(p=>tablePrice(x,l.phase,p)),fixed=x.k==='cable'?(l.device2?[]:seen):[tablePrice(x,l.phase,[])],rate=[...new Set(fixed.filter(v=>v.unit).map(v=>v.unit))],shut=fixed.some(v=>v.refused);
   if(x.k==='cable'&&!l.device2&&!powers||rate.length||shut){const p=el('p','q5-rate');p.append(el('span','',say('每','Per ','Setiap ')+word),el('b','',shut?say('这个逆变器不接受 10mm²','10mm² not accepted','10mm² tidak diterima'):rate.length?rate.map(rm100).join(' / '):say('照公司收费表','Company table','Jadual syarikat')));row.append(p)}
   else row.append(field(say(`每${word}单价 RM`,`RM per ${word}`,`RM setiap ${word}`),x.unit,'',v=>edit(n,{unit:v===''?null:Number(v)})));
  }
  const all=!x.plans,who=el('div','q5-plans');who.append(el('span','',say('用在','Applies to','Untuk')));
  for(const [v,w] of [['all',say('全部方案','All plans','Semua pelan')],...[0,1,2,3,4].map(i=>[i,i?say(`${i} 电池`,`${i} batt.`,`${i} bateri`):say('无电池','No batt.','Tanpa')])]){const on=v==='all'?all:!all&&x.plans.includes(v),b=el('button',on?'selected':'',w);b.type='button';b.setAttribute('aria-pressed',String(on));b.onclick=e=>{e.stopPropagation();if(v==='all')return edit(n,{plans:null});const next=on?x.plans.filter(i=>i!==v):[...(x.plans||[]),v].sort();edit(n,{plans:next.length&&next.length<5?next:null})};who.append(b)}
  c.append(who);return c;
 });
 const add=el('div','q5-add');for(const k of KINDS){if(k!=='own'&&k!=='cable'&&items.some(x=>x.k===k)||k==='cable'&&items.filter(x=>x.k===k).length>1)continue;const b=el('button','','＋ '+kindName(k));b.type='button';b.onclick=e=>{e.stopPropagation();save([...items,{k,qty:null,inc:false,...(k==='cable'?{size:16}:{})}])};add.append(b)}
 const total=(q?.table?.extra||[]).filter((_,i)=>q.input.plans.includes(i));
 box.replaceChildren(...cards,add,...(items.length?[el('small','',say('选「收费」的会加进价钱；选「包含」的只写在报价单上。','Charged items are added to the price. Included items are only listed on the quotation.','Item dicaj ditambah pada harga. Item termasuk hanya disenaraikan.'))]:[]));
}
const rm100=c=>'RM'+(c/100).toLocaleString('en-MY');

const name=(i,cell)=>i?say(`${i} 粒电池`,`${i} ${i>1?'batteries':'battery'}`,`${i} bateri`):say('不装电池','No battery','Tanpa bateri');
function fire(node,type){node.dispatchEvent(new Event(type,{bubbles:true}))}
function panels(n){
 const manual=$('[data-mode=manual]');if(!manual.classList.contains('selected'))manual.click();
 const input=$('#count');input.value=String(n);fire(input,'input');fire(input,'change');$('.primary-action').click();
}
function result(){
 const slot=$('#results-slot'),work=$('.workspace');if(!slot||!work)return;
 const node=[...slot.children].find(n=>n.quoteResult),state=node?'ready':slot.firstElementChild?'empty':'none';
 // Keep the height while a new result is on its way: in Safari the page used to shrink under the finger and the press was lost.
 if(node){slot.style.minHeight='';last=node}
 else if(last){slot.style.minHeight=(last.q5Height||420)+'px'}
 if(work.dataset.q5State!==state)work.dataset.q5State=state;
 const empty=$('.empty-result',slot);
 if(empty&&last&&!empty.dataset.q5){
  empty.dataset.q5='1';const h=$('h2',empty)?.textContent||'';
  if(/报价结果会显示在这里|will appear here|akan dipaparkan/i.test(h)){put($('h2',empty),say('资料改了','Details changed','Maklumat berubah'));put($('p',empty),say('再按一次“计算方案”，就会更新价钱。','Press Calculate plans again to update the prices.','Tekan Kira pelan sekali lagi untuk kemas kini harga.'))}
 }
 if(!node)return;
 const q=node.quoteResult;
 if(!node.dataset.q5){
  node.dataset.q5='1';
  const sum=el('header','q5-sum'),size=el('div','q5-size'),less=el('button','q5-step','−'),more=el('button','q5-step','+'),count=el('strong'),meta=el('p');
  less.type=more.type='button';less.onclick=e=>{e.stopPropagation();panels(node.quoteResult.count-(node.quoteResult.input.device==='micro'?2:1))};more.onclick=e=>{e.stopPropagation();panels(node.quoteResult.count+(node.quoteResult.input.device==='micro'?2:1))};
  size.append(less,count,more);sum.append(size,meta);node.prepend(sum);
  if('qty' in(q.table||{})||q.version!=='v249')less.hidden=more.hidden=true;
  const detail=fold('detail','q5-detail');const strip=$('.system-strip',node),text=$('.result-heading>div:first-child>p',node);if(strip)detail.append(strip);if(text)detail.append(text);node.append(detail);
 }
 const least=q.input.phase===3&&q.input.brand==='Sungrow'?16:1,[less,count,more]=$('.q5-size',node).children;
 {const s=q.input.device==='micro'?1:0;less.disabled=q.count-s<=least;more.disabled=q.count+s>=60}less.setAttribute('aria-label',say('少一片','One panel less','Kurang satu panel'));more.setAttribute('aria-label',say('多一片','One panel more','Tambah satu panel'));
 put(count,panelText(q));
 put($('.q5-sum>p',node),[noText(q.input)?say('编号 ','No. ','No. ')+noText(q.input):'',say('每月发电约 ','About ','Kira-kira ')+Math.round(q.monthlyGeneration).toLocaleString('en-MY')+say(' 度',' kWh a month',' kWh sebulan'),q.input.phase===1?say('单相','Single phase','Fasa tunggal'):say('三相','Three phase','Tiga fasa'),{v249:'V24.9',v244:'V24.4',v242:'V24.2',v243:'V24.3',reference:'V23.8'}[q.version],q.table?.better?(q.table.better.kind==='cheaper'?say(`改 ${q.table.better.count} 片反而更便宜`,`${q.table.better.count} panels would cost less`,`${q.table.better.count} panel lebih murah`):say(`改 ${q.table.better.count} 片只多一点点`,`${q.table.better.count} panels cost only a little more`,`${q.table.better.count} panel hanya lebih sedikit`)):q.table?.moved?say(`已多加 1 片，比 ${q.table.moved.from} 片更划算`,`1 panel added: better value than ${q.table.moved.from}`,`Tambah 1 panel: lebih berbaloi daripada ${q.table.moved.from}`):''].filter(Boolean).join(' · '));
 const d=$('.q5-detail>summary',node);put(d.children[0],say('系统细节','System details','Butiran sistem'));put(d.children[1],say(`建议 ${q.suggested.toFixed(1)} 片 · 每天多出 ${q.extra.toFixed(1)} 度`,`Suggested ${q.suggested.toFixed(1)} panels · ${q.extra.toFixed(1)} kWh spare a day`,`Cadangan ${q.suggested.toFixed(1)} panel · lebihan ${q.extra.toFixed(1)} kWh sehari`));
 for(const card of node.querySelectorAll('.plan-card'))plan(card,node,q);
 ask(node,q);before(node,q);nights(node,q);extra(node);actions(node);later(node);
 requestAnimationFrame(()=>{if(node.isConnected)node.q5Height=node.offsetHeight});
}
function plan(card,node,q){
 const i=Number(card.dataset.plan),p=q.plans[i];if(!p)return;
 const picks=q.input.plans.includes(i),best=q.input.recommendedPlan!=null&&q.input.recommendedPlan!==''&&Number(q.input.recommendedPlan)===i,toggle=node.querySelector(`[data-plan-toggle="${i}"]`),stars=$('#recommended-plan',node);
 let face=card.querySelector('.q5-face');
 if(!face){
  face=el('div','q5-face');
  const top=el('div','q5-top'),tick=el('button','q5-tick'),star=el('button','q5-star');tick.type=star.type='button';
  tick.append(el('i'),el('b'));tick.onclick=e=>{e.stopPropagation();node.querySelector(`[data-plan-toggle="${i}"]`)?.click()};
  star.onclick=e=>{e.stopPropagation();const now=$('#recommended-plan',node),on=star.getAttribute('aria-pressed')==='true';if(!now)return;now.value=on?'':String(i);fire(now,'change')};
  top.append(tick,star);
  const bar=el('div','q5-bar');bar.append(el('i'));
  const save=el('p','q5-save');save.append(el('b','q5-m'),el('span'));
  face.append(top,el('strong','q5-price'),el('p','q5-first'),bar,el('p','q5-bill'),save,el('p','q5-epp'),el('p','q5-more249'),el('p','q5-ccc'),el('p','q5-last'),el('p','q5-panels'),el('p','q5-inv'),el('p','q5-limit'));card.prepend(face);
 }
 card.classList.toggle('q5-zh',root.lang.startsWith('zh'));card.classList.toggle('q5-on',picks);card.classList.toggle('q5-best',best);
 const [tick,star]=face.querySelector('.q5-top').children;
 tick.setAttribute('aria-pressed',String(picks));tick.disabled=!toggle;tick.title=say('放进 PDF','Include in the PDF','Masukkan dalam PDF');put(tick.lastChild,name(i));
 star.setAttribute('aria-pressed',String(best));star.hidden=!stars||(!picks&&!best)||!p.available;put(star,best?say('★ 推荐','★ Recommended','★ Disyorkan'):say('☆ 设为推荐','☆ Recommend','☆ Syorkan'));
 put(face.querySelector('.q5-price'),rm(p.final));
 const cut=p.original-p.final>1,first=face.querySelector('.q5-first');first.hidden=!cut;put(first,say(`先付 ${rm(p.original)}，回扣 ${rm(p.original-p.final)}`,`Pay ${rm(p.original)} first, ${rm(p.original-p.final)} rebate`,`Bayar ${rm(p.original)} dahulu, rebat ${rm(p.original-p.final)}`));
 const bill=q.input.bill,left=p.available?Math.max(0,p.after)/bill:1;face.querySelector('.q5-bar>i').style.width=Math.max(2,Math.min(100,left*100)).toFixed(1)+'%';
 put(face.querySelector('.q5-bill'),p.available?say(`电费 ${whole(bill)} → ${whole(p.after)}`,`Bill ${whole(bill)} → ${whole(p.after)}`,`Bil ${whole(bill)} → ${whole(p.after)}`):say('这个组合算不出节省','No saving result for this system','Tiada hasil penjimatan'));
 const [amount,rest]=face.querySelector('.q5-save').children;put(amount,p.available?say('每月省 ','Save ','Jimat ')+whole(p.saving):'—');put(rest,p.payback!=null?(q.table?.net?say(`扣回扣后 ${p.payback.toFixed(1)} 年回本`,`${p.payback.toFixed(1)}-year payback after rebate`,`Balik modal ${p.payback.toFixed(1)} tahun selepas rebat`):say(`${p.payback.toFixed(1)} 年回本`,`${p.payback.toFixed(1)}-year payback`,`Balik modal ${p.payback.toFixed(1)} tahun`)):'');
 const each=q.table?monthly(p.original):null,epp=face.querySelector('.q5-epp');epp.hidden=each==null;if(each!=null)put(epp,say(`分期每月 ${rm(Math.round(each*100)/100)}，HLB 60 期`,`Instalment ${rm(Math.round(each*100)/100)} a month, HLB 60 months`,`Ansuran ${rm(Math.round(each*100)/100)} sebulan, HLB 60 bulan`));
 put(face.querySelector('.q5-panels'),panelText(q));
 const d=deviceOf(q,i),b=q.battery?.brand;put(face.querySelector('.q5-inv'),[`${d.brand} ${d.model.replace(/-EU-SM2|-SG05LP3/g,'')} ${d.power}kW`,i&&b?`${b} ${q.battery.batteryNominal} kWh × ${i}`:''].filter(Boolean).join(' · '));
 const powers=powersOf(d),most=limitOf(powers,q.input.panelW),top=peak(q,powers),lim=face.querySelector('.q5-limit'),over=most>0&&q.count>most;lim.hidden=!most;lim.classList.toggle('q5-over',over);
 put(lim,(d.key==='micro'?say('DS3D-H 一台接 4 片，DS3-H 一台接 2 片','DS3D-H takes 4 panels, DS3-H takes 2','DS3D-H untuk 4 panel, DS3-H untuk 2'):over?say(`现在 ${q.count} 片，超过逆变器最多 ${most} 片，要请工程部确认`,`${q.count} panels is over this inverter's limit of ${most}. Check with engineering`,`${q.count} panel melebihi had inverter ${most}. Semak dengan jurutera`):say(`逆变器最多 ${most} 片`,`Inverter takes up to ${most} panels`,`Inverter maksimum ${most} panel`))+' · '+say(`最高一小时发电约 ${top.out.toFixed(1)} 度`,`Best hour about ${top.out.toFixed(1)} kWh`,`Jam terbaik kira-kira ${top.out.toFixed(1)} kWh`));
 const plus=(q.table?.added||q.table?.extra)?.[i]||0,add=face.querySelector('.q5-more249');add.hidden=!plus;if(plus)put(add,say(`已包括附加收费 ${rm(plus/100)}`,`Includes extra charges ${rm(plus/100)}`,`Termasuk caj tambahan ${rm(plus/100)}`));
 const fee=cccOf(q,i),small=smallOf(q,i),ccc=face.querySelector('.q5-ccc');ccc.hidden=!fee&&!small;put(ccc,fee?cccText(fee.sen):small?smallText(small):'');if(i===0)eight(card,face,q);toShop(card,q,i);
 const until=face.querySelector('.q5-last');until.hidden=!i||!p.available||!q.usage;if(!until.hidden)put(until,lastWord(lasts(hours(q,i,powers)))||say('电池白天就用完','Battery is empty before evening','Bateri habis sebelum malam'));
}
// Small shops are often easier to work out as a home first: the same equipment goes to the commercial quotation, which prices it by its own rules.
const LOW=/^(mg5|mg8|mg10|deye8|deye12|deye15|deye20|mg10tl|mg15tl)$/;
function shop(q,i){
 const p=q.plans[i],keys=String(p?.device?.key||'').split('+');if(q.table?.v!==249||'qty' in q.table||keys.length>2||!keys.every(k=>LOW.test(k)))return null;
 const field=k=>$('#'+k)?.value.trim()||(q.input[k]||'').trim();
 return{name:field('name'),phone:field('phone'),address:field('address'),bill:q.input.bill,sun:q.sun,count:q.count,panel:q.input.panelW||'',d:keys,b:q.input.battery249==='genix'?'genix':'dyness',n:p.batteries,names:p.device.model,from:q.input.quoteNo?noText(q.input):'',
  notes:{rebate:p.original-p.final>1||!!q.table.net,free:q.panelPromotion?.free||0,markup:Number(q.input.markup)||0,offer:!!q.input.sale249&&q.input.sale249.id===q.table.ids?.[i],extra:((q.table.added||[])[i]||0)/100}};
}
// The chosen plan together with the other ticked ones, so the seller can still switch.
const bundle=(q,i)=>{const d=shop(q,i);return d&&{...d,alts:[...new Set([...q.input.plans,i])].sort((a,b)=>a-b).map(k=>shop(q,k)).filter(Boolean)}};
// The commercial proposal picked from the home editor's list: the home details go along; only the price and the saving are worked out again.
document.addEventListener('spower-home-ci',e=>{const q=[...document.querySelectorAll('#results-slot>*')].find(n=>n.quoteResult)?.quoteResult,x=e.detail||{},d=q&&bundle(q,q.plans[x.plan]?x.plan:q.input.plans[0]??0);
 document.dispatchEvent(new CustomEvent('spower-to-ci',{detail:d?{...d,name:x.name||d.name,phone:x.phone||d.phone,address:x.address||d.address,then:'full'}:{full:true}}))});
function toShop(card,q,i){
 let b=card.querySelector('.q5-ci');if(!shop(q,i)){b?.remove();return}
 if(!b){b=el('button','q5-ci');b.type='button';b.setAttribute('data-html2canvas-ignore','true');b.onclick=e=>{e.stopPropagation();const live=b.closest('.result-section')?.quoteResult,d=live&&bundle(live,i);if(d)document.dispatchEvent(new CustomEvent('spower-to-ci',{detail:d}))};card.append(b)}
 put(b,say('转成商业 →','Turn into commercial →','Tukar ke komersial →'));
}
// 5 kW beside 8 kW, on request.
function eight(card,face,q){
 let box=face.querySelector('.q5-eight');if(!mayCompare(q)){box?.remove();return}
 if(!box){
  box=el('div','q5-eight');const b=el('button'),out=el('div');b.type='button';out.hidden=true;b.setAttribute('aria-expanded','false');box.append(b,out);face.append(box);
  b.onclick=async e=>{e.stopPropagation();if(!out.hidden){out.hidden=true;b.setAttribute('aria-expanded','false');soon();return}
   b.disabled=true;try{box.rows=await sideBySide(card.closest('.result-section').quoteResult,[0]);box.bad=false}catch{box.bad=true}b.disabled=false;out.hidden=false;b.setAttribute('aria-expanded','true');soon()};
 }
 const [b,out]=box.children;put(b,out.hidden?say('比较 8kW','Compare with 8 kW','Banding dengan 8 kW'):say('收起比较','Hide comparison','Sembunyi perbandingan'));if(out.hidden)return;
 const w=box.bad?say('拿不到价钱，请再按一次。','Prices could not be loaded. Press again.','Harga tidak dapat dimuatkan. Tekan sekali lagi.'):'',data=box.bad?w:JSON.stringify([box.rows,root.lang]);if(out.dataset.w===data)return;out.dataset.w=data;
 if(box.bad){out.replaceChildren(el('p','',w));return}
 out.replaceChildren(sideTable(box.rows));
}
// Two inverters beside each other, one block for each plan.
function sideTable(v){
 const table=el('table'),fee=v.fee===null?say('另外问','Ask','Tanya'):rm(v.fee),line=(cls,...t)=>{const r=el('tr',cls);t.forEach((x,i)=>{const c=el(i&&cls!=='head'?'td':'th','',x);if(!i||cls==='head')c.scope=i?'col':'row';r.append(c)});table.append(r)};
 line('head','',...v.kw.map(k=>k+' kW'));
 for(const r of v.rows){
  if(v.rows.length>1){const h=el('tr','plan'),c=el('th','',name(r.i));c.colSpan=3;c.scope='colgroup';h.append(c);table.append(h)}
  line('',say('系统价','System price','Harga sistem'),...r.price.map(rm));line('',say('CCC 申请费','CCC fee','Yuran CCC'),say('不用','None','Tiada'),fee);line('sum',say('总共','Total','Jumlah'),...r.total.map(x=>x===null?'—':rm(x)));
 }
 if(v.loss>=1)line('',say('中午少发，每月约少省','Less saved a month, noon limit','Kurang jimat sebulan, had tengah hari'),whole(v.loss),say('没有','None','Tiada'));
 return table;
}
// Apply for CCC or not, asked beside the result; until it is answered the automatic choice stays.
function ask(node,q){
 let box=$('.q5-ask',node);const c=askOf(q);if(!c||!lent()){box?.remove();return}
 if(!box){box=el('div','q5-ask');box.append(el('strong'),el('div','q5-asks'),el('div','q5-both'));const grid=$('.plan-grid',node);grid.before(box);
  for(const k of['no','yes','both']){const b=el('button');b.type='button';b.dataset.k=k;b.append(el('b'),el('span'));b.onclick=e=>{e.stopPropagation();const h=lent();if(!h)return;
   if(k==='both'){box.open=!box.open;soon();return}
   box.open=false;const now=h.get().cccPick;h.change({cccPick:now===k?undefined:k},true)};box.children[1].append(b)}}
 const pick=q.input.cccPick,[no,yes,both]=box.children[1].children,[a,b]=c.kw,where=c.first?say('（没有电池的方案）',' (plan without battery)',' (pelan tanpa bateri)'):'';
 put(box.firstChild,say('要申请 CCC 吗？','Apply for CCC?','Mohon CCC?')+where);
 put(no.firstChild,say('不要 CCC','No CCC','Tanpa CCC'));put(no.lastChild,say(`配 ${a}kW`,`${a} kW inverter`,`Inverter ${a} kW`));
 put(yes.firstChild,say('要 CCC','With CCC','Dengan CCC'));put(yes.lastChild,say(`配 ${b}kW，另加申请费`,`${b} kW inverter, fee is extra`,`Inverter ${b} kW, yuran berasingan`));
 put(both.firstChild,say('两个都看','Show both','Lihat kedua-dua'));put(both.lastChild,say('并排比较','Side by side','Banding'));
 no.setAttribute('aria-pressed',String(pick==='no'));yes.setAttribute('aria-pressed',String(pick==='yes'));both.setAttribute('aria-pressed',String(!!box.open));
 const out=box.children[2];out.hidden=!box.open;if(!box.open)return;
 const plans=q.input.plans.filter(i=>q.plans[i]),key=JSON.stringify([q.count,q.input.area,q.input.battery249,q.input.extras,q.input.salesPromotion,plans,q.plans.map(p=>p.original),root.lang]);if(out.dataset.key===key)return;out.dataset.key=key;
 out.replaceChildren(el('p','',say('正在拿价钱…','Loading prices…','Memuatkan harga…')));
 sideBySide(q,plans).then(v=>{if(out.dataset.key!==key)return;const kw=askOf(q).kw[deviceOf(q,plans.includes(0)||c.first?0:plans[0]).key===c.yes?1:0];out.replaceChildren(sideTable(v),el('p','',say(`这份报价现在用 ${kw}kW。要换就按上面的“不要 CCC”或“要 CCC”。`,`This quotation now uses ${kw} kW. Press No CCC or With CCC above to change it.`,`Sebut harga ini guna ${kw} kW sekarang. Tekan Tanpa CCC atau Dengan CCC di atas untuk menukar.`)))},()=>{if(out.dataset.key===key){out.dataset.key='';out.replaceChildren(el('p','',say('拿不到价钱，请再按一次“两个都看”。','Prices could not be loaded. Press Show both again.','Harga tidak dapat dimuatkan. Tekan Lihat kedua-dua sekali lagi.')))}});
}
// A saved quotation whose inverter today's rule would not pick. It is only pointed out; the saved one is never changed.
function before(node,q){
 let box=$('.q5-old',node);const o=oldRule(q);if(!o||!lent()){box?.remove();return}
 if(!box){box=el('div','q5-old');const b=el('button');b.type='button';b.onclick=e=>{e.stopPropagation();lent()?.change({},true)};box.append(el('p'),b);$('.plan-grid',node).before(box)}
 const h=lent().devices,kw=k=>String(h[k]?.power??'');
 put(box.firstChild,say(`这份是用以前的规则配的（${name(o.i)}：${kw(o.have)}kW）。现在的规则会配 ${kw(o.want)}kW。原本这份不会改。`,`Made with an earlier rule (${name(o.i)}: ${kw(o.have)} kW). Today's rule gives ${kw(o.want)} kW. The saved one stays as it is.`,`Dibuat dengan peraturan lama (${name(o.i)}: ${kw(o.have)} kW). Peraturan kini memberi ${kw(o.want)} kW. Yang disimpan tidak berubah.`));
 put(box.lastChild,say('用现在的规则重算','Recalculate with today\'s rule','Kira semula dengan peraturan kini'));
}
// Battery by the hour. One day from 8 am: where each hour's electricity comes from.
const INK={solar:'#d98a00',battery:'#2f8fe0',grid:'#7a8699'};
function nights(node,q){
 let box=$('.q5-hours',node);const usable=q.plans.map((p,i)=>i).filter(i=>i&&q.plans[i].available&&(i<3||q.input.plans.includes(i)||open.extra));
 if(!usable.length||!q.usage){box?.remove();return}
 if(!box){box=fold('hours','q5-hours');box.append(el('div','q5-day'));$('.plan-grid',node).after(box);box.addEventListener('toggle',()=>soon());new ResizeObserver(()=>{const b=$('.q5-day',box);if(box.open&&b&&Math.abs((b._w||0)-b.clientWidth)>8)requestAnimationFrame(()=>{if(box.isConnected)result()})}).observe(box)}
 if(!usable.includes(look))look=usable.includes(1)?1:usable[0];
 const runs=i=>hours(q,i,powersOf(deviceOf(q,i))),till=i=>{const v=lasts(runs(i));return!v?say('白天就用完','Empty by evening','Habis petang'):v.all?say('到天亮','Until morning','Hingga pagi'):say('约到','About ','Kira-kira ')+clock(v.at)},s=box.firstElementChild;
 put(s.children[0],say('电池晚上用到几点','How long the battery lasts','Bateri tahan hingga pukul berapa'));put(s.children[1],usable.map(i=>name(i)+' '+till(i)).join(' · '));
 if(!box.open)return;
 const body=$('.q5-day',box),wide=body.clientWidth>=860,key=JSON.stringify([root.lang,look,usable,q.count,q.input.bill,q.input.dayShare,q.input.area,q.battery?.brand,q.plans[look].device?.key,q.kwp,body.clientWidth]);if(body.dataset.key===key)return;body.dataset.key=key;body._w=body.clientWidth;
 const day=runs(look),last=lasts(day),full=q.battery.batteryUsable*look,sum=(k,a=0,b=24)=>day.slice(a,b).reduce((t,x)=>t+x[k],0),kwh=v=>v.toFixed(1)+say(' 度',' kWh',' kWh'),night=sum('need',12),part=v=>Math.round(v/night*100),best=Math.max(...day.map(x=>x.left)),i0=day.findIndex(x=>x.left>=best-1e-6);
 // Left: choose the number of batteries, the answer, and what it means.
 const side=el('div','q5-side'),tabs=el('div','q5-pick249');tabs.setAttribute('role','group');
 for(const i of usable){const b=el('button',i===look?'selected':'');b.type='button';b.setAttribute('aria-pressed',String(i===look));b.append(el('span','',name(i)),el('b','',till(i)));b.onclick=e=>{e.stopPropagation();look=i;body.dataset.key='';result();$('.q5-pick249 .selected',box)?.focus({preventScroll:true})};tabs.append(b)}
 const split=el('div','q5-split'),bar=el('div','q5-splitbar');for(const k of ['battery','grid']){const v=sum(k,12);if(v>.05){const x=el('i');x.style.cssText=`flex:${v} 0 0;background:${INK[k]}`;bar.append(x)}}
 const line=(k,label,v,extra)=>{const d=el('p'),i=el('i');if(k)i.style.background=INK[k];d.append(k?i:'',el('span','',label),el('b','',v),extra?el('small','',extra):'');return d};
 split.append(el('h4','',say('晚上 8 点到早上 8 点的电','Electricity from 8 pm to 8 am','Elektrik 8 malam hingga 8 pagi')),bar,line('battery',say('电池供','From battery','Dari bateri'),kwh(sum('battery',12)),part(sum('battery',12))+'%'),line('grid',say('跟 TNB 买','From TNB','Dari TNB'),kwh(sum('grid',12)),part(sum('grid',12))+'%'));
 const facts=el('div','q5-facts');facts.append(line('',say('白天充到','Charged by day to','Dicas siang hingga'),Math.round(best/full*100)+'%'));if(best>=full-.01)facts.append(line('',say('约几点充满','Full at about','Penuh kira-kira'),clock(i0+1)));const spare=sum('sold');if(spare>.05)facts.append(line('',say('一天多出，送去 TNB','Left over each day, sent to TNB','Lebihan sehari ke TNB'),kwh(spare)));
 side.append(tabs,split,facts);
 box._stop?.();const fresh=box._seen!==look+root.lang+q.count+q.input.bill;box._seen=look+root.lang+q.count+q.input.bill;
 // Right: one day. Bars = use by source, amber hill = what the panels make; below it the battery level, on the same hours.
 const main=el('div','q5-plot'),W=Math.max(280,wide?body.clientWidth-318:body.clientWidth),L=42,Rr=8,T=26,H=wide?230:190,gap=44,V=wide?92:80,HH=T+H+gap+V+24,top=Math.max(...day.map(x=>Math.max(x.need,x.made))),step=[.5,1,2,3,5,10].find(v=>top/v<=4.2)||20,max=Math.ceil(top/step)*step,w=(W-L-Rr)/24,X=h=>L+h*w,y=v=>T+H*(1-v/max),base=T+H+gap+V,z=v=>base-V*v/full,NS='http://www.w3.org/2000/svg';
 const svg=document.createElementNS(NS,'svg'),mk=(t,a,x,to=svg)=>{const n=document.createElementNS(NS,t);for(const k in a)n.setAttribute(k,a[k]);if(x!=null)n.textContent=x;to.append(n);return n};
 for(const [k,v] of Object.entries({viewBox:`0 0 ${W} ${HH}`,width:W,height:HH,role:'img',tabindex:0,'aria-label':(lastWord(last)||till(look))+'. '+say('按左右键看每小时。','Use the arrow keys for each hour.','Guna kekunci anak panah untuk setiap jam.')}))svg.setAttribute(k,v);
 mk('rect',{x:X(11),y:T-20,width:w*12,height:base-T+20,rx:8,fill:'#0a1022','fill-opacity':.42});
 mk('text',{x:X(17),y:T-6,'text-anchor':'middle',class:'q5-axis'},say('晚上','Night','Malam'));mk('text',{x:X(5.5),y:T-6,'text-anchor':'middle',class:'q5-axis'},say('白天','Day','Siang'));
 for(let v=0;v<=max+1e-9;v+=step){mk('line',{x1:L,x2:W-Rr,y1:y(v),y2:y(v),stroke:'#fff','stroke-opacity':v?.1:.34});mk('text',{x:L-7,y:y(v)+4,'text-anchor':'end',class:'q5-axis'},v||'0')}
 const hill=day.slice(0,12).map((x,h)=>[X(h+.5),y(x.made)]),curve=`M${X(0)} ${y(0)}L`+hill.map(p=>p.map(n=>n.toFixed(1)).join(' ')).join('L')+`L${X(12)} ${y(0)}`;
 mk('path',{d:curve+'Z',fill:INK.solar,'fill-opacity':.2,class:'q5-rise'});mk('path',{d:curve,fill:'none',stroke:'#f2b33d','stroke-width':2,'stroke-linejoin':'round',pathLength:1,class:'q5-draw'});
 day.forEach((x,h)=>{const parts=['solar','battery','grid'].filter(k=>x[k]>max*.004),thick=Math.min(w-3,26);let at=0;for(const k of parts){const a=y(at),b=y(at+x[k]),end=k===parts.at(-1),left=X(h)+(w-thick)/2,hgt=Math.max(1.5,a-b-(end?0:2)),c=end?Math.min(4,hgt,thick/2):0,tp=a-hgt;mk('path',{d:`M${left} ${a}V${tp+c}q0 ${-c} ${c} ${-c}H${left+thick-c}q${c} 0 ${c} ${c}V${a}Z`,fill:INK[k],class:'q5-grow',style:`--d:${h*22}ms;transform-origin:0 ${base-V-gap}px`});at+=x[k]}});
 mk('text',{x:L,y:T+H+gap-12,class:'q5-cap'},say('电池剩多少','Battery level','Baki bateri'));
 for(const v of [0,.5,1]){mk('line',{x1:L,x2:W-Rr,y1:z(full*v),y2:z(full*v),stroke:'#fff','stroke-opacity':v?.1:.34});mk('text',{x:L-7,y:z(full*v)+4,'text-anchor':'end',class:'q5-axis'},v*100+'%')}
 const level=[[X(0),z(day[23].left)],...day.map((x,h)=>[X(h+1),z(x.left)])].map(p=>p.map(n=>n.toFixed(1)).join(' ')).join('L');mk('path',{d:`M${level}L${X(24)} ${z(0)}L${X(0)} ${z(0)}Z`,fill:INK.battery,'fill-opacity':.24,class:'q5-rise'});mk('path',{d:'M'+level,fill:'none',stroke:'#57a9ee','stroke-width':2,'stroke-linejoin':'round',pathLength:1,class:'q5-draw'});
 for(let h=0;h<=24;h+=W<520?4:2)mk('text',{x:X(h),y:HH-4,'text-anchor':h===0?'start':h===24?'end':'middle',class:'q5-axis'},say(`${(8+h)%24}`,`${(8+h)%24}`,`${(8+h)%24}`)+':00');
 if(last&&!last.all){const x=X(last.raw),right=x>W-120,words=say(`${clock(last.at)}用完`,`Empty ${clock(last.at)}`,`Habis ${clock(last.at)}`);mk('line',{x1:x,x2:x,y1:T+4,y2:base,stroke:'#fff','stroke-width':1.5,'stroke-dasharray':'4 4','stroke-opacity':.85});mk('circle',{cx:x,cy:z(0),r:4.5,fill:'#fff'});mk('text',{x:x+(right?-7:7),y:T+H+gap-12,'text-anchor':right?'end':'start',class:'q5-cap'},words)}
 const mark=mk('rect',{x:0,y:T-20,width:w,height:base-T+20,rx:4,fill:'#fff','fill-opacity':.1,visibility:'hidden'}),head=mk('line',{y1:T-20,y2:base,stroke:'#ffe3a0','stroke-width':1.5}),dot=mk('circle',{r:4.5,fill:'#57a9ee',stroke:'#fff','stroke-width':1.5}),tip=el('div','q5-tip');tip.hidden=true;let at=-1;
 // The picture above and the line in the chart always show the same moment.
 const view=scene({day,full,cap:peak(q,powersOf(deviceOf(q,look))).out,W,X,words:{house:say('家里用','House','Rumah'),tnb:say('TNB 供','TNB','TNB'),sell:say('送去 TNB','To TNB','Ke TNB'),charge:say('电池充电','Charging','Mengecas'),battery:say('电池供','Battery','Bateri'),unit:W<560?'':say(' 度',' kWh',' kWh'),clock:h=>clock(h)}}),rest=last&&!last.all?Math.min(last.raw,23.9):13;
 let now=rest,run=0;const show=t=>{now=t;view.set(t);const h=Math.min(23,Math.floor(t)),v=day[(h+23)%24].left+(day[h].left-day[(h+23)%24].left)*(t-h);for(const k of ['x1','x2'])head.setAttribute(k,X(t));dot.setAttribute('cx',X(t));dot.setAttribute('cy',z(v))};
 const play=el('button','q5-play'),stop=()=>{cancelAnimationFrame(run);run=0;main.classList.remove('q5-running');play.replaceChildren(el('i'),el('span','',say('播放一天','Play the day','Main satu hari')));play.setAttribute('aria-pressed','false');play.setAttribute('aria-label',play.textContent)};
 const start=()=>{cancelAnimationFrame(run);hide();main.classList.add('q5-running');play.replaceChildren(el('i'),el('span','',say('暂停','Pause','Jeda')));play.setAttribute('aria-pressed','true');let from=now>=23.8||now===rest?0:now,old=0;const tick=t=>{if(!main.isConnected||document.hidden||!box.open)return stop();if(old)from+=Math.min(60,t-old)/1000*2;old=t;if(from>=24){show(rest);return stop()}show(from);run=requestAnimationFrame(tick)};run=requestAnimationFrame(tick)};
 play.type='button';play.onclick=e=>{e.stopPropagation();run?stop():start()};box._stop=stop;
 const tell=h=>{h=Math.max(0,Math.min(23,h));if(h===at)return;if(run)stop();at=h;show(h+.5);const x=day[h];mark.setAttribute('x',X(h));mark.setAttribute('visibility','visible');tip.hidden=false;tip.replaceChildren(el('strong','',`${clock(h)} – ${clock(h+1)}`),...[['',say('家里用电','House uses','Rumah guna'),x.need],['solar',say('太阳能直接用','Solar, used directly','Solar terus'),x.solar],['battery',say('电池供电','From the battery','Dari bateri'),x.battery],['grid',say('跟 TNB 买','From TNB','Dari TNB'),x.grid],['',say('充进电池','Into the battery','Masuk bateri'),x.into]].filter((r,n)=>!n||r[2]>.004).map(([k,a,v])=>line(k,a,v.toFixed(2)+' kWh')),line('',say('电池剩','Battery left','Baki bateri'),`${Math.round(x.left/full*100)}%`));
  const half=tip.offsetWidth/2;tip.style.left=Math.max(half,Math.min(W-half,X(h+.5)))+'px'},hide=()=>{at=-1;tip.hidden=true;mark.setAttribute('visibility','hidden')},find=e=>{const b=svg.getBoundingClientRect();return Math.floor(((e.clientX-b.left)*W/b.width-L)/w)};
 for(const t of ['pointermove','pointerdown'])svg.addEventListener(t,e=>tell(find(e)));svg.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')hide()});svg.addEventListener('blur',hide);
 svg.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){e.preventDefault();tell(at<0?12:at+d)}else if(e.key==='Escape')hide()});
 const legend=el('p','q5-key249');for(const [k,t] of [['made',say('太阳能发电','Solar made','Solar dijana')],['solar',say('太阳能直接用','Solar, used directly','Solar terus')],['battery',say('电池供电','From the battery','Dari bateri')],['grid',say('跟 TNB 买','From TNB','Dari TNB')]]){const i=el('i',k==='made'?'q5-made':'');if(k!=='made')i.style.background=INK[k];const sp=el('span');sp.append(i,t);legend.append(sp)}
 const stage=el('div','q5-stage');stage.append(svg,tip);const sky=el('div','q5-sky');sky.append(view.node,play);main.append(sky,legend,stage);show(rest);stop();
 if(fresh&&!calm()){main.classList.add('q5-in');const see=new IntersectionObserver(v=>{if(!v[0].isIntersecting)return;see.disconnect();if(main.isConnected&&!run&&at<0)start()},{threshold:.5});see.observe(sky)}
 new IntersectionObserver(v=>main.classList.toggle('q5-away',!v[0].isIntersecting)).observe(sky);
 // The day in a few parts: which source carried the house, from when to when.
 const parts=[];day.forEach((x,h)=>{const k=x.grid>x.need/2?'grid':x.battery>x.need/2?'battery':'solar',p=parts.at(-1);if(p&&p.k===k)p.to=h+1;else parts.push({k,from:h,to:h+1})});
 const story=el('div','q5-story');for(const p of parts){
  const S=k=>sum(k,p.from,p.to),from=Math.round(day[(p.from+23)%24].left/full*100),to=Math.round(day[p.to-1].left/full*100),c=el('article'),icon={solar:'☀️',battery:'🔋',grid:'⚡'}[p.k],use=S('need'),more=[];
  c.style.setProperty('--c',INK[p.k]);
  if(p.k!=='solar'&&S('solar')>.15)more.push(say(`太阳能 ${S('solar').toFixed(1)} 度`,`solar ${S('solar').toFixed(1)} kWh`,`solar ${S('solar').toFixed(1)} kWh`));if(p.k!=='battery'&&S('battery')>.15)more.push(say(`电池 ${S('battery').toFixed(1)} 度`,`battery ${S('battery').toFixed(1)} kWh`,`bateri ${S('battery').toFixed(1)} kWh`));if(p.k!=='grid'&&S('grid')>.15)more.push(say(`TNB 补 ${S('grid').toFixed(1)} 度`,`TNB ${S('grid').toFixed(1)} kWh`,`TNB ${S('grid').toFixed(1)} kWh`));
  const pic=el('span','q5-icon',icon);pic.setAttribute('aria-hidden','true');
  const text=el('div');text.append(el('small','',`${clock(p.from)} – ${clock(p.to)}`),el('strong','',{solar:say('用太阳能','On solar','Guna solar'),battery:say('用电池','On the battery','Guna bateri'),grid:say('跟 TNB 买','From TNB','Dari TNB')}[p.k]),el('span','',say(`家里用 ${use.toFixed(1)} 度`,`House uses ${use.toFixed(1)} kWh`,`Rumah guna ${use.toFixed(1)} kWh`)+(more.length?say('，其中 ',', of which ',', termasuk ')+more.join(say('、',', ',', ')):'')));
  if(from!==to){const m=el('div','q5-gauge'),i=el('i');i.style.width=to+'%';m.append(i);text.append(m,el('span','',say(`电池 ${from}% → ${to}%`,`Battery ${from}% → ${to}%`,`Bateri ${from}% → ${to}%`)))}
  c.append(pic,text);story.append(c)}
 const inv=powersOf(deviceOf(q,look)).join('+'),why=el('p','q5-why');why.append(el('b','',say('数字怎样来：','Where the figures come from: ','Dari mana angka ini: ')),say(`这份报价的每月用电 ${Math.round(q.usage.kwh).toLocaleString('en-MY')} 度、白天用 ${Math.round(q.input.dayShare*100)}%、每天日照 ${q.sun} 小时、${q.count} 片 ${q.kwp.toFixed(2)} kWp、逆变器 ${inv} kW、电池可用 ${full.toFixed(1)} 度。这是估计，照每天一样来算；下雨、开冷气或用电时间不同，结果会不一样。`,`this quotation's monthly use of ${Math.round(q.usage.kwh).toLocaleString('en-MY')} kWh, ${Math.round(q.input.dayShare*100)}% by day, ${q.sun} sun hours, ${q.count} panels ${q.kwp.toFixed(2)} kWp, ${inv} kW inverter and ${full.toFixed(1)} kWh usable battery. An estimate for an average day; rain, air conditioning and different hours change it.`,`penggunaan bulanan ${Math.round(q.usage.kwh).toLocaleString('en-MY')} kWh dalam sebut harga ini, ${Math.round(q.input.dayShare*100)}% siang, ${q.sun} jam matahari, ${q.count} panel ${q.kwp.toFixed(2)} kWp, inverter ${inv} kW dan bateri boleh guna ${full.toFixed(1)} kWh. Ini anggaran untuk hari biasa; hujan, penghawa dingin dan masa berbeza akan mengubahnya.`));
 main.querySelector('.q5-sky').after(story);
 body.classList.toggle('q5-wide',wide);body.replaceChildren(side,main,why);
}
// Three and four batteries stay one press away until they are chosen.
function extra(node){
 const note=extraLines(node.quoteResult);let box=$('.q5-charges',node);if(note.length){if(!box){box=el('ul','q5-charges');$('.plan-grid',node).before(box)}const w=note.join('|');if(box.dataset.w!==w){box.dataset.w=w;box.replaceChildren(...note.map(x=>el('li','',x)))}}else box?.remove();
 const grid=$('.plan-grid',node);if(!grid)return;const spare=[...grid.querySelectorAll('.plan-card')].filter(c=>Number(c.dataset.plan)>2),shown=spare.some(c=>c.classList.contains('q5-on'));
 let b=$('.q5-extra',node);if(!spare.length){b?.remove();return}
 if(!b){b=el('button','q5-extra');b.type='button';b.onclick=e=>{e.stopPropagation();open.extra=!open.extra;result()};grid.after(b)}
 const on=open.extra||shown;grid.classList.toggle('q5-all',on);b.hidden=shown;put(b,on?say('收起 3 粒、4 粒电池','Hide 3 and 4 batteries','Sembunyi 3 dan 4 bateri'):say('看 3 粒、4 粒电池','Show 3 and 4 batteries','Lihat 3 dan 4 bateri'));
}
function actions(node){
 const row=$('.result-actions',node);if(!row)return;
 const text={pdf:say('下载 PDF','Download PDF','Muat turun PDF'),share:say('分享 PDF','Share PDF','Kongsi PDF'),save:say('保存记录','Save','Simpan'),library:say('产品资料','Datasheets','Helaian data')};
 for(const b of row.querySelectorAll('button')){const a=b.dataset.action;if(!a)b.dataset.q5='full';put(b,a?text[a]:say('完整版方案','Full proposal','Cadangan penuh'))}
 const n=node.quoteResult.input.plans.length,pdf=row.querySelector('[data-action=pdf]');
 let note=$('.q5-pick',row);if(!note){note=el('p','q5-pick');row.prepend(note)}
 put(note,n?say(`PDF 会放 ${n} 个打勾的方案`,`The PDF shows the ${n} ticked plan${n>1?'s':''}`,`PDF memaparkan ${n} pelan yang ditanda`):say('先勾一个方案，才可以下载','Tick a plan first to download','Tandakan satu pelan dahulu'));
 if(pdf)pdf.disabled=!n;const share=row.querySelector('[data-action=share]');if(share)share.disabled=!n;
}
// The eye of the sales line belongs beside the panel count. Datasheets have their own tab, so the result shows no second button for them.
function later(node){const eye=$('.sales-eye',node),size=$('.q5-size',node);if(eye&&size&&eye.parentElement!==size)size.append(eye)}
let queued=false;
const watch=new MutationObserver(()=>{hold();soon()});
function draw(){queued=false;try{layout();words();result()}catch(e){console.error(e)}watch.takeRecords()}
const soon=()=>{if(!queued){queued=true;requestAnimationFrame(draw)}};
// At once, not on the next frame: the old result has just been removed and the finger may still be down.
function hold(){const slot=$('#results-slot');if(slot&&last&&![...slot.children].some(n=>n.quoteResult))slot.style.minHeight=(last.q5Height||420)+'px'}
watch.observe(app,{childList:true,subtree:true});
new MutationObserver(soon).observe(root,{attributes:true,attributeFilter:['lang']});
for(const t of ['input','change','click'])app.addEventListener(t,()=>setTimeout(soon));
desk.addEventListener('change',soon);draw();rate60().then(soon);

// More: the price list for the owner's account; for a signed-in colleague the view-only board, once the owner has opened it.
// The price service checks the account again every time.
let boardFor='',boardOpen=false;
function ownerMenu(){guideMenu();
 const nav=document.querySelector('.standalone-nav');if(!nav)return;let mine=false,name='';try{if(window!==top){mine=parent.spowerOwner===true;name=!parent.spowerNameWaiting&&parent.spowerApprovedName||''}}catch{}
 let b=nav.querySelector('.q-prices');const kind=mine?'list':name&&boardFor===name&&boardOpen?'board':'';if(!kind){b?.remove();return}
 if(!b){b=el('button','q-prices');b.type='button';b.onclick=async()=>{b.disabled=true;try{const m=await import('./prices.mjs?v=1');b.dataset.kind==='list'?m.openPrices():m.openBoard();nav.querySelector('.q-more[aria-expanded=true]')?.click()}finally{b.disabled=false}};nav.append(b)}
 b.dataset.kind=kind;put(b,kind==='list'?say('价钱表','Price list','Senarai harga'):say('价钱参考','Price reference','Rujukan harga'));
}
// The sales notes: for a signed-in colleague whose name is confirmed, nobody else.
function guideMenu(){
 const nav=document.querySelector('.standalone-nav');if(!nav)return;let on=false;try{on=window!==top&&!!parent.spowerApprovedName&&!parent.spowerNameWaiting}catch{}
 let b=nav.querySelector('.q-guide');if(!on){b?.remove();return}
 if(!b){b=el('button','q-guide');b.type='button';b.onclick=async()=>{const m=await import('./sales-guide.mjs?v=2');nav.querySelector('.q-more[aria-expanded=true]')?.click();m.openGuide()};nav.append(b)}
 put(b,say('销售说明','Sales notes','Nota jualan'));
}
// A colleague's page asks whether the board is open only when More is pressed, once for each sign-in.
document.addEventListener('click',async e=>{if(!e.target.closest?.('.q-more'))return;let name='';try{if(window===top||parent.spowerOwner||parent.spowerNameWaiting)return;name=parent.spowerApprovedName}catch{return}if(!name||boardFor===name)return;boardFor=name;boardOpen=false;try{boardOpen=(await parent.readSalesPrice(window,{},'board')).open===true}catch{boardFor=''}ownerMenu()});
try{parent.document.addEventListener('spower-approved-name',ownerMenu)}catch{}
new MutationObserver(ownerMenu).observe(root,{attributes:true,attributeFilter:['lang']});
{let n=0;const wait=setInterval(()=>{ownerMenu();if(++n>20)clearInterval(wait)},500)}

// First visit on this device: how to fill in the form.
import('./input-tour.mjs?v=1').then(m=>m.firstTour()).catch(()=>{});

// The name of whoever is signed in, faint on the screen.
import('./name-mark.mjs?v=1').catch(()=>{});
