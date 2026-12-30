import re
B='/home/claude/v249/';rd=lambda f:open(B+f,encoding='utf8').read()
def wr(f,s):open(B+f,'w',encoding='utf8').write(s)
def r(s,a,b,n=1):
    assert s.count(a)==n,(a[:70],s.count(a));return s.replace(a,b)
# desk
s=rd('new/desk.mjs');s=r(s,"numbers:'https://spower-quote-numbers-beta.weiqianchan33.workers.dev/'}","numbers:'https://spower-quote-numbers-beta.weiqianchan33.workers.dev/',ci:'https://spower-price-ci-beta.weiqianchan33.workers.dev/'}");wr('new/desk.mjs',s);wr('out/beta/desk.mjs',s)
# tools
s=rd('new/quote-tools.mjs')
s=r(s,"export const extraNote=(result,lang)=>{const v=extraLines(result,lang);return v.length?pick(lang,'附加项目：','Extra items: ','Item tambahan: ')+v.join(pick(lang,'；','; ','; ')):''};",
"""export const extraNote=(result,lang)=>{const v=extraLines(result,lang),c=cccNote(result,lang);return[v.length?pick(lang,'附加项目：','Extra items: ','Item tambahan: ')+v.join(pick(lang,'；','; ','; ')):'',c].filter(Boolean).join(pick(lang,'。','. ','. '))};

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
export function cccNote(result,lang=page(),ticked=result.input.plans){
 const c=result.table?.ccc,use=(ticked||[]).filter(i=>c?.on?.[i]);if(!use.length)return'';
 const names=use.map(i=>planName(i,lang));
 return cccText(c.sen,lang)+(use.length<ticked.length?pick(lang,`（只限${names.join('、')}）`,` (${names.join(', ')} only)`,` (${names.join(', ')} sahaja)`):'');
}""")
wr('new/quote-tools.mjs',s);wr('out/beta/quotation/quote-tools.mjs',s)
# prices
s=rd('new/price-ui.mjs')
s=r(s,"extra=await tools.extraFor(input,powers.map(p=>({powers:p})),quote.count),more=extra.parts;","[extra,ccc]=await Promise.all([tools.extraFor(input,powers.map(p=>({powers:p})),quote.count),tools.cccFor(input.phase,powers.map(p=>({powers:p})))]),more=extra.parts;")
s=r(s,"added:extra.cents,items:extra.items};\n return quote;\n}","""added:extra.cents,items:extra.items,...(ccc?{ccc}:{})};
 return quote;
}
// 10 to 12 panels, single phase, no battery: what the 8 kW inverter would cost beside the 5 kW one, with the CCC fee that comes with it.
export const mayCompare=q=>q.version===VERSION&&!('qty' in(q.table||{}))&&q.input.phase===1&&q.count>9&&q.count<13&&!q.input.device2&&deviceOf(q,0)?.key==='mg5';
export async function compare8(q){
 const kind=q.input.battery249==='genix'?'genix':'dyness',query={phase:1,brand:'Sungrow',count:q.count,free:q.panelPromotion?.free||0,battery:kind,device:'mg5',zone:isFar(q.input.area)};
 const [a,b,x5,x8,ccc]=await Promise.all([fetchPlans(query),fetchPlans({...query,device:'mg8'}),...[5,8].map(p=>tools.extraFor(q.input,[{powers:[p]}],q.count)),tools.cccFor(1,[{powers:[8]}])]);
 const now=q.plans[0].original,then=now+(b.plans[0].standard-a.plans[0].standard+x8.cents[0]-x5.cents[0])/100,fee=Number.isFinite(ccc?.sen)?ccc.sen/100:null;
 return[{kw:5,price:now,ccc:0,total:now},{kw:8,price:then,ccc:fee,total:fee===null?null:then+fee}];
}""")
wr('new/price-ui.mjs',s);wr('out/beta/quotation/price-ui.mjs',s)
# cards
s=rd('new/quote-ui.mjs')
s=r(s,"clock,noText} from './price-ui.mjs?v=260'","clock,noText,cccOf,cccText,mayCompare,compare8} from './price-ui.mjs?v=260'")
s=r(s,"el('p','q5-more249'),el('p','q5-last')","el('p','q5-more249'),el('p','q5-ccc'),el('p','q5-last')")
s=r(s," const until=face.querySelector('.q5-last');"," const fee=cccOf(q,i),ccc=face.querySelector('.q5-ccc');ccc.hidden=!fee;if(fee)put(ccc,cccText(fee.sen));if(i===0)eight(card,face,q);\n const until=face.querySelector('.q5-last');")
s=r(s,"// Battery by the hour. One day","""// 5 kW beside 8 kW, on request.
function eight(card,face,q){
 let box=face.querySelector('.q5-eight');if(!mayCompare(q)){box?.remove();return}
 if(!box){
  box=el('div','q5-eight');const b=el('button'),out=el('div');b.type='button';out.hidden=true;b.setAttribute('aria-expanded','false');box.append(b,out);face.append(box);
  b.onclick=async e=>{e.stopPropagation();if(!out.hidden){out.hidden=true;b.setAttribute('aria-expanded','false');soon();return}
   b.disabled=true;try{box.rows=await compare8(card.closest('.result-section').quoteResult);box.bad=false}catch{box.bad=true}b.disabled=false;out.hidden=false;b.setAttribute('aria-expanded','true');soon()};
 }
 const [b,out]=box.children;put(b,out.hidden?say('比较 8kW','Compare with 8 kW','Banding dengan 8 kW'):say('收起比较','Hide comparison','Sembunyi perbandingan'));if(out.hidden)return;
 const w=box.bad?say('拿不到价钱，请再按一次。','Prices could not be loaded. Press again.','Harga tidak dapat dimuatkan. Tekan sekali lagi.'):'',data=box.bad?w:JSON.stringify([box.rows,root.lang]);if(out.dataset.w===data)return;out.dataset.w=data;
 if(box.bad){out.replaceChildren(el('p','',w));return}
 const cell=v=>v===null?say('另外问','Ask','Tanya'):v?rm(v):say('不用','None','Tiada'),table=el('table'),line=(tag,...t)=>{const r=el('tr');t.forEach((v,i)=>{const c=el(i&&tag!=='head'?'td':'th','',v);c.scope=tag==='head'?'col':'row';if(i&&tag!=='head')c.removeAttribute('scope');r.append(c)});table.append(r);return r};
 line('head','',...box.rows.map(r=>r.kw+' kW'));line('',say('系统价','System price','Harga sistem'),...box.rows.map(r=>rm(r.price)));line('',say('CCC 申请费','CCC fee','Yuran CCC'),...box.rows.map(r=>cell(r.ccc)));line('',say('总共','Total','Jumlah'),...box.rows.map(r=>r.total===null?'—':rm(r.total))).className='sum';out.replaceChildren(table);
}
// Battery by the hour. One day""")
wr('new/quote-ui.mjs',s);wr('out/beta/quotation/quote-ui.mjs',s)
c=rd('new/quote-ui.css.src')
c=r(c,"@media print{Q .sale-strip,","""@media screen{
Q .plan-card .q5-face>.q5-ccc{margin:0!important;padding:8px 10px!important;border-radius:8px;background:color-mix(in srgb,var(--q-gold) 14%,transparent);font-size:14px!important;line-height:1.45!important;font-weight:600;color:var(--q-gold)!important}
Q .plan-card .q5-face>.q5-ccc[hidden]{display:none!important}
Q .q5-eight{display:grid;gap:8px}
Q .q5-eight>button{justify-self:start;min-height:44px!important;padding:6px 14px!important;border:1px solid var(--q-line)!important;border-radius:10px!important;background:none!important;color:var(--q-text)!important;font:600 14px/1.3 inherit;font-size:14px!important;cursor:pointer}
Q .q5-eight table{width:100%;border-collapse:collapse;font-size:14px;font-variant-numeric:tabular-nums;color:var(--q-text)}
Q .q5-eight :is(th,td){padding:7px 0!important;border:0!important;border-top:1px solid var(--q-line)!important;background:none!important;text-align:right!important;font-weight:500;color:inherit!important;white-space:nowrap}
Q .q5-eight tr:first-child :is(th,td){border-top:0!important;color:var(--q-sub)!important}
Q .q5-eight th:first-child{text-align:left!important;color:var(--q-sub)!important;white-space:normal}
Q .q5-eight .sum :is(th,td){font-weight:700;color:var(--q-gold)!important}
}
@media print{Q .sale-strip,""")
wr('new/quote-ui.css.src',c)
c=re.sub(r'(?<![\w-])Q (?=[.#:>])','html[data-q5] body #quote-app#quote-app#quote-app ',c).replace('Q = html[data-q5] body #quote-app#quote-app#quote-app ','')
old=rd('out/beta/quotation/quote-ui.css');wr('out/beta/quotation/quote-ui.css',c);print('css',len(old),len(c))
# old words, in app.js written as \\uXXXX
u=lambda t:''.join(ch if ord(ch)<128 else '\\u%04X'%ord(ch) for ch in t)
a=rd('out/beta/quotation/app.js')
Z='单相超过 5kW、三相超过 15kW，要另加 CCC 申请费。';E='A separate CCC fee applies above 5 kW (single phase) or 15 kW (three phase).';M='Yuran CCC berasingan dikenakan melebihi 5 kW (fasa tunggal) atau 15 kW (tiga fasa).'
for x,y,n in [('；所有 CCC Fee 已取消（RM0）。','；'+Z,3),('；所有规格均不再加 CCC Fee。','；'+Z,2),('CCC Fee 为 RM0。',Z,1)]:a=r(a,u(x),u(y),n)
n=a.count('CCC fees are RM0.');a=a.replace('CCC fees are RM0.',E);print('en',n)
a=r(a,'let oe=[book.extraLines(a,l.language==="ms"?"ms":f?"en":"zh",d).join("\\n"),','let oe=[book.extraLines(a,l.language==="ms"?"ms":f?"en":"zh",d).join("\\n"),book.cccNote(a,l.language==="ms"?"ms":f?"en":"zh",d),')
wr('out/beta/quotation/app.js',a)
b=rd('out/beta/quotation/bm.mjs');print('ms',b.count('CCC fees are RM0.'),b.count('Caj CCC ialah RM0.'));b=b.replace('CCC fees are RM0.',E).replace('Caj CCC ialah RM0.',M);wr('out/beta/quotation/bm.mjs',b)
