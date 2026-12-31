# 31 Dec 2026: low-voltage batteries chosen directly in the commercial quotation. Run once.
exec(open('/home/claude/v249/panel-patch.py').read().split("edit('new/quote-tools.mjs'")[0])
s=open(R+'new/ci-ui.mjs').read()
a=s.index("batteries',t('高压电池（粒）'");i=s.rindex('<div class="two">${inp(',0,a);j=s.index('</p></div></details>',a)+4
print(s[i:j][:120])
s=s[:i]+s[j:]
s=s.replace("fees:'yes',panel:''};","fees:'yes',panel:'',bat:'hv'};",1).replace("'who','fees','panel'].includes(k)","'who','fees','panel','bat'].includes(k)",1)
k="<label>${t('地区','Area','Kawasan')}<select data-k=\"area\">";assert s.count(k)==1
s=s.replace(k,"""<div class="l" id="bat">${t('电池','Battery','Bateri')}${radio('bat',[['hv','STACK314'],['dyness','Dyness'],['genix','GenixGreen']])}<label><span class="unit"><input data-k="batteries" class="n" ${NUM} min="0" max="45" step="1" value="${text(S.batteries)}" aria-label="${t('电池几粒','Number of batteries','Bilangan bateri')}">${t('粒','units','unit')}</span></label><span id="batH" style="font-weight:500"></span></div>
"""+k)
h="const held=(s=S)=>s.carry?.on?s.carry:null;\n"
s=s.replace(h,h+"""// Low-voltage batteries chosen here (not brought over): DEYE three-phase hybrids of 8, 12, 15 and 20 kW, one or two of them, never larger
// than the panels and at most 1.6 kWp for each kW. The smallest total that fits, one inverter before two.
const lvOf=(s=S)=>!held(s)&&(s.bat==='dyness'||s.bat==='genix')&&n(s.batteries,0)>0?s.bat:null,DEYES=[8,12,15,20];
const SETS=[...DEYES.map(k=>[k]),...DEYES.flatMap((a,i)=>DEYES.slice(i).map(b=>[a,b]))].map(v=>({kw:v.reduce((a,b)=>a+b,0),d:v.map(k=>'deye'+k)})).sort((a,b)=>a.kw-b.kw||a.d.length-b.d.length);
const lvSet=(kwp,cap=Infinity)=>SETS.find(x=>x.kw<=kwp+1e-9&&x.kw<=cap+1e-9&&kwp/x.kw<=1.6+1e-9);
""",1)
a="const h=held(),q={...x,top,";assert s.count(a)==1
b0=s.index(a);b1=s.index(" // Never show another inverter's price in place",b0)
s=s[:b0]+"""const h=held(),low=lvOf(),q={...x,top,...(wOf()?{w:wOf()}:{}),...(S.count?{count:S.count}:{}),...(h?{count:h.count,carry:{d:h.d,b:h.b}}:{})};let got=null;
 const get=async(q,own)=>{let got=null;
  if(own&&signed()&&typeof parent.readSalesPrice==='function')try{got=await parent.readSalesPrice(window,{...q,discount:n(S.discount,0)},'ci')}catch{}
  if(me!==turn)return null;
  if(!got)for(let i=0;i<3&&!got;i++){try{const r=await ask('ci','quote',()=>({method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(q),cache:'no-store',signal:AbortSignal.timeout(9000)}));if(r.ok)got=await r.json();else if(r.status===400)break}catch{}if(me!==turn)return null;if(!got)await new Promise(d=>setTimeout(d,350*(i+1)))}
  return got};
 if(low){
  const unit=(wOf()||655)/1000,cap=x.md?Math.min(x.md,1000):Infinity,big=SETS.filter(v=>v.kw<=cap+1e-9).at(-1),most=big?{kw:big.kw,count:Math.floor(big.kw*1.6/unit+1e-9)}:null;
  const fit=c=>{for(let k=0;k<=40;k++)for(const v of[c-k,c+k])if(v>0&&(!most||v<=most.count)&&lvSet(v*unit,cap))return v;return 0};
  const sizes=[...new Set([.5,.75,1].map(r=>fit(Math.max(1,Math.round(Math.min(top,most?.count||top)*r)))))].filter(Boolean),one=(c,own)=>{const v=lvSet(c*unit,cap)||lvSet(c*unit);return v?get({...q,count:c,carry:{d:v.d,b:low}},own):{plan:{count:c,kwp:c*unit,error:'lv'}}};
  const all=await Promise.all(sizes.map(c=>one(c)));if(me!==turn)return;
  if(all.every(Boolean)){const options=all.map(v=>{const {over,...p}=v.plan;return p}),good=options.filter(p=>!p.error),best=good.length?good.reduce((a,c)=>c.payback<a.payback-.005?c:a).count:null,main=x.md&&!big?{plan:{count:S.count||sizes[0]||1,kwp:(S.count||1)*unit,error:'md',least:8}}:await one(S.count??best??sizes[0]??Math.max(1,top),true);if(me!==turn)return;if(main)got={...main,options,best,...(x.md?{md:Math.min(x.md,1000),most}:{})}}
 }else got=await get(q,true);
"""+s[b1:]
s=s.replace("if(got&&(h&&!got.plan.error&&!got.plan.carry||x.md","if(got&&((h||low)&&!got.plan.error&&!got.plan.carry||x.md",1)
w="const WHY={";assert s.count(w)==1
s=s.replace(w,"const WHY={lv:()=>{const u=(wOf()||655)/1000,lo=Math.ceil(8/u-1e-9),hi=Math.floor(64/u+1e-9);return t(`低压电池配 DEYE 8 到 40 kW，大约 ${lo} 到 ${hi} 片。更大请选 STACK314。`,`Low-voltage batteries go with DEYE 8 to 40 kW, about ${lo} to ${hi} panels. Choose STACK314 for larger systems.`,`Bateri voltan rendah digunakan dengan DEYE 8 hingga 40 kW, kira-kira ${lo} hingga ${hi} panel. Pilih STACK314 untuk sistem lebih besar.`)},\n",1)
# switching the battery: low voltage takes 10 at most
s=s.replace("  if(k!=='discount'&&k!=='count')S.discount=0;store();later()});","  if((k==='bat'||k==='batteries')&&S.bat!=='hv'&&!held()&&n(S.batteries,0)>10){S.batteries=10;$('[data-k=batteries]').value=10}\n  if(k!=='discount'&&k!=='count')S.discount=0;store();later()});",1)
a="$('[data-k=batteries]').disabled=!!held();"
assert s.count(a)==1
s=s.replace(a,a+"for(const i of $$('[name=bat]'))i.disabled=!!held();$('#batH').textContent=held()?t('现在用住家带过来的电池，清掉就可以自己选。','Using the battery brought over from home. Clear it to choose here.','Menggunakan bateri dari kediaman. Kosongkan untuk memilih di sini.'):S.bat==='hv'?t('高压，每粒 16 kWh，最少 4 粒，每组粒数要一样。0 就是不装。','High voltage, 16 kWh each, at least 4, in equal stacks. 0 means none.','Voltan tinggi, 16 kWh seunit, minimum 4, kumpulan sama banyak. 0 bermaksud tiada.'):t('低压，每粒 16 kWh，1 到 10 粒，配 DEYE 混合逆变器。0 就是不装。','Low voltage, 16 kWh each, 1 to 10, with DEYE hybrid inverters. 0 means none.','Voltan rendah, 16 kWh seunit, 1 hingga 10, dengan inverter hibrid DEYE. 0 bermaksud tiada.');",1)
open(R+'new/ci-ui.mjs','w').write(s)
