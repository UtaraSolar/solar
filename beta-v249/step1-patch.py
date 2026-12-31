import re,sys
B='/home/claude/v249/';rd=lambda f:open(B+f,encoding='utf8').read()
def wr(f,s):open(B+f,'w',encoding='utf8').write(s)
def r(s,a,b,n=1):
    assert s.count(a)==n,(a[:90],s.count(a));return s.replace(a,b)
u=lambda t:''.join(ch if ord(ch)<128 else '\\u%04X'%ord(ch) for ch in t)
def shared():
    s=rd('new/quote-tools.mjs')
    s=r(s,"'extras','paymentScheduleId'","'extras','cccPick','paymentScheduleId'")
    i=s.index("export function cccNote(");j=s.index("\n}",i)+2
    s=s[:i]+"""// "No CCC": the smaller inverter is really applied for and installed. Say what that costs at noon; the savings in the quotation do not have it taken off.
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
export const panelText=(q,lang=page())=>panelCount(q,lang)+' · '+q.kwp.toFixed(2)+' kWp';"""+s[j:]
    wr('new/quote-tools.mjs',s)
    s=rd('new/price-ui.mjs')
    s=r(s,"'salesPromotion','device2'];","'salesPromotion','device2','cccPick'];")
    i=s.index("const five=q=>");j=s.index("async function fetchPlans(")
    s=s[:i]+"""const five=q=>q.device==='auto'&&q.phase===1&&q.count>9&&q.count*655<8000;
// Panel counts where either inverter is reasonable, so the seller says whether to apply for CCC (Wei, 31 Dec 2026):
// single phase 12 to 15 panels, 5 or 8 kW, every plan; three phase DEYE 31 to 36 panels, 15 or 20 kW, only the plan without a battery.
export const choice=q=>q.device!=='auto'||q.device2?null:q.phase===1&&q.count>11&&q.count<16?{no:'mg5',yes:'mg8',kw:[5,8]}:q.phase===3&&q.brand==='DEYE'&&q.count>30&&q.count<37?{no:'deye15',yes:'deye20',kw:[15,20],first:true}:null;
const chosen=q=>choice(q)?.[q.pick];
const deviceFor=(q,i)=>{const c=choice(q),d=chosen(q);return d&&(!c.first||i===0)?d:i===0&&five(q)?'mg5':q.device};
const seen=new Map();
async function load({pick,...query}){
 const q={...query,pick},d=chosen(q);if(d&&!choice(q).first)return fetchPlans({...query,device:d});
 const own=deviceFor(q,0);if(own===query.device)return fetchPlans(query);
 const [auto,one]=await Promise.all([fetchPlans(query),fetchPlans({...query,device:own})]);if(auto.rev!==one.rev)throw Error('Price mismatch');
 return {...auto,plans:[one.plans[0],...auto.plans.slice(1)]};
}
"""+s[j:]
    s=r(s,"const promo=quote.input.salesPromotion,n=quote.count+1,","// A chosen inverter is not traded for one more panel that would need the other one.\n if(chosen(q)&&!choice({...q,count:quote.count+1}))return null;\n const promo=quote.input.salesPromotion,n=quote.count+1,")
    s=r(s,"device:input.device||'auto',...(input.device2?{device2:input.device2}:{}),zone};","device:input.device||'auto',...(input.device2?{device2:input.device2}:{}),zone},want={...query,pick:input.cccPick};")
    s=r(s,"const data=await load(query),notes=[];","const data=await load(want),notes=[];")
    s=r(s,"d:i===0&&five(query)?'mg5':query.device,","d:deviceFor(want,i),")
    s=r(s,"Object.defineProperty(quote,'query249',{value:query,","Object.defineProperty(quote,'query249',{value:want,")
    s=r(s,"...(ccc?{ccc}:{})};\n return quote;","...(ccc?{ccc}:{})};\n if(input.cccPick==='no'&&chosen(want)){const c=choice(want);quote.table.small={kw:c.kw[0],loss:clipped(quote,c.kw[0]),...(c.first?{plans:[0]}:{})}}\n return quote;")
    i=s.index("// 10 to 12 panels, single phase, no battery: what");j=s.index("\n}",s.index("export async function compare8("))+2
    s=s[:i]+"""// What the smaller inverter leaves unused around noon, in RM a month, at the price surplus electricity is sold for (it would have been surplus).
// With a battery some of it is still stored, so there it is the most that can be lost.
export function clipped(q,kw){const u=q.usage||{},c=q.settings,rate=u.bridge!=null?c.atapLow+(c.atapHigh-c.atapLow)*u.bridge:u.tier==='low'?c.atapLow:c.atapHigh;return output(q).reduce((a,g)=>a+Math.max(0,g-kw),0)*30*rate}
// 10 and 11 panels, single phase, no battery: what the 8 kW inverter would cost beside the 5 kW one, on request.
export const mayCompare=q=>q.version===VERSION&&!('qty' in(q.table||{}))&&q.input.phase===1&&q.count>9&&q.count<12&&!q.input.device2&&deviceOf(q,0)?.key==='mg5';
export const askOf=q=>q.version===VERSION&&q.table?.v===249&&!('qty' in q.table)?choice({phase:q.input.phase,brand:q.input.brand,count:q.count,device:q.input.device||'auto',device2:q.input.device2}):null;
// Both inverters side by side for each plan: price, CCC, total. A discount already agreed stays on both.
export async function sideBySide(q,plans){
 const c=askOf(q)||{no:'mg5',yes:'mg8',kw:[5,8]},kind=q.input.battery249==='genix'?'genix':'dyness',query={phase:q.input.phase,brand:q.input.phase===1?'Sungrow':q.input.brand,count:q.count,free:q.panelPromotion?.free||0,battery:kind,zone:isFar(q.input.area)};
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
 const c=askOf(q),d=c&&c[q.input.cccPick];
 for(const i of q.input.plans){const want=d&&(!c.first||i===0)?d:autoKey(q.input.phase,q.input.brand,q.count,i>0),have=deviceOf(q,i)?.key;if(have&&have!==want)return{i,have,want}}
 return null;
}"""+s[j:]
    wr('new/price-ui.mjs',s)
    # hourly output of one day, for the noon limit
    s=rd('new/quote-tools.mjs');s=r(s,"export function peak(result,powers){","export const output=result=>shape(result.sun).map(v=>v/100*result.kwp);\nexport function peak(result,powers){");wr('new/quote-tools.mjs',s)
    s=rd('new/price-ui.mjs')
    if not re.search(r"import \{[^}]*output",s):
        s=r(s,"const clippedMark",'') if 'const clippedMark' in s else s
        s=s.replace("return output(q).reduce","return tools.output(q).reduce")
    wr('new/price-ui.mjs',s)
    s=rd('new/company-new.mjs')
    s=r(s,"noText,hours,lasts,clock,powersOf} from","noText,hours,lasts,clock,powersOf,panelCount} from")
    s=r(s,"[Y.panel,'',()=>Y.pcs(q.count,watt)]","[Y.panel,'',()=>Y.pcs(q.count,watt),...(!same&&q.panelPromotion?.free?[()=>panelCount(q,l).replace(/^\d+ panels? (?:in total|semuanya) \((.+)\)$/,'$1')]:[])]")
    s=r(s,"[Y.promo(q.panelPromotion.paid,promo),18,700,C.wine]","[same?Y.promo(q.panelPromotion.paid,promo):panelCount(q,l).replace(/^\d+ panels? (?:in total|semuanya) \((.+)\)$/,'$1'),18,700,C.wine]")
    wr('new/company-new.mjs',s)
    s=rd('new/quote-ui.mjs')
    s=r(s,"cccText,mayCompare,compare8} from './price-ui.mjs?v=260'","cccText,smallOf,smallText,panelText,mayCompare,askOf,sideBySide,oldRule} from './price-ui.mjs?v=260'")
    s=r(s,"put(count,`${q.count}${say(' 片',' panels',' panel')} · ${q.kwp.toFixed(2)} kWp`);","put(count,panelText(q));")
    i=s.index("q.panelPromotion?.free?say(`付 ");j=s.index(":'',",i)+4
    s=s[:i]+s[j:]
    s=r(s," nights(node,q);extra(node);"," ask(node,q);before(node,q);nights(node,q);extra(node);")
    s=r(s,"el('p','q5-last'),el('p','q5-inv')","el('p','q5-last'),el('p','q5-panels'),el('p','q5-inv')")
    s=r(s," const d=deviceOf(q,i),b=q.battery?.brand;put("," put(face.querySelector('.q5-panels'),panelText(q));\n const d=deviceOf(q,i),b=q.battery?.brand;put(")
    s=r(s,"const fee=cccOf(q,i),ccc=face.querySelector('.q5-ccc');ccc.hidden=!fee;if(fee)put(ccc,cccText(fee.sen));","const fee=cccOf(q,i),small=smallOf(q,i),ccc=face.querySelector('.q5-ccc');ccc.hidden=!fee&&!small;put(ccc,fee?cccText(fee.sen):small?smallText(small):'');")
    s=r(s,"box.rows=await compare8(card.closest('.result-section').quoteResult)","box.rows=await sideBySide(card.closest('.result-section').quoteResult,[0])")
    i=s.index(" const cell=v=>v===null?");j=s.index("out.replaceChildren(table);\n}",i)+len("out.replaceChildren(table);\n}")
    s=s[:i]+""" out.replaceChildren(sideTable(box.rows));
}
// Two inverters beside each other, one block for each plan.
function sideTable(v){
 const table=el('table'),fee=v.fee===null?say('另外问','Ask','Tanya'):rm(v.fee),line=(cls,...t)=>{const r=el('tr',cls);t.forEach((x,i)=>{const c=el(i&&cls!=='head'?'td':'th','',x);if(!i||cls==='head')c.scope=i?'col':'row';r.append(c)});table.append(r)};
 line('head','',...v.kw.map(k=>k+' kW'));
 for(const r of v.rows){
  if(v.rows.length>1){const h=el('tr','plan'),c=el('th','',name(r.i));c.colSpan=3;c.scope='colgroup';h.append(c);table.append(h)}
  line('',say('系统价','System price','Harga sistem'),...r.price.map(rm));line('',say('CCC 申请费','CCC fee','Yuran CCC'),say('不用','None','Tiada'),fee);line('sum',say('总共','Total','Jumlah'),...r.total.map(x=>x===null?'—':rm(x)));
 }
 if(v.loss>=1)line('',say('中午少发，每月约少省','Less saved a month, noon limit','Kurang jimat sebulan, had tengah hari'),rm(v.loss),say('没有','None','Tiada'));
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
 put(box.lastChild,say('用现在的规则重算','Recalculate with today\\'s rule','Kira semula dengan peraturan kini'));
}"""+s[j:]
    wr('new/quote-ui.mjs',s)
    c=rd('new/quote-ui.css.src')
    c=r(c,"Q .q5-eight .sum :is(th,td){","""Q :is(.q5-ask,.q5-old){display:grid;gap:10px;margin:0 0 14px;padding:14px 16px;border:1px solid var(--q-line);border-radius:14px;background:var(--q-card);color:var(--q-text)}
Q .q5-ask>strong{font-size:16px;color:var(--q-text)}
Q .q5-asks{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
Q .q5-asks>button{display:grid;gap:2px;align-content:center;min-height:56px!important;padding:8px 12px!important;border:1px solid var(--q-line)!important;border-radius:10px!important;background:var(--q-field)!important;color:var(--q-text)!important;text-align:left;cursor:pointer;transition:transform .12s,background .2s}
Q .q5-asks>button:active{transform:scale(.97)}
Q .q5-asks>button b{font-size:15px;line-height:1.3;color:inherit}
Q .q5-asks>button span{font-size:13px;line-height:1.35;font-weight:500;color:var(--q-sub)}
Q .q5-asks>button[aria-pressed=true]{background:var(--q-gold)!important;border-color:var(--q-gold)!important;color:#1c1508!important}
Q .q5-asks>button[aria-pressed=true] span{color:#1c1508}
Q .q5-both[hidden]{display:none!important}
Q .q5-both{display:grid;gap:8px;max-width:640px}
Q .q5-both table{width:100%;border-collapse:collapse;font-size:15px;font-variant-numeric:tabular-nums;color:var(--q-text)}
Q .q5-both :is(th,td){padding:8px 0!important;border:0!important;border-top:1px solid var(--q-line)!important;background:none!important;text-align:right!important;font-weight:500;color:inherit!important}
Q .q5-both :is(th,td)+:is(th,td){padding-left:14px!important;white-space:nowrap}
Q .q5-both th:first-child{text-align:left!important;color:var(--q-sub)!important}
Q .q5-both tr:first-child :is(th,td){border-top:0!important;color:var(--q-sub)!important}
Q .q5-both .plan th{padding-top:14px!important;font-weight:700;color:var(--q-text)!important}
Q .q5-both .sum :is(th,td){font-weight:700;color:var(--q-gold)!important}
Q .q5-both p{margin:0;font-size:14px;color:var(--q-sub)}
Q .q5-old{border-color:var(--q-gold);grid-template-columns:minmax(0,1fr) auto;align-items:center}
Q .q5-old>p{margin:0;font-size:15px;line-height:1.5;color:var(--q-text)}
Q .q5-old>button{min-height:44px!important;padding:8px 16px!important;border:0!important;border-radius:10px!important;background:var(--q-gold)!important;color:#1c1508!important;font-size:15px!important;font-weight:700;cursor:pointer}
Q .plan-card .q5-face>.q5-panels{grid-column:1/-1!important;margin:0!important;font-size:14px!important;color:var(--q-text)!important}
@media(max-width:700px){Q .q5-asks{grid-template-columns:1fr}Q .q5-old{grid-template-columns:1fr}Q .q5-asks>button{min-height:52px!important}}
Q .q5-eight .sum :is(th,td){""")
    wr('new/quote-ui.css.src',c)
