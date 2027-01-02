import shutil
B='/home/claude/v249/'
def ed(f,rs):
    s=open(B+f,encoding='utf8').read()
    for a,b in rs:
        assert s.count(a)==1,(f,a[:90],s.count(a));s=s.replace(a,b)
    open(B+f,'w',encoding='utf8').write(s)
ed('new/ci-ui.mjs',[
("years:'',count:null,discount:0};","years:'',count:null,discount:0,carry:null,mine:0};"),
("const DRAFT=","""// Equipment brought over from a home quotation: {on,ok,count,d:[inverter keys],b:battery kind,n:batteries,from,notes}. While it is on, the
// commercial price uses this inverter and battery as they are; ok means the seller has confirmed the hours, days and tariff.
const HELD={dyness:['Dyness','PowerBrick Plus',16.076],genix:['GenixGreen','ES-BOX12 MAX+',16.08]};
const held=(s=S)=>s.carry?.on?s.carry:null;
export const batName=p=>p.carry?HELD[p.carry.b].slice(0,2).join(' '):'STACK314';
const DRAFT="""),
("count:null,discount:0}}catch{}","count:null,discount:0};if(held())S.count=S.carry.count}catch{}"),
("batteries:Math.round(n(s.batteries,0,0,45)),","batteries:held(s)?held(s).n:Math.round(n(s.batteries,0,0,45)),"),
("""<div id="cards" class="fresh"></div>""","""<section id="carry" class="card" hidden><div class="top"><h2>${t('从住家报价带过来','Brought over from the home quotation','Dibawa dari sebut harga kediaman')}</h2><button type="button" data-a="drop">${t('清掉','Clear','Kosongkan')}</button></div><p id="carryV"></p><div class="seg" role="group"><button type="button" data-a="held">${t('用带过来的设备','Keep this equipment','Guna peralatan ini')}</button><button type="button" data-a="auto">${t('自动配','Choose automatically','Pilih automatik')}</button></div><ul id="carryN" class="s"></ul><div id="carryC"><p id="carryW"></p><div class="acts"><button type="button" class="main" data-a="sure">${t('没错，用这个','Correct, use this','Betul, guna ini')}</button><button type="button" data-a="mend">${t('去改','Change','Ubah')}</button></div></div></section><div id="cards" class="fresh"></div>"""),
("""<p id="msg" role="status" hidden></p>""","""<p id="msg" role="status" hidden></p><p id="warn" role="status" hidden></p>"""),
("<button type=\"button\" data-a=\"share\">","<button type=\"button\" data-a=\"full\">${t('完整版方案','Full proposal','Cadangan penuh')}</button><button type=\"button\" data-a=\"share\">"),
(" S[k]=x.type==='radio'&&k!=='type'&&k!=='pdf'?+x.value:x.value;"," S[k]=x.type==='radio'&&k!=='type'&&k!=='pdf'?+x.value:x.value;S.mine=1;"),
("Math.round(n(x.value,1))):null;else if(k!=='discount')S.count=null;","Math.round(n(x.value,1))):null;else if(k!=='discount')S.count=null;\n  if(held()){if(k==='count'&&S.count)S.carry.count=S.count;else S.count=S.carry.count}"),
("$('[data-k=count]').value=S.count;later(160)}","if(held())S.carry.count=S.count;$('[data-k=count]').value=S.count;store();later(160)}"),
("  else if(a==='eye')","""  else if(a==='held'||a==='auto'){if(S.carry.on===(a==='held'))return;S.carry.on=a==='held';S.discount=0;if(S.carry.on)S.count=S.carry.count;else{S.batteries=0;$('[data-k=batteries]').value=0;S.count=S.carry.count}store();later(0)}
  else if(a==='drop'){S={...BLANK,pdf:S.pdf};kept=null;store();frame();later(0)}
  else if(a==='sure'){S.carry.ok=true;store();paint()}
  else if(a==='mend'){$('#d-more').open=true;$('[data-k=open]').scrollIntoView({block:'center',behavior:calm.matches?'auto':'smooth'});$('[data-k=open]').focus({preventScroll:true})}
  else if(a==='full')full();
  else if(a==='eye')"""),
("const q={...x,top,...(S.count?{count:S.count}:{})};","const h=held(),q={...x,top,...(S.count?{count:S.count}:{}),...(h?{count:h.count,carry:{d:h.d,b:h.b}}:{})};"),
("const b=Math.round(n(S.batteries,0));$('#moreV')","const b=facts(S).batteries;$('[data-k=batteries]').disabled=!!held();$('#moreV')"),
("$('#msg').hidden=!msg;$('#msg').textContent=msg;","$('#msg').hidden=!msg;$('#msg').textContent=msg;paintCarry(p);const ra=p?.carry&&p.inv?p.kwp/p.inv.kw:0,over=ra>2+1e-9,wait=!!held()&&!held().ok;\n $('#warn').hidden=!(ra>1.6+1e-9);$('#warn').textContent=over?t(`板太多：${p.kwp.toFixed(2)} kWp 是逆变器的 ${ra.toFixed(2)} 倍，超过 2 倍，不能出 PDF。请减少片数，或改回自动配。`,`Too many panels: ${p.kwp.toFixed(2)} kWp is ${ra.toFixed(2)} times the inverter, above 2. No PDF can be made. Use fewer panels or choose automatically.`,`Terlalu banyak panel: ${p.kwp.toFixed(2)} kWp ialah ${ra.toFixed(2)} kali inverter, melebihi 2. PDF tidak boleh dibuat. Kurangkan panel atau pilih automatik.`):ra>1.6?t(`板是逆变器的 ${ra.toFixed(2)} 倍，超过 1.6 倍，中午发电会受逆变器限制。`,`The panels are ${ra.toFixed(2)} times the inverter, above 1.6; the inverter will limit the output around noon.`,`Panel ialah ${ra.toFixed(2)} kali inverter, melebihi 1.6; inverter akan mengehadkan penjanaan tengah hari.`):'';"),
("$(`[data-a=${a}]`).disabled=!ok||!!p.low||busy;","$(`[data-a=${a}]`).disabled=!ok||!!p.low||busy||wait||over;$('[data-a=full]').disabled=$('[data-a=pdf]').disabled;"),
("...(p.batteries?E.openDay({gen:e.gen,work:L.work,days:x.days,...run(p)}):{})};\n","...dayOf(p,e,L,x)};\n"),
("const clean=p=>","// With batteries, or an inverter smaller than the panels, the chart follows the limits of the equipment.\nconst dayOf=(p,e,L,x)=>{if(!p.batteries&&!p.carry)return{};const d=E.openDay({gen:e.gen,work:L.work,days:x.days,...run(p)});return p.batteries?d:{direct:d.direct}};\nconst clean=p=>"),
("...(r.plan.batteries?E.openDay({gen:e.gen,work:L.work,days:x.days,...run(r.plan)}):{}),wk:S.wk","...dayOf(r.plan,e,L,x),wk:S.wk"),
("line(t('电池 ','Battery ','Bateri ')+'STACK314 × '+p.batteries,l.module)+line(t('电池控制盒 ','Battery control box ','Kotak kawalan bateri ')+'SBDU × '+p.boxes,l.box)","line(t('电池 ','Battery ','Bateri ')+batName(p)+' × '+p.batteries,l.module)+(p.boxes?line(t('电池控制盒 ','Battery control box ','Kotak kawalan bateri ')+'SBDU × '+p.boxes,l.box):'')"),
("(p.batteries?` + STACK314 × ${p.batteries}`:'')","(p.batteries?` + ${batName(p)} × ${p.batteries}`:'')"),
("' · STACK314 × '+r.plan.batteries","' · '+batName(r.plan)+' × '+r.plan.batteries"),
("+'Dyness STACK314 × '+p.batteries:null","+(p.carry?'':'Dyness ')+batName(p)+' × '+p.batteries:null"),
("async function pdf(kind,b){","""// What came over and what did not, so nothing is dropped without a word.
function paintCarry(p){
 const c=S.carry,o=$('#carry');o.hidden=!c;if(!c)return;const N=c.notes||{},k=HELD[c.b],inv=c.names||c.d.join(' + ');
 $('#carryV').textContent=`${c.from?c.from+' · ':''}${t(c.count+' 片',c.count+' panels',c.count+' panel')} · ${inv}${c.n?` · ${k[0]} ${k[1]} × ${c.n}`:''}`;
 $('[data-a=held]').setAttribute('aria-pressed',String(!!c.on));$('[data-a=auto]').setAttribute('aria-pressed',String(!c.on));
 const list=[t('价钱已换成公司商业的算法，跟住家价不一样。','The price now follows the company\\'s commercial rules, so it differs from the home price.','Harga kini mengikut kaedah komersial syarikat, jadi berbeza daripada harga kediaman.'),
  N.rebate&&t('SuRIA 回扣只给住家，这里没有算进去。','The SuRIA rebate is for homes only; it is not counted here.','Rebat SuRIA hanya untuk kediaman; tidak dikira di sini.'),
  N.free&&t(`住家送 ${N.free} 片的优惠没有带过来，${c.count} 片都算钱。`,`The ${N.free} free panel${N.free>1?'s were':' was'} not brought over; all ${c.count} panels are charged.`,`${N.free} panel percuma tidak dibawa; semua ${c.count} panel dikenakan harga.`),
  N.ccc&&t('住家那份有 CCC。商业要不要 CCC，请跟公司确认。','The home quotation has CCC. Ask the company whether a commercial system needs it.','Sebut harga kediaman ada CCC. Sahkan dengan syarikat sama ada sistem komersial memerlukannya.'),
  N.markup&&t(`住家自己加价 ${rm(N.markup)}，没有带过来。`,`Your home markup of ${rm(N.markup)} was not brought over.`,`Tambahan harga kediaman ${rm(N.markup)} tidak dibawa.`),
  N.offer&&t('住家改过的价钱没有带过来，这里用标准价。','The changed home price was not brought over; the standard price is used here.','Harga kediaman yang diubah tidak dibawa; harga standard digunakan di sini.'),
  N.extra&&t(`住家的附加收费 ${rm(N.extra)} 没有带过来，需要的话另外报。`,`The extra charges of ${rm(N.extra)} were not brought over; quote them separately if needed.`,`Caj tambahan ${rm(N.extra)} tidak dibawa; sebut harga berasingan jika perlu.`)].filter(Boolean);
 $('#carryN').innerHTML=list.map(x=>`<li>${text(x)}</li>`).join('');
 const x=facts(S),two=v=>String(v).padStart(2,'0')+':00';$('#carryC').classList.toggle('done',!!c.ok);$('#carryC').hidden=!c.on;$('#carryC .acts [data-a=sure]').hidden=!!c.ok;
 $('#carryW').textContent=(c.ok?t('已确认：','Confirmed: ','Disahkan: '):t('省电要重新算，请先确认：','The saving is worked out again. Please confirm first: ','Penjimatan dikira semula. Sila sahkan dahulu: '))+t(`${two(x.open)} 开门，${two(x.close)} 关门，每周 ${S.wk} 天，电价 ${rm(x.tariff,3)}/kWh`,`open ${two(x.open)}, close ${two(x.close)}, ${S.wk} days a week, tariff ${rm(x.tariff,3)}/kWh`,`buka ${two(x.open)}, tutup ${two(x.close)}, ${S.wk} hari seminggu, tarif ${rm(x.tariff,3)}/kWh`);
}
// A home plan comes in. The home quotation itself is not touched.
export function take(d){
 const near=AREAS.reduce((a,[,v],i)=>Math.abs(v-d.sun)<Math.abs(AREAS[a][1]-d.sun)?i:a,0);
 S={...BLANK,pdf:S.pdf,name:d.name,phone:d.phone,address:d.address,bill:d.bill,area:near,mine:1,count:d.count,carry:{on:true,ok:false,count:d.count,d:d.d,b:d.b,n:d.n,names:d.names,from:d.from,notes:d.notes}};
 kept=null;store();if(!R)return;frame();show('new');later(0);R.host.scrollIntoView({block:'start',behavior:calm.matches?'auto':'smooth'});
}
const ask1=w=>{tell(w);const m=$('#warn');m.hidden=false;m.textContent=w;m.scrollIntoView({block:'center',behavior:calm.matches?'auto':'smooth'})};
const doc=(r,p=r.plan)=>{const x=facts(S),L=E.load(x),e=E.energy({kwp:p.kwp,sun:x.sun,work:L.work,off:L.off,days:x.days,...run(p)});return{plan:p,facts:x,gen:e.gen,work:L.work,total:e.total,...dayOf(p,e,L,x),wk:S.wk,name:S.name.trim(),address:S.address.trim(),type:S.type,years:+S.years,quoteNo:r.quoteNo,quoteRev:r.quoteRev,at:r.at,inverter:invName(p)}};
// The full proposal: the same 11 pages as the PDF, shown first. Opened from the button in the top bar, from here, or from the home editor's list.
export async function full(){
 const p=data?.plan;
 for(let i=0;i<60&&(busy||!data&&!failed);i++)await new Promise(d=>setTimeout(d,150));
 if(!S.mine){ask1(t('还没有商业报价。请先填每月电费和营业时间，再按“完整版方案”。','There is no commercial quotation yet. Enter the monthly bill and opening hours, then press Full proposal.','Belum ada sebut harga komersial. Isi bil bulanan dan waktu operasi, kemudian tekan Cadangan penuh.'));return}
 if(held()&&!held().ok){ask1(t('请先确认上面的营业时间和电价。','Confirm the opening hours and tariff first.','Sahkan waktu operasi dan tarif dahulu.'));$('#carry').scrollIntoView({block:'start'});return}
 if($('[data-a=pdf]').disabled){($('#msg').hidden?$('#warn'):$('#msg')).scrollIntoView({block:'center'});return}
 const box=document.createElement('dialog');box.id='full';box.setAttribute('aria-label',t('完整版方案','Full proposal','Cadangan penuh'));
 box.innerHTML=`<header><strong>${t('商业版 · 完整 11 页','Commercial · full 11 pages','Komersial · penuh 11 halaman')}</strong><button type="button" data-f="shut">${t('关闭','Close','Tutup')}</button></header><div class="fbar"><label>${t('PDF 语言','PDF language','Bahasa PDF')}<select data-f="pdf">${[['zh','中文'],['en','English'],['ms','Bahasa Melayu']].map(([v,w])=>opt(v,w,v===tongue())).join('')}</select></label><label>${t('逆变器保固','Inverter warranty','Waranti inverter')}<select data-f="years">${S.years?'':opt('',t('请选','Choose','Pilih'),true)}${[5,10].map(v=>opt(v,t(v+' 年',v+' years',v+' tahun'),+S.years===v)).join('')}</select></label><button type="button" class="main" data-f="pdfgo">${t('下载 PDF','Download PDF','Muat turun PDF')}</button><button type="button" data-f="share">${t('分享 PDF','Share PDF','Kongsi PDF')}</button><p class="s" role="status"></p></div><div class="sheets"></div>`;
 R.append(box);let turn=0,urls=[];const say=w=>{box.querySelector('[role=status]').textContent=w},f=k=>box.querySelector(`[data-f=${k}]`),free=()=>{urls.forEach(URL.revokeObjectURL);urls=[]};
 const draw=async()=>{const me=++turn;for(const k of['pdfgo','share'])f(k).disabled=!S.years;if(!S.years){say(t('先选逆变器保固是 5 年还是 10 年。','Choose a 5 or 10-year inverter warranty first.','Pilih waranti inverter 5 atau 10 tahun dahulu.'));return}
  say(t('正在准备预览…','Preparing the preview…','Menyediakan pratonton…'));
  try{const m=await import('./ci-pdf.mjs?v=3'),pages=await m.sheets(doc({plan:data.plan,quoteNo:kept?.quoteNo||'',quoteRev:kept?.quoteRev,at:kept?.at||new Date().toISOString()}),tongue(),innerWidth<=700?.7:.85);if(me!==turn||!box.isConnected)return;const fresh=[],list=[];
   for(const {c} of pages){const u=URL.createObjectURL(await new Promise(k=>c.toBlob(k,'image/jpeg',.9)));c.width=c.height=0;fresh.push(u);const i=new Image();i.src=u;i.alt=`${list.length+1} / ${pages.length}`;list.push(i)}
   if(me!==turn||!box.isConnected){fresh.forEach(URL.revokeObjectURL);return}free();urls=fresh;box.querySelector('.sheets').replaceChildren(...list);say('')}
  catch(e){console.error(e);if(me===turn)say(t('预览打不开，请再选一次语言。','The preview could not be shown. Choose the language again.','Pratonton tidak dapat dipaparkan. Pilih bahasa sekali lagi.'))}};
 const sync=(k,v)=>{S[k]=v;store();const r=$(`[name=${k}][value="${v}"]`);if(r)r.checked=true;$('#years').classList.remove('ask')};
 f('pdf').onchange=()=>{sync('pdf',f('pdf').value);draw()};f('years').onchange=()=>{if(!f('years').value)return;sync('years',+f('years').value);draw()};
 f('shut').onclick=()=>box.close();box.onclose=()=>{turn++;free();box.remove()};
 for(const [k,a] of[['pdfgo','pdf'],['share','share']])f(k).onclick=async()=>{say(t('正在制作 PDF…','Creating the PDF…','Menyediakan PDF…'));await pdf(a,f(k));say(note)};
 box.showModal();draw();
}
async function pdf(kind,b){"""),
("import('./ci-pdf.mjs?v=2'),x=facts(S),L=E.load(x),e=E.energy({kwp:r.plan.kwp,sun:x.sun,work:L.work,off:L.off,days:x.days,...run(r.plan)});","import('./ci-pdf.mjs?v=3');"),
("m.make({plan:r.plan,facts:x,gen:e.gen,work:L.work,total:e.total,...dayOf(r.plan,e,L,x),wk:S.wk,name:S.name.trim(),address:S.address.trim(),type:S.type,years:+S.years,quoteNo:r.quoteNo,quoteRev:r.quoteRev,at:r.at,inverter:invName(r.plan)},tongue())","m.make(doc(r),tongue())"),
("@media(max-width:700px){#cards{","""#warn{padding:12px 14px;border-radius:10px;background:#ffd98a1f;color:#ffe2a0}#carry{display:grid;gap:12px;border-color:var(--q-gold)}#carry .seg{display:grid;grid-template-columns:1fr 1fr}#carry .seg button{border:0;min-height:44px;padding:4px 8px;color:var(--q-text)}#carry .seg [aria-pressed=true]{background:var(--q-gold);color:#1c1508}#carryC{display:grid;gap:10px;padding:12px 14px;border-radius:10px;background:#ffd98a1f}#carryC.done{background:none;padding:0}
#full{width:min(1000px,100vw);max-width:none;height:100dvh;max-height:none;margin:0 auto;padding:0;border:0;background:#0e1126;color:var(--q-text,#f5f7fa);overflow:auto;overscroll-behavior:contain}#full::backdrop{background:#000b}#full header{position:sticky;top:0;z-index:1;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 16px;background:#0e1126;border-bottom:1px solid #ffffff24;font-size:17px}.fbar{display:flex;flex-wrap:wrap;gap:12px;align-items:end;padding:14px 16px}.fbar label{flex:1 1 150px;max-width:220px}.fbar p{flex-basis:100%;min-height:21px}.fbar .main{background:var(--q-gold,#f6ce89);color:#1c1508}.sheets{display:grid;gap:14px;padding:0 16px 32px;justify-items:center}.sheets img{display:block;width:100%;max-width:820px;height:auto;background:#fff;border-radius:4px}
@media(max-width:700px){#cards{"""),
])
ed('new/ci-pdf.mjs',[
("export async function make(d,language){","// Pages as pictures at the given size; make() binds the same pages into the file.\nexport const make=async(d,language)=>{const Y=X[language]||X.en;return new File([await bind(await sheets(d,language,1.5))],[d.name.replace(/[\\\\/:*?\"<>|]/g,' ').trim(),Y.file[d.type]||Y.file.commercial].filter(Boolean).join(' ')+'.pdf',{type:'application/pdf'})};\nconst HELD={dyness:{brand:'Dyness',model:'PowerBrick Plus',batteryNominal:16.076,batteryUsable:14.4},genix:{brand:'GenixGreen',model:'ES-BOX12 MAX+',batteryNominal:16.08,batteryUsable:14.4}};\nexport async function sheets(d,language,scale){"),
("battery:{brand:'Dyness'}","battery:own||{brand:'Dyness'}"),
("let adviser={};try{","const own=p.carry?HELD[p.carry.b]:null,cells=()=>own?`${own.brand} ${own.model} · ${p.batteries}${language==='zh'?' 粒':language==='ms'?' unit':p.batteries>1?' units':' unit'} × ${own.batteryNominal} kWh`:Y.bat(p.batteries,p.boxes);let adviser={};try{"),
("[p.batteries?Y.bat(p.batteries,p.boxes):Y.none,'']","[p.batteries?cells():Y.none,'']"),
("[['Dyness STACK314',Y.bat(p.batteries,p.boxes).replace('Dyness STACK314 · ',''),Y.b]]","[own?[own.brand+' '+own.model,cells().split(' · ')[1],Y.b]:['Dyness STACK314',Y.bat(p.batteries,p.boxes).replace('Dyness STACK314 · ',''),Y.b]]"),
(" const pages=await renderNew("," return renderNew("),
("words,front},1.5);","words,front},scale);"),
])
s=open(B+'new/ci-pdf.mjs').read();i=s.index("words,front},scale);")+len("words,front},scale);");j=s.index("\n}",i);s=s[:i]+s[j:];open(B+'new/ci-pdf.mjs','w').write(s)
ed('new/ci.mjs',[
("html[data-ci] #open-full-proposal{display:none!important}",""),
("import('./ci-ui.mjs?v=3')","import('./ci-ui.mjs?v=4')"),
("let queued=false;const soon","""// A home plan turned into a commercial one, or the full proposal asked for in commercial mode. The home page only sends the plan's own data.
const toCi=async work=>{kind='ci';try{localStorage.setItem(KEY,kind)}catch{}app.querySelector('.top-tabs button')?.click();await draw();for(let i=0;i<80&&(!ui||box.hidden);i++)await new Promise(d=>setTimeout(d,100));if(ui&&!box.hidden)work()};
document.addEventListener('spower-to-ci',e=>{const d=structuredClone(e.detail);toCi(()=>d.full?ui.full():ui.take(d))});
document.addEventListener('click',e=>{if(root.hasAttribute('data-ci')&&e.target.closest?.('#open-full-proposal')){e.stopImmediatePropagation();e.preventDefault();toCi(()=>ui.full())}},true);
let queued=false;const soon"""),
])
for f in('ci-ui.mjs','ci-pdf.mjs','ci.mjs'):shutil.copy(B+'new/'+f,B+'out/beta/quotation/'+f)
ed('out/beta/quotation/customer-pdf.mjs',[
("edition.prepend(newOption,newcoOption,new5Option);","edition.prepend(newOption,newcoOption,new5Option);const ciOption=new Option('','ci');new5Option.after(ciOption);"),
("name(O('personal'),","name(ciOption,'商业版 · 完整 11 页（中文 / English / BM）','Commercial · full 11 pages (three languages)','Komersial · penuh 11 halaman (tiga bahasa)');name(O('personal'),"),
("const choice=native.get.call(edition),next=","const choice=native.get.call(edition);if(choice==='ci'){native.set.call(edition,mode||'personal');editor.querySelector('#proposal-close').click();document.dispatchEvent(new CustomEvent('spower-to-ci',{detail:{full:true}}));return}const next="),
("new5Option.remove();","new5Option.remove();ciOption.remove();"),
])
