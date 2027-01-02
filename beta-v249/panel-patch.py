# 31 Dec 2026: 740W and 620W panels, home and commercial. Run once: python3 panel-patch.py
import re,sys
R='/home/claude/v249/'
def edit(path,pairs):
    s=open(R+path).read()
    for a,b,*n in pairs:
        n=n[0] if n else 1
        assert s.count(a)==n,(path,s.count(a),a[:90])
        s=s.replace(a,b)
    open(R+path,'w').write(s)
edit('new/quote-tools.mjs',[
("// ---- inverter limit, the company's rule: panels up to twice the inverter's kW, whole panels only\nconst PANEL=.655;",
"""// ---- the three panels on the price list. Warranty years and power left after 30 years are from the makers' data sheets.
export const PANELS={
 655:{w:655,brand:'LONGi',name:'LONGi Hi-MO 9',model:'LR8-66HYD-655M',years:15,keep:'88.85%',image:'/quotation/catalog/products/longi.png'},
 740:{w:740,brand:'Trina',name:'Trina Vertex N',model:'TSM-NEG21C.20',years:12,keep:'87.4%',image:'/quotation/catalog/products/trina.png'},
 620:{w:620,brand:'LONGi',name:'LONGi Hi-MO 7',model:'LR8-66HGD-620M',years:12,keep:'87.4%',image:'/quotation/catalog-20261028/longi7-product.png'}};
// 740 or 620 when chosen, undefined for the usual 655.
export const otherPanel=v=>+v===740||+v===620?+v:undefined;
export const panelOf=q=>{const w=Math.round((q?.settings?.panelKwp||.655)*1000);return PANELS[w]||{...PANELS[655],w,model:''}};
// The same wording with the product warranty of the panel in this quotation (all written texts say 15 years).
export const forPanel=(words,panel)=>{
 if(panel.years===15)return words;
 const fix=v=>typeof v==='string'?v.replace(/\\b15( ?年|-year| tahun)/g,panel.years+'$1'):Array.isArray(v)?v.map(fix):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).map(([k,x])=>[k,fix(x)])):v;
 return fix(words)};

// ---- inverter limit, the company's rule: panels up to twice the inverter's kW, whole panels only
const PANEL=.655;"""),
("export const limitOf=powers=>powers.reduce((s,p)=>s+Math.floor(2*p/PANEL+1e-9),0);","export const limitOf=(powers,w)=>powers.reduce((s,p)=>s+Math.floor(2*p/Math.max(PANEL,(otherPanel(w)||0)/1000)+1e-9),0);"),
("export const limitWord=p=>t(`最多 ${limitOf([p])} 片`,`up to ${limitOf([p])} panels`,`maks ${limitOf([p])} panel`);","export const limitWord=(p,w)=>t(`最多 ${limitOf([p],w)} 片`,`up to ${limitOf([p],w)} panels`,`maks ${limitOf([p],w)} panel`);"),
("'battery249','extras','cccPick','paymentScheduleId'","'battery249','extras','cccPick','panelW','paymentScheduleId'"),
("(panelCount(q,lang)+' · '+q.kwp","(panelCount(q,lang)+(otherPanel(q.input?.panelW)?' · '+panelOf(q).brand+' '+panelOf(q).w+'W':'')+' · '+q.kwp"),
])
edit('new/price-ui.mjs',[
("quote-tools.mjs?v=5","quote-tools.mjs?v=6",2),
("'device2','cccPick'];","'device2','cccPick','panelW'];"),
("export const choice=q=>q.device!=='auto'||q.device2?null:q.phase===1&&q.count>11&&q.count<16?",
"""// Another panel (q.w) counts as the number of 655W panels of the same size, rounded up.
const like=q=>q.w?Math.ceil(q.count*q.w/655-1e-9):q.count;
export const choice=q=>q.device!=='auto'||q.device2?null:q.phase===1&&like(q)>11&&like(q)<16?"""),
("q.phase===3&&q.brand==='DEYE'&&q.count>30&&q.count<37?{no:'deye15'","q.phase===3&&q.brand==='DEYE'&&like(q)>30&&like(q)<37?{no:'deye15'"),
("const deviceFor=(q,i)=>{const c=choice(q),d=chosen(q);return d&&(!c.first||i===0)?d:i===0&&five(q)?'mg5':q.device};",
"""const SIZES={1:['mg5','mg8','mg10'],DEYE:['deye8','deye12','deye15','deye20'],Sungrow:['mg10tl','mg15tl']};
// The same table as for 655W, then never larger than the panels.
const autoW=(q,i)=>{const list=SIZES[q.phase]||SIZES[q.brand];let k=list.indexOf(autoKey(q.phase,q.brand,like(q),i>0));while(k>0&&Number(list[k].match(/\\d+/)[0])>q.count*q.w/1000+1e-9)k--;return list[k]};
const deviceFor=(q,i)=>{const c=choice(q),d=chosen(q);return d&&(!c.first||i===0)?d:q.w&&q.device==='auto'?autoW(q,i):i===0&&five(q)?'mg5':q.device};"""),
(" const q={...query,pick},d=chosen(q);if(d&&!choice(q).first)",
""" const q={...query,pick},d=chosen(q);
 if(q.w){const use=[0,1,2,3,4].map(i=>deviceFor(q,i)),keys=[...new Set(use)],all=await Promise.all(keys.map(device=>fetchPlans({...query,device})));if(all.some(x=>x.rev!==all[0].rev))throw Error('Price mismatch');return{...all[0],plans:use.map((d,i)=>all[keys.indexOf(d)].plans[i])}}
 if(d&&!choice(q).first)"""),
("await desk('price','plans',()=>","await desk(query.w?'ci':'price',query.w?'home-plans':'plans',()=>"),
("export async function calculate(input,settings,calc,devices){\n const sale=input.sale249||null;","export async function calculate(input,settings,calc,devices){\n const sale=input.sale249||null,panel=tools.otherPanel(input.panelW);if(panel)settings={...settings,panelKwp:panel/1000,panelBrand:tools.PANELS[panel].name,panelModel:tools.PANELS[panel].model+' · '+panel+' Wp'};"),
("...(input.device2?{device2:input.device2}:{}),zone},want=","...(input.device2?{device2:input.device2}:{}),zone,...(tools.otherPanel(input.panelW)?{w:tools.otherPanel(input.panelW)}:{})},want="),
("...(query.device2?{d2:query.device2}:{}),...more[i]}})","...(query.device2?{d2:query.device2}:{}),...(query.w?{w:query.w}:{}),...more[i]}})"),
("q.input.phase===1&&q.count>9&&q.count<12&&!q.input.device2","q.input.phase===1&&sized(q)>9&&sized(q)<12&&!q.input.device2"),
("export const mayCompare=","const sized=q=>like({count:q.count,w:tools.otherPanel(q.input.panelW)});\nexport const mayCompare="),
("count:q.count,device:q.input.device||'auto',device2:q.input.device2}):null;","count:q.count,device:q.input.device||'auto',device2:q.input.device2,w:tools.otherPanel(q.input.panelW)}):null;"),
("battery:kind,zone:isFar(q.input.area)};\n const use=","battery:kind,zone:isFar(q.input.area),...(tools.otherPanel(q.input.panelW)?{w:tools.otherPanel(q.input.panelW)}:{})};\n const use="),
(" const c=askOf(q),d=c&&c[q.input.cccPick];\n for(const i of q.input.plans){const want=d&&(!c.first||i===0)?d:autoKey("," const c=askOf(q),d=c&&c[q.input.cccPick],w=tools.otherPanel(q.input.panelW);\n for(const i of q.input.plans){const want=d&&(!c.first||i===0)?d:w?autoW({phase:q.input.phase,brand:q.input.brand,count:q.count,w},i):autoKey("),
("tools.limitOf(tools.powersOf(deviceOf(result,i)));","tools.limitOf(tools.powersOf(deviceOf(result,i)),result.input.panelW);"),
(" box.replaceChildren(set);\n}",""" const panels=el('fieldset'),row=el('div'),now=tools.otherPanel(input.panelW)||655;panels.className='panel249';panels.append(el('legend',t('太阳板','Solar panel','Panel solar')),row);row.className='segmented';
 for(const p of Object.values(tools.PANELS).sort((a,b)=>(a.w!==655)-(b.w!==655)||b.w-a.w)){
  const on=p.w===now,b=button(`${p.brand} ${p.w}W`,()=>{if(!on)tools.lent()?.change({panelW:p.w===655?'':String(p.w),sale249:null,...(input.cccPick?{cccPick:''}:{})})});b.dataset.panel249=p.w;b.classList.toggle('selected',on);b.setAttribute('aria-pressed',String(on));row.append(b);
 }
 box.replaceChildren(set,panels);
}"""),
])
s=open(R+'new/price-ui.mjs').read()
# typed prices of the company editions: 740W is checked against its own unit price
a="r=await parent.readSalesPrice(window,query,'bound')}catch{const x=await desk('price','bound',()=>"
assert s.count(a)==1
s=s.replace(a,"r=await parent.readSalesPrice(window,query,'bound')}catch{const x=await desk(query.w>700?'ci':'price',query.w>700?'home-bound':'bound',()=>")
a=" const product=root.querySelectorAll('.quote-products article')[2],warranty=root.querySelectorAll('.quote-warranty article')[2];"
assert s.count(a)==1
open(R+'new/price-ui.mjs','w').write(s)
