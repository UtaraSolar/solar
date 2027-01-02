# 31 Dec 2026: APsystems micro inverters for homes without a battery. Run once.
exec(open('/home/claude/v249/panel-patch.py').read().split("edit('new/quote-tools.mjs'")[0])
# (the change of the private price service is not kept here)
edit('new/quote-tools.mjs',[
("// ---- inverter limit, the company's rule","""// ---- APsystems micro inverters: one DS3D-H for every four panels, one DS3-H for the last two. Even counts only, never with a battery.
export const microOf=(n,phase)=>{const four=Math.floor(n/4),two=n%4?1:0;return{brand:'APsystems',model:[four&&`DS3D-H × ${four}`,two&&`DS3-H × ${two}`].filter(Boolean).join(' + '),power:Math.round((four*2+two*.96)*100)/100,phase}};
export const microWord=()=>t('APsystems 微逆变器（没有电池的方案）','APsystems micro inverters (plan without a battery)','Mikroinverter APsystems (pelan tanpa bateri)');

// ---- inverter limit, the company's rule"""),
])
edit('new/price-ui.mjs',[
("const deviceFor=(q,i)=>{","const deviceFor=(q,i)=>{if(q.device==='micro')return i===0?'micro':q.w?autoW(q,i):'auto';"),
(" if(q.w){const use="," // Micro inverters only stand in the plan without a battery; the other plans keep the automatic inverter.\n if(q.device==='micro'){const [one,rest]=await Promise.all([fetchPlans(query),load({...query,device:'auto'})]);if(one.rev!==rest.rev)throw Error('Price mismatch');return{...rest,plans:[one.plans[0],...rest.plans.slice(1)]}}\n if(q.w){const use="),
("await desk(query.w?'ci':'price',query.w?'home-plans':'plans',()=>","await desk(query.w||query.device==='micro'?'ci':'price',query.w||query.device==='micro'?'home-plans':'plans',()=>"),
("async function advise(input,settings,calc,devices){\n const quote=await price(input,settings,calc,devices);\n","async function advise(input,settings,calc,devices){\n const quote=await price(input,settings,calc,devices);\n if(input.device==='micro')return quote;\n"),
(" const zone=isFar(input.area),query="," const micro=input.device==='micro',kit=micro?{...devices,micro:tools.microOf(quote.count,input.phase)}:devices;\n if(micro&&quote.count%2){\n  if(input.mode==='manual')throw Error(t('微逆变器只能配双数的板，请加一片或减一片。','Micro inverters need an even number of panels. Add or remove one.','Mikroinverter perlukan bilangan panel genap. Tambah atau kurangkan satu.'));\n  const even=await price({...input,mode:'manual',count:quote.count-1},settings,calc,devices);even.input={...even.input,mode:input.mode,count:input.count};even.suggested=quote.suggested;return even;\n }\n const zone=isFar(input.area),query="),
("...(input.device2?{device2:input.device2}:{}),zone,","...(input.device2&&!micro?{device2:input.device2}:{}),zone,"),
("data.plans.map(p=>[devices[p.device]?.power,","data.plans.map(p=>[kit[p.device]?.power,"),
("const row=data.plans[i],spec=devices[row.device];","const row=data.plans[i],spec=kit[row.device];"),
(" const uses=kinds.map(k=>plans.find(p=>p.device.key===k)),"," const uses=kinds.map(k=>plans.find(p=>p.device.key===k)),brands=[...new Set(uses.map(p=>p.device.brand))],"),
(" return {...uses[0].device,key:'mixed',"," return {...uses[0].device,brand:brands.join(' / '),key:'mixed',"),
(" if(result.battery?.brand!=='GenixGreen')return;"," if(result.device?.key==='micro'){const i=root.querySelectorAll('.quote-products article')[1]?.querySelector('img');if(i)i.src='/quotation/catalog/products/ds3d-machine-v2.png'}\n if(result.battery?.brand!=='GenixGreen')return;"),
])
edit('new/quote-ui.mjs',[
("panels(node.quoteResult.count-1)","panels(node.quoteResult.count-(node.quoteResult.input.device==='micro'?2:1))"),
("panels(node.quoteResult.count+1)","panels(node.quoteResult.count+(node.quoteResult.input.device==='micro'?2:1))"),
("less.disabled=q.count<=least;more.disabled=q.count>=60;","{const s=q.input.device==='micro'?1:0;less.disabled=q.count-s<=least;more.disabled=q.count+s>=60}"),
("put(lim,(over?","put(lim,(d.key==='micro'?say('DS3D-H 一台接 4 片，DS3-H 一台接 2 片','DS3D-H takes 4 panels, DS3-H takes 2','DS3D-H untuk 4 panel, DS3-H untuk 2'):over?"),
])
for k in('beta','release'):
    edit(f'out/{k}/quotation/app.js',[("f.value=l.device,f.value||(l.device=\"auto\",f.value=\"auto\");","f.add(new Option(book.microWord(),\"micro\")),f.value=l.device,f.value||(l.device=\"auto\",f.value=\"auto\");")])
    edit(f'out/{k}/quotation/customer-pdf.mjs',[("inv: device(dev) && device(dev) + '.webp',","inv: dev.key === 'micro' ? '../catalog/products/ds3d-machine-v2.png' : device(dev) && device(dev) + '.webp',")])
    edit(f'out/{k}/account.mjs',[("query?.spec?.w||","query?.spec?.w||query?.spec?.d==='micro'||"),("x=>x?.spec?.w)","x=>x?.spec?.w||x?.spec?.d==='micro')")])
    edit(f'out/{k}/carry.mjs',[(" pick('inverterModelPicker',d.inverter.brand,d.inverter.model);add('inverterQty',1);"," const micro=d.inverter.brand==='APsystems'&&/^(DS3D?-H) × (\\d+)$/.exec(d.inverter.model);pick('inverterModelPicker',d.inverter.brand,micro?micro[1]:d.inverter.model);if(micro||d.inverter.brand!=='APsystems')add('inverterQty',micro?micro[2]:1);")])