def site(d):
    o='out/'+d+'/quotation/'
    for f in('quote-tools','price-ui','company-new','quote-ui'):wr(o+f+'.mjs',rd('new/'+f+'.mjs'))
    c=rd('new/quote-ui.css.src');c=re.sub(r'(?<![\w-])Q (?=[.#:>])','html[data-q5] body #quote-app#quote-app#quote-app ',c).replace('Q = html[data-q5] body #quote-app#quote-app#quote-app ','');wr(o+'quote-ui.css',c)
    a=rd(o+'app.js')
    a=r(a,'`${s.paid} paid + ${s.free} free panels`:`${s.paid}'+u('＋')+'${s.free}'+u('片（含赠送）')+'`','`${e.count} panels in total (${s.paid} paid + ${s.free} free)`:`'+u('共')+' ${e.count} '+u('片（付')+' ${s.paid} + '+u('送')+' ${s.free}'+u('）')+'`')
    m=re.search(r'`Year-End Promotion \\xB7 \$\{ke\(e,!0\)\}',a);assert m
    a=a.replace(m[0],'`Year-End Promotion \\xB7 ${s.paid} paid + ${s.free} free panels',1)
    wr(o+'app.js',a)
    b=rd(o+'bm.mjs')
    b=r(b,".replace(/(\\d+) paid \\+ (\\d+) free panels?/g,'$1 bayar + $2 percuma')",".replace(/(\\d+) panels? in total \\((\\d+) paid \\+ (\\d+) free\\)/g,'$1 panel semuanya ($2 bayar + $3 percuma)').replace(/(?:Year|tahun)-End Promotion/g,'Promosi akhir tahun').replace(/(\\d+) installed in total/g,'$1 dipasang semuanya').replace(/(\\d+) paid \\+ (\\d+) free panels?/g,'$1 bayar + $2 percuma')")
    wr(o+'bm.mjs',b)
    c=rd(o+'customer-pdf.mjs')
    assert 'extraNote(result, language || lang())' in c;L='language || lang()'
    c=r(c,"${T.pcs(result.count)}${promo?.free ? ' (' + T.promo(promo.paid, promo.free) + ')' : ''}","${panelCount(result, LANGVAR)}")
    c=r(c,"[T.pcs(result.count), promo?.free ? T.promo(promo.paid, promo.free) : T.plan(p.batteries)]","[panelCount(result, LANGVAR), promo?.free ? '' : T.plan(p.batteries)]")
    c=c.replace('LANGVAR',L);c=r(c,"import {monthly,extraNote,","import {monthly,panelCount,extraNote,")
    wr(o+'customer-pdf.mjs',c)
if __name__=='__main__':
    if 'shared' in sys.argv:shared()
    for d in('beta','release'):
        if d in sys.argv:site(d)
