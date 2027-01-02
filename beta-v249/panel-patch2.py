import re
exec(open('/home/claude/v249/panel-patch.py').read().split("edit('new/quote-tools.mjs'")[0])
P='tools.panelOf(result)'
edit('new/price-ui.mjs',[
("export function pdf(root,result,en){\n","""export function pdf(root,result,en){
 const panel=tools.otherPanel(result.input.panelW)&&tools.panelOf(result);
 if(panel){
  const [item]=root.querySelectorAll('.quote-products article'),[cover]=root.querySelectorAll('.quote-warranty article');
  if(item){item.querySelector('img').src=panel.image;item.querySelector('h3').textContent=panel.name}
  if(cover){cover.querySelector('h3').textContent=panel.brand+' Solar Panel';const p=cover.querySelectorAll('p');p[0].textContent=en?`${panel.years}-year product · 30-year performance`:`${panel.years}年产品保固 · 30年性能保固`;p[1].textContent=en?`About ${panel.keep} power left after 30 years`:`30年后约剩 ${panel.keep} 功率`}
 }
"""),
])
edit('new/quote-ui.mjs',[
("price-ui.mjs?v=260","price-ui.mjs?v=261"),
("limitOf([d.power])","limitOf([d.power],l.panelW)",3),
("key=[root.lang,l.phase,l.brand,l.device2||''].join()","key=[root.lang,l.phase,l.brand,l.device2||'',l.panelW||''].join()"),
("most=limitOf(powers)","most=limitOf(powers,q.input.panelW)"),
("bill:q.input.bill,sun:q.sun,count:q.count,d:keys","bill:q.input.bill,sun:q.sun,count:q.count,panel:q.input.panelW||'',d:keys"),
])
def app(path):
    edit(path,[
    ("price-ui.mjs?v=260","price-ui.mjs?v=261"),
    ("${qe(r.panelKwp*1e3)}W LONGi","${qe(Number(l.panelW)||r.panelKwp*1e3)}W ${l.panelW==='740'?'Trina':'LONGi'}"),
    ("${ke(a,f)} \\xB7 ${qe(r.panelKwp*1e3)}W","${ke(a,f)} \\xB7 ${qe(a.settings.panelKwp*1e3)}W"),
    ("book.limitWord(oe.power)","book.limitWord(oe.power,l.panelW)"),
    ("LONGi Hi-MO9 \\xB7 LR8-66HYD-655M</h2>","${book.otherPanel(p.input.panelW)?book.panelOf(p).name+' \\xB7 '+book.panelOf(p).model:'LONGi Hi-MO9 \\xB7 LR8-66HYD-655M'}</h2>"),
    ('<img src="/quotation/panel.png" alt="Solar panel">','<img src="${book.otherPanel(p.input.panelW)?book.panelOf(p).image:\'/quotation/panel.png\'}" alt="Solar panel">'),
    ('performance warranty"]],inverterWarranty','performance warranty"],["12_30","\\u4EA7\\u54C1\\u4FDD\\u56FA12\\u5E74\\uFF1B\\u6027\\u80FD\\u4FDD\\u56FA30\\u5E74","12-year product warranty; 30-year performance warranty"]],inverterWarranty'),
    ('Object.entries({solarWarranty:"@15_30",inverterWarranty:"@10",batteryWarranty:"@10"}))if(b[y]===void 0)','Object.entries({solarWarranty:book.panelOf(p).years===12?"@12_30":"@15_30",inverterWarranty:"@10",batteryWarranty:"@10"}))if(b[y]===void 0||y==="solarWarranty"&&/^@1[25]_30$/.test(b[y])&&b[y]!==D)'),
    ])
