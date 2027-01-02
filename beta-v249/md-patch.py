import shutil
B='/home/claude/v249/'
def ed(f,rs):
    s=open(B+f,encoding='utf8').read()
    for a,b in rs:
        assert s.count(a)==1,(f,a[:90],s.count(a));s=s.replace(a,b)
    open(B+f,'w',encoding='utf8').write(s);shutil.copy(B+f,B+'out/beta/quotation/'+f.split('/')[-1])
ed('new/ci-ui.mjs',[
("carry:null,mine:0};","carry:null,mine:0,md:'',mdMode:'real',mdList:[]};"),
("council:n(s.council,0,0,1e6)}}","council:n(s.council,0,0,1e6),...(n(s.md,0)>=.1?{md:n(s.md,0,.1,1e6)}:{})}}"),
("cas:()=>t('逆变器超过","""md:p=>{const m=facts(S).md;return t(`MD 只有 ${f(m,2)} kW，自动配最小的逆变器是 ${p.least} kW，会超过 MD，所以配不到。`,`The MD is only ${f(m,2)} kW. The smallest inverter chosen automatically is ${p.least} kW, which is above it, so nothing fits. `,`MD hanya ${f(m,2)} kW. Inverter automatik terkecil ialah ${p.least} kW, melebihi MD, jadi tiada yang sesuai. `)+(p.least>10?t('可以先拿掉高压电池再试。','Try without the HV batteries. ','Cuba tanpa bateri HV. '):'')+(m>=5?t('小店可以先在住家算好 5 kW 或 8 kW，再按“转成商业”。','For a small shop, work out a 5 or 8 kW home system first, then press Turn into commercial.','Untuk kedai kecil, kira sistem kediaman 5 atau 8 kW dahulu, kemudian tekan Tukar ke komersial.'):t('请先核对 MD。','Check the MD first.','Semak MD dahulu.'))},
cas:()=>t('逆变器超过"""),
("""<label>${t('地区','Area','Kawasan')}<select data-k="area">""","""<div id="md" class="l"><label><span id="mdT"></span><span class="unit"><input data-k="md" class="n" ${NUM} min="0" step="0.01" value="${text(S.md)}" placeholder="${t('例如：','e.g. ','cth. ')}60">kW</span></label><span id="mdH" style="font-weight:500"></span><div>${radio('mdMode',[['real',t('实际检测的 MD','Recorded MD','MD direkodkan')],['new',t('新店，用申请的 MD','New shop, declared MD','Kedai baharu, MD dipohon')]])}</div><details id="d-md"><summary>${t('填 12 个月，自动平均','Enter 12 months, averaged for you','Isi 12 bulan, purata automatik')}<span id="mdN"></span></summary><div><div class="months">${Array.from({length:12},(_,i)=>`<input data-m="${i}" class="n" ${NUM} min="0" step="0.01" aria-label="${t(`第 ${i+1} 个月的 MD`,`MD, month ${i+1}`,`MD, bulan ${i+1}`)}" placeholder="${i+1}" value="${text(S.mdList?.[i]??'')}">`).join('')}</div></div></details></div>
<label>${t('地区','Area','Kawasan')}<select data-k="area">"""),
("""<p id="warn" role="status" hidden></p>`""" if False else """<p id="warn" role="status" hidden></p>""","""<p id="warn" role="status" hidden></p><p id="mdW" role="status" hidden></p>"""),
(" R.addEventListener('input',e=>{const x=e.target,k=",""" R.addEventListener('input',e=>{const x=e.target;
  // Twelve months give the average; fewer are not enough to go by.
  if(x.dataset.m){S.mdList=$$('[data-m]').map(i=>i.value);S.mine=1;const v=S.mdList.map(Number),full=v.length===12&&S.mdList.every(i=>i!=='')&&v.every(i=>i>0);if(full){S.md=String(Math.round(v.reduce((a,b)=>a+b,0)/12*100)/100);$('[data-k=md]').value=S.md;S.count=held()?S.carry.count:null;S.discount=0;store();later()}else{store();words()}return}
  const k="""),
("x.type==='radio'&&k!=='type'&&k!=='pdf'?+x.value:x.value;S.mine=1;","x.type==='radio'&&!['type','pdf','mdMode'].includes(k)?+x.value:x.value;S.mine=1;\n  if(k==='md'&&S.mdList?.length){S.mdList=[];for(const i of $$('[data-m]'))i.value=''}\n  if(k==='mdMode'){store();if(kept)kept.touched=true;paint();return}"),
("if(got&&h&&!got.plan.error&&!got.plan.carry)got=null;","if(got&&(h&&!got.plan.error&&!got.plan.carry||x.md&&!got.md))got=null;"),
("$('#shareV').textContent=S.share+'%';","""$('#shareV').textContent=S.share+'%';
 const neu=S.mdMode==='new',done=(S.mdList||[]).filter(v=>Number(v)>0).length;$('#mdT').textContent=neu?t('申请的 MD','Declared MD','MD yang dipohon'):t('检测到的 MD','Recorded MD','MD direkodkan');
 $('#mdH').textContent=neu?t('新店未满 12 个月，用向 TNB 申请的 MD。PDF 会写明。','Under 12 months: use the MD declared to TNB. The PDF says so.','Belum 12 bulan: guna MD yang dipohon kepada TNB. PDF akan menyatakannya.'):t('看电单上实际检测的 MD，不是申请的 MD；用过去 12 个月的平均。','Use the recorded MD on the bill, not the declared one; the average of the past 12 months.','Guna MD yang direkodkan pada bil, bukan yang dipohon; purata 12 bulan lepas.');
 $('#d-md').hidden=neu;$('#mdN').textContent=done?t(`已填 ${done} / 12`,`${done} / 12 entered`,`${done} / 12 diisi`):'';"""),
("wait=!!held()&&!held().ok;\n","wait=!!held()&&!held().ok,md=facts(S).md,past=p?.over>0;\n"),
("$('#warn').hidden=!(ra>1.6+1e-9);","""const m=data?.most,mdw=$('#mdW');mdw.classList.toggle('bad',past);mdw.hidden=!(ok&&(past||!md));
 mdw.textContent=past?t(`逆变器总共 ${p.inv.kw} kW，超过 MD ${f(data.md,2)} kW，多了 ${f(p.over,2)} kW，不能出 PDF。`,`The inverters total ${p.inv.kw} kW, ${f(p.over,2)} kW above the limit of ${f(data.md,2)} kW from the MD. No PDF can be made. `,`Jumlah inverter ${p.inv.kw} kW, melebihi had MD ${f(data.md,2)} kW sebanyak ${f(p.over,2)} kW. PDF tidak boleh dibuat. `)+(m?t(`最多可以装 ${m.kw} kW 的逆变器，${m.count} 片。`,`The most that fits is ${m.kw} kW of inverters with ${m.count} panels.`,`Maksimum ialah inverter ${m.kw} kW dengan ${m.count} panel.`):t('这个牌子没有小过 MD 的逆变器，请核对 MD。','This brand has no inverter within the MD; check the MD.','Jenama ini tiada inverter dalam had MD; semak MD.')):t('还没对 MD。请看电单上实际检测的 MD，填在左边；逆变器总 kW 不可以超过它。','The MD has not been checked. Enter the recorded MD from the bill; the inverter total may not exceed it.','MD belum disemak. Isi MD yang direkodkan pada bil; jumlah inverter tidak boleh melebihinya.');
 $('#warn').hidden=!(ra>1.6+1e-9);"""),
("||busy||wait||over;","||busy||wait||over||past;"),
("  N.ccc&&t('住家那份有 CCC。商业要不要 CCC，请跟公司确认。','The home quotation has CCC. Ask the company whether a commercial system needs it.','Sebut harga kediaman ada CCC. Sahkan dengan syarikat sama ada sistem komersial memerlukannya.'),\n",""),
("{($('#msg').hidden?$('#warn'):$('#msg')).scrollIntoView","{([$('#msg'),$('#mdW.bad'),$('#warn')].find(x=>x&&!x.hidden)||$('#hero')).scrollIntoView"),
("wk:S.wk,name:S.name.trim()","wk:S.wk,mdNew:S.mdMode==='new',name:S.name.trim()"),
("#warn{padding:12px 14px;","#mdW{padding:12px 14px;border-radius:10px;background:#ffd98a1f;color:#ffe2a0}#mdW.bad{background:#ffb4a81c;color:#ffc2b8}#md{gap:8px}.unit{display:flex;align-items:center;gap:10px;color:var(--q-text)}.unit input{flex:1}#md details{border-top:0}.months{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.months input{padding:0 8px!important;text-align:center}#warn{padding:12px 14px;"),
("import('./ci-pdf.mjs?v=3'),pages","import('./ci-pdf.mjs?v=4'),pages"),("import('./ci-pdf.mjs?v=3');","import('./ci-pdf.mjs?v=4');"),
])
s=open(B+'new/ci-pdf.mjs').read()
for a,b in[("facts:['每月电费','预计每月用电量','营业时间'],","facts:['每月电费','预计每月用电量','营业时间'],md:['检测到的 MD','申请的 MD'],mdn:n=>(n?'MD 用的是申请的数字（营业未满 12 个月）。':'')+'最终容量以 TNB 记录的 Maximum Demand 为准。',"),
("facts:['Monthly electricity bill','Est. monthly electricity use','Operating hours'],","facts:['Monthly electricity bill','Est. monthly electricity use','Operating hours'],md:['Recorded MD','Declared MD'],mdn:n=>(n?' The MD is the declared figure (less than 12 months in operation).':'')+' The final capacity is subject to the Maximum Demand recorded by TNB.',"),
("facts:['Bil elektrik bulanan','Anggaran penggunaan bulanan','Waktu operasi'],","facts:['Bil elektrik bulanan','Anggaran penggunaan bulanan','Waktu operasi'],md:['MD direkodkan','MD yang dipohon'],mdn:n=>(n?' MD ialah angka yang dipohon (beroperasi kurang 12 bulan).':'')+' Kapasiti akhir tertakluk pada Maximum Demand yang direkodkan oleh TNB.',"),
("const g=P.g,xs=[52,431,809,1188];xs.slice(0,3).forEach((a,i)=>","const g=P.g,xs=x.md?[52,300,590,810,1188]:[52,431,809,1188],head=x.md?[Y.facts[0],Y.facts[1],Y.md[d.mdNew?1:0],Y.facts[2]]:Y.facts;xs.slice(0,-1).forEach((a,i)=>"),
("P.text(Y.facts[i],a+18,304","P.text(head[i],a+18,304"),
("P.text([r0(x.bill),n0(x.kwh)+' kWh',Y.open(","P.text([r0(x.bill),n0(x.kwh)+' kWh',...(x.md?[(+x.md.toFixed(2)).toLocaleString('en-MY')+' kW']:[]),Y.open("),
("P.wrap(Y.note(r3(x.tariff),x.rate?r3(x.rate):''),","P.wrap(Y.note(r3(x.tariff),x.rate?r3(x.rate):'')+(!x.md||d.mdNew?Y.mdn(!!x.md&&d.mdNew):''),")]:
    assert s.count(a)==1,(a,s.count(a));s=s.replace(a,b)
open(B+'new/ci-pdf.mjs','w').write(s);shutil.copy(B+'new/ci-pdf.mjs',B+'out/beta/quotation/ci-pdf.mjs')
s=open(B+'new/ci.mjs').read();s=s.replace("ci-ui.mjs?v=4'","ci-ui.mjs?v=5'");open(B+'new/ci.mjs','w').write(s);shutil.copy(B+'new/ci.mjs',B+'out/beta/quotation/ci.mjs')
s=open(B+'new/quote-ui.mjs').read();a="ccc:!!q.table.ccc?.on?.[i],";assert s.count(a)==1;s=s.replace(a,'');open(B+'new/quote-ui.mjs','w').write(s);shutil.copy(B+'new/quote-ui.mjs',B+'out/beta/quotation/quote-ui.mjs')
