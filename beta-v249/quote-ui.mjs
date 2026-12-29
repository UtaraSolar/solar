// The quotation screen: customer entry on the left, plans on the right (one column on a phone).
// It only moves and dresses the controls app.js made. Every choice still goes through those controls,
// so calculation, saving, syncing and hand-over are untouched. Removing this file and quote-ui.css restores the old screen.
import {deviceOf,money,monthly,rate60} from './price-ui.mjs?v=249';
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
const open={who:desk.matches||wide()>=1000,more:false,extra:false,detail:desk.matches};let last=null;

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
 group(more,'system',mode);
 group(more,'price',box('sales-promotion'),$('.rebate-option',card),$('#payback-choice',card),$('#markup',card).closest('label'));
 group(more,'usage',$('.usage-ratio-field',card),afa,$('.beta-validation-note',work));
 const payBox=group(more,'pay');payBox.classList.add('q5-pay');payBox.hidden=!pay;if(pay)payBox.append(pay);
 group(more,'notes',$('#quotation-notes',card));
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
 put(more.children[0],say('更多设置','More settings','Tetapan lain'));
 // The closed section always says what is set inside it.
 const manual=$('[data-mode=manual]')?.classList.contains('selected'),parts=[manual?say(`${chosen('#count')} 片`,`${chosen('#count')} panels`,`${chosen('#count')} panel`):say('自动片数','Auto panels','Panel automatik')];
 if($('#device')&&$('#device').value!=='auto')parts.push(chosen('#device').split(' · ')[0]);
 const day=Math.round(Number($('#dayShare')?.value)*100);parts.push(say(`白天用电 ${day}%`,`${day}% daytime`,`Siang ${day}%`));
 if(Number($('#markup')?.value)>0)parts.push(say('加价 ','Mark-up ','Tambahan ')+rm(Number($('#markup').value)));
 if($('#sales-promotion')&&$('#sales-promotion').value!=='none')parts.push(chosen('#sales-promotion'));
 parts.push($('#rebate-enabled')?.checked?say('扣回扣','With rebate','Dengan rebat'):say('不扣回扣','No rebate','Tanpa rebat'));
 if($('#quote-afa-mode')?.value==='manual')parts.push('AFA '+$('#quote-afa').value);
 put(more.children[1],parts.join(' · '));
 const afa=$('.quote-afa-field>strong');if(afa&&root.lang==='ms'){put(afa,'AFA untuk sebut harga ini (RM/kWh)');put($('.quote-afa-field>small'),'Ikut bil pelanggan; 3.61 sen = RM0.0361.')}
 const titles={system:say('太阳板和逆变器','Panels and inverter','Panel dan inverter'),usage:say('用电和 AFA','Usage and AFA','Penggunaan dan AFA'),price:say('价钱','Price','Harga'),pay:say('付款条件','Payment terms','Syarat bayaran'),notes:say('报价单备注','Notes on the quotation','Nota sebut harga')};
 for(const g of app.querySelectorAll('.q5-group'))put(g.firstElementChild,titles[g.dataset.g]);
 if(desk.matches&&!$('.q5-who').open)$('.q5-who').open=true;
 const go=$('.primary-action');put(go,say('计算方案','Calculate plans','Kira pelan'));
}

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
  less.type=more.type='button';less.onclick=e=>{e.stopPropagation();panels(node.quoteResult.count-1)};more.onclick=e=>{e.stopPropagation();panels(node.quoteResult.count+1)};
  size.append(less,count,more);sum.append(size,meta);node.prepend(sum);
  if('qty' in(q.table||{})||q.version!=='v249')less.hidden=more.hidden=true;
  const detail=fold('detail','q5-detail');const strip=$('.system-strip',node),text=$('.result-heading>div:first-child>p',node);if(strip)detail.append(strip);if(text)detail.append(text);node.append(detail);
 }
 const least=q.input.phase===3&&q.input.brand==='Sungrow'?16:1,[less,count,more]=$('.q5-size',node).children;
 less.disabled=q.count<=least;more.disabled=q.count>=60;less.setAttribute('aria-label',say('少一片','One panel less','Kurang satu panel'));more.setAttribute('aria-label',say('多一片','One panel more','Tambah satu panel'));
 put(count,`${q.count}${say(' 片',' panels',' panel')} · ${q.kwp.toFixed(2)} kWp`);
 put($('.q5-sum>p',node),[q.panelPromotion?.free?say(`付 ${q.panelPromotion.paid} 片，送 ${q.panelPromotion.free} 片`,`Pay for ${q.panelPromotion.paid}, ${q.panelPromotion.free} free`,`Bayar ${q.panelPromotion.paid}, percuma ${q.panelPromotion.free}`):'',say('每月发电约 ','About ','Kira-kira ')+Math.round(q.monthlyGeneration).toLocaleString('en-MY')+say(' 度',' kWh a month',' kWh sebulan'),q.input.phase===1?say('单相','Single phase','Fasa tunggal'):say('三相','Three phase','Tiga fasa'),{v249:'V24.9',v244:'V24.4',v242:'V24.2',v243:'V24.3',reference:'V23.8'}[q.version],q.table?.better?(q.table.better.kind==='cheaper'?say(`改 ${q.table.better.count} 片反而更便宜`,`${q.table.better.count} panels would cost less`,`${q.table.better.count} panel lebih murah`):say(`改 ${q.table.better.count} 片只多一点点`,`${q.table.better.count} panels cost only a little more`,`${q.table.better.count} panel hanya lebih sedikit`)):q.table?.moved?say(`已多加 1 片，比 ${q.table.moved.from} 片更划算`,`1 panel added: better value than ${q.table.moved.from}`,`Tambah 1 panel: lebih berbaloi daripada ${q.table.moved.from}`):''].filter(Boolean).join(' · '));
 const d=$('.q5-detail>summary',node);put(d.children[0],say('系统细节','System details','Butiran sistem'));put(d.children[1],say(`建议 ${q.suggested.toFixed(1)} 片 · 每天多出 ${q.extra.toFixed(1)} 度`,`Suggested ${q.suggested.toFixed(1)} panels · ${q.extra.toFixed(1)} kWh spare a day`,`Cadangan ${q.suggested.toFixed(1)} panel · lebihan ${q.extra.toFixed(1)} kWh sehari`));
 for(const card of node.querySelectorAll('.plan-card'))plan(card,node,q);
 extra(node);actions(node);later(node);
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
  face.append(top,el('strong','q5-price'),el('p','q5-first'),bar,el('p','q5-bill'),save,el('p','q5-epp'),el('p','q5-inv'));card.prepend(face);
 }
 card.classList.toggle('q5-zh',root.lang.startsWith('zh'));card.classList.toggle('q5-on',picks);card.classList.toggle('q5-best',best);
 const [tick,star]=face.querySelector('.q5-top').children;
 tick.setAttribute('aria-pressed',String(picks));tick.disabled=!toggle;tick.title=say('放进 PDF','Include in the PDF','Masukkan dalam PDF');put(tick.lastChild,name(i));
 star.setAttribute('aria-pressed',String(best));star.hidden=!stars||(!picks&&!best)||!p.available;put(star,best?say('★ 推荐','★ Recommended','★ Disyorkan'):say('☆ 设为推荐','☆ Recommend','☆ Syorkan'));
 put(face.querySelector('.q5-price'),rm(p.final));
 const cut=p.original-p.final>1,first=face.querySelector('.q5-first');first.hidden=!cut;put(first,say(`先付 ${rm(p.original)}，回扣 ${rm(p.original-p.final)}`,`Pay ${rm(p.original)} first, ${rm(p.original-p.final)} rebate`,`Bayar ${rm(p.original)} dahulu, rebat ${rm(p.original-p.final)}`));
 const bill=q.input.bill,left=p.available?Math.max(0,p.after)/bill:1;face.querySelector('.q5-bar>i').style.width=Math.max(2,Math.min(100,left*100)).toFixed(1)+'%';
 put(face.querySelector('.q5-bill'),p.available?say(`电费 ${whole(bill)} → ${whole(p.after)}`,`Bill ${whole(bill)} → ${whole(p.after)}`,`Bil ${whole(bill)} → ${whole(p.after)}`):say('这个组合算不出节省','No saving result for this system','Tiada hasil penjimatan'));
 const [amount,rest]=face.querySelector('.q5-save').children;put(amount,p.available?say('每月省 ','Save ','Jimat ')+whole(p.saving):'—');put(rest,p.payback!=null?say(`${p.payback.toFixed(1)} 年回本`,`${p.payback.toFixed(1)}-year payback`,`Balik modal ${p.payback.toFixed(1)} tahun`):'');
 const each=q.table?monthly(p.original):null,epp=face.querySelector('.q5-epp');epp.hidden=each==null;if(each!=null)put(epp,say(`分期每月 ${rm(Math.round(each*100)/100)}，HLB 60 期`,`Instalment ${rm(Math.round(each*100)/100)} a month, HLB 60 months`,`Ansuran ${rm(Math.round(each*100)/100)} sebulan, HLB 60 bulan`));
 const d=deviceOf(q,i),b=q.battery?.brand;put(face.querySelector('.q5-inv'),[`${d.brand} ${d.model.replace(/-EU-SM2|-SG05LP3/g,'')} ${d.power}kW`,i&&b?`${b} ${q.battery.batteryNominal} kWh × ${i}`:''].filter(Boolean).join(' · '));
}
// Three and four batteries stay one press away until they are chosen.
function extra(node){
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
// Used now and then, after the quotation itself: datasheets and the private sales view.
function later(node){
 let row=$('.q5-later',node);if(!row){row=el('div','q5-later');node.append(row)}
 for(const b of [$('.sales-only',node),$('.result-actions [data-action=library]',node)])if(b&&b.parentElement!==row)row.append(b);
 const b=$('[data-action=library]',row);if(b)put(b,say('产品资料','Datasheets','Helaian data'));row.hidden=!row.children.length;
}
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