def cust(path):
    edit(path,[
    ("price-ui.mjs?v=260","price-ui.mjs?v=261"),("company-new.mjs?v=8","company-new.mjs?v=9"),
    ("const T = TEXT[language] || TEXT[forCustomer()], use = result.input.plans.map(i => ({ ...result.plans[i], i }))","const PV = panelOf(result), T = panelWords(TEXT[language] || TEXT[forCustomer()], PV), use = result.input.plans.map(i => ({ ...result.plans[i], i }))"),
    ("pv: 'p-longi.webp',","pv: PV.years === 15 ? 'p-longi.webp' : '..' + PV.image.slice(10),"),
    ("'LONGi Hi-MO 9 · 655W', `${panelCount","PV.years === 15 ? 'LONGi Hi-MO 9 · 655W' : PV.name + ' · ' + PV.w + 'W', `${panelCount"),
    ("export async function render(result, {","""// The other panels: product warranty 12 years, their own figure after 30 years, and no claim about shade.
const panelWords = (T, p) => p.years === 15 ? T : { ...T, wPv: T.wPv.replace('15', p.years), fact: [T.fact[0].replace(/^少怕遮挡，/, '').replace(/^Less affected by shade, a/, 'A').replace(/^Kurang terjejas oleh teduhan, k/, 'K').replace('88.85%', p.keep), ...T.fact.slice(1)] };
export async function render(result, {"""),
    ])
    s=open(R+path).read();m=re.search(r"import \{([^}]*)\} from '\./price-ui\.mjs\?v=261'",s);assert m
    s=s.replace(m.group(0),m.group(0).replace('{'+m.group(1)+'}','{'+m.group(1).rstrip()+', panelOf }'));open(R+path,'w').write(s)
for k in('beta','release'):app(f'out/{k}/quotation/app.js');cust(f'out/{k}/quotation/customer-pdf.mjs')
for k in('beta','release'):
    edit(f'out/{k}/quotation/bm.mjs',[
    ('"15-year product warranty; 30-year performance warranty": ','"12-year product warranty; 30-year performance warranty": "Waranti produk 12 tahun; waranti prestasi 30 tahun", "15-year product warranty; 30-year performance warranty": '),
    ('"产品保固15年；性能保固30年": ','"产品保固12年；性能保固30年": "Waranti produk 12 tahun; waranti prestasi 30 tahun", "产品保固15年；性能保固30年": '),
    ])
    edit(f'out/{k}/quotation/company-proposal-2027.mjs',[
    ("pv:'./customer/p-longi.webp'","pv:({'.74':'./catalog/products/trina.png','.62':'./catalog-20261028/longi7-product.png'})[String(result.settings?.panelKwp).replace(/^0/,'')]||'./customer/p-longi.webp'"),
    ])
edit('new/company-new.mjs',[
("price-ui.mjs?v=260","price-ui.mjs?v=261"),("powersOf,panelCount}","powersOf,panelCount,panelOf,forPanel}"),
("const l=!same&&N[language]?language:'en',T=same?{...N.en,plan:i=>PACK[i]||PACK[4]}:words?words(N[l],l):N[l],","const l=!same&&N[language]?language:'en',PV=panelOf(q),T=forPanel(same?{...N.en,plan:i=>PACK[i]||PACK[4]}:words?words(N[l],l):N[l],PV),"),
# the company's own picture of the warranty page says 15 years
("...(/genix/i.test(q.battery?.brand||'')?[]:[6])","...(/genix/i.test(q.battery?.brand||'')||PV.years!==15?[]:[6])"),
("' Wp',21,400,C.ink,'LONGI'],...(watt===655?[['LR8-66HYD-655M',21,400,C.ink]]:[])","' Wp',21,400,C.ink,PV.brand.toUpperCase()],...(PV.model?[[PV.model,21,400,C.ink]]:[])"),
])
f='out/beta/carry.mjs'
for f in('out/beta/carry.mjs','out/release/carry.mjs'):
    edit(f,[("add('panel','LONGi '+d.watt+'W')","add('panel',(d.watt===740?'Trina ':'LONGi ')+d.watt+'W')"),("pick('panelModelPicker','LONGi',d.watt+'W')","pick('panelModelPicker',d.watt===740?'Trina':'LONGi',d.watt+'W')")])
for f in('out/beta/account.mjs','out/release/account.mjs'):
    edit(f,[(" const res=await desk(kind==='ci'?'ci':'price',kind==='ci'?'quote':/^(bound|"," // Home systems with a 740W or 620W panel are worked out by the service that knows their unit prices.\n const other=query?.spec?.w||query?.w>700||query?.list?.some(x=>x?.spec?.w)\n const res=await desk(kind==='ci'||other&&kind!=='ci'?'ci':'price',kind==='ci'?'quote':other?(kind==='bound'||kind==='many'?'home-'+kind:'home-sales'):/^(bound|")])
print('done')
