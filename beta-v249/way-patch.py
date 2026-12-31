import shutil
B='/home/claude/v249/'
def ed(f,rs,copy=True):
    s=open(B+f,encoding='utf8').read()
    for a,b in rs:
        assert s.count(a)==1,(f,a[:90],s.count(a));s=s.replace(a,b)
    open(B+f,'w',encoding='utf8').write(s)
    if copy:shutil.copy(B+f,B+'out/beta/quotation/'+f.split('/')[-1])
ed('ci/carry-patch.mjs',[
("kw=Math.max(0,...Object.entries(NEW.LV).filter(([k,v])=>v[2]===NEW.LV[k0][2]&&k.startsWith('deye')===deye&&v[1]<=cap+1e-9).map(e=>e[1][1]));","low=Object.entries(NEW.LV).filter(([k,v])=>v[2]===NEW.LV[k0][2]&&k.startsWith('deye')===deye&&v[1]<=cap+1e-9).sort((a,b)=>b[1][1]-a[1][1])[0],kw=low?.[1][1];"),
("{kw,count:Math.floor(kw*1.6/.655+1e-9)}","{kw,count:Math.floor(kw*1.6/.655+1e-9),d:low[0],name:low[1][0]}")],False)
ed('new/ci-ui.mjs',[
("mdMode:'real',mdList:[]};","mdMode:'real',mdList:[],mdWay:''};"),
("rate:n(s.rate,0,0,5),","rate:s.mdWay==='selco'?0:n(s.rate,0,0,5),"),
("<p id=\"mdW\" role=\"status\" hidden></p>","<div id=\"mdB\" hidden><p id=\"mdW\" role=\"status\"></p><div id=\"mdC\" hidden></div></div>"),
("  else if(a==='sure')","""  else if(a==='inside'){const m=data?.most;if(!m)return;S.mdWay='';S.discount=0;const c=held();if(c){c.d=[m.d];c.names=m.name;c.count=Math.min(c.count,m.count);S.count=c.count}else S.count=m.count;$('[data-k=count]').value=S.count;store();later(0)}
  else if(a==='selco'||a==='draft'){S.mdWay=S.mdWay===a?'':a;store();later(0)}
  else if(a==='sure')"""),
("if(got){data=got;","if(got&&S.mdWay&&!(got.plan.over>0)){const again=S.mdWay==='selco'&&n(S.rate,0)>0;S.mdWay='';store();if(again){later(0);return}}\n if(got){data=got;"),
("mdw=$('#mdW');mdw.classList.toggle('bad',past);mdw.hidden=!(ok&&(past||!md));","mdw=$('#mdW'),way=past?S.mdWay:'';mdw.classList.toggle('bad',past&&way!=='selco');$('#mdB').hidden=!(ok&&(past||!md));"),
("多了 ${f(p.over,2)} kW，不能出 PDF。`,","多了 ${f(p.over,2)} kW。`,"),
("above the limit of ${f(data.md,2)} kW from the MD. No PDF can be made. `,","above the limit of ${f(data.md,2)} kW from the MD. `,"),
("sebanyak ${f(p.over,2)} kW. PDF tidak boleh dibuat. `)","sebanyak ${f(p.over,2)} kW. `)"),
("t('这个牌子没有小过 MD 的逆变器，请核对 MD。','This brand has no inverter within the MD; check the MD.','Jenama ini tiada inverter dalam had MD; semak MD.')):","t('这个牌子没有小过 MD 的逆变器，请核对 MD。','This brand has no inverter within the MD; check the MD.','Jenama ini tiada inverter dalam had MD; semak MD.'))+(way?'':t('选一个做法才可以出 PDF。',' Choose what to do before making a PDF.',' Pilih satu cara sebelum membuat PDF.')):"),
(" $('#warn').hidden=!(ra>1.6+1e-9);"," choices(p,m,past,way);\n $('#warn').hidden=!(ra>1.6+1e-9);"),
("||busy||wait||over||past;","||busy||wait||over||past&&!way;"),
("// What came over and what did not,","""// Above the MD: back inside it, self-use only (SELCO, nothing sold), or a draft that says so on its pages.
function choices(p,m,past,way){
 const o=$('#mdC');o.hidden=!past;if(!past){o.textContent='';return}
 const one=(a,w,x,on)=>`<button type="button" data-a="${a}"${on===undefined?'':` aria-pressed="${on}"`}><b>${w}</b><span>${x}</span></button>`;
 o.innerHTML=(m?one('inside',t('改回 MD 里面（建议）','Back inside the MD (recommended)','Kembali dalam had MD (disyorkan)'),t(`逆变器 ${m.kw} kW，${held()?Math.min(held().count,m.count):m.count} 片`,`${m.kw} kW of inverters, ${held()?Math.min(held().count,m.count):m.count} panels`,`Inverter ${m.kw} kW, ${held()?Math.min(held().count,m.count):m.count} panel`)):'')
 +one('selco',t('改走 SELCO','Use SELCO instead','Guna SELCO'),t('自用，完全不卖电，多出的电不算省。也不能跟 ATAP 一起用。','Self-use only: nothing is exported or sold, and surplus is not counted. It cannot be combined with ATAP.','Guna sendiri sahaja: tiada eksport atau jualan, lebihan tidak dikira. Tidak boleh digabung dengan ATAP.'),way==='selco')
 +one('draft',t('先出草稿','Make a draft','Buat draf'),t('PDF 封面和报价页会写明超过 MD，要先调整。','The cover and quotation page state that it is above the MD and must be adjusted.','Muka depan dan halaman harga menyatakan ia melebihi MD dan perlu dilaras.'),way==='draft');
}
// What came over and what did not,"""),
("wk:S.wk,mdNew:S.mdMode==='new',","wk:S.wk,mdNew:S.mdMode==='new',way:p.over>0?S.mdWay:'',"),
("p.batteries?w('电池：',","p.over>0&&S.mdWay==='selco'?w('SELCO 自用系统，不输出到 TNB','SELCO self-use system, no export to TNB','Sistem guna sendiri SELCO, tiada eksport ke TNB'):p.over>0?w(`草稿：超过检测到的 MD（MD ${f(b0.md,2)} kW，逆变器 ${p.inv.kw} kW），需要先调整`,`Draft: above the MD (MD ${f(b0.md,2)} kW, inverters ${p.inv.kw} kW), must be adjusted first`,`Draf: melebihi MD (MD ${f(b0.md,2)} kW, inverter ${p.inv.kw} kW), perlu dilaras dahulu`):null,p.batteries?w('电池：',"),
("b=facts(S).bill;return[","b=facts(S).bill,b0=facts(S);return["),
("[$('#msg'),$('#mdW.bad'),$('#warn')].find(x=>x&&!x.hidden)","[$('#msg'),p?.over>0&&$('#mdB'),$('#warn')].find(x=>x&&!x.hidden)"),
("#mdW.bad{background:#ffb4a81c;color:#ffc2b8}","#mdW.bad{background:#ffb4a81c;color:#ffc2b8}#mdC{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));margin-top:10px}#mdC[hidden]{display:none}#mdC button{display:grid;gap:3px;align-content:start;padding:12px 14px;text-align:left;font-weight:500;background:var(--q-card);border-radius:12px;color:var(--q-text)}#mdC span{font-size:14px;color:var(--q-sub)}#mdC [data-a=inside]{border-color:var(--q-gold)}#mdC [aria-pressed=true]{background:var(--q-gold);border-color:var(--q-gold);color:#1c1508}#mdC [aria-pressed=true] span{color:#1c1508}"),
("${stale(r)?`<br>","${r.plan.over>0?`<br><span style=\"color:#ffe2a0\">${r.input.mdWay==='selco'?'SELCO':t('草稿：超过 MD','Draft: above the MD','Draf: melebihi MD')}</span>`:''}${stale(r)?`<br>"),
])
s=open(B+'new/ci-ui.mjs').read();s=s.replace("./ci-pdf.mjs?v=4'","./ci-pdf.mjs?v=5'");open(B+'new/ci-ui.mjs','w').write(s);shutil.copy(B+'new/ci-ui.mjs',B+'out/beta/quotation/ci-ui.mjs')
ed('new/ci.mjs',[("ci-ui.mjs?v=5'","ci-ui.mjs?v=6'")])
s=open(B+'new/ci-pdf.mjs').read()
W={'zh':("selco:'SELCO 自用系统，不输出到 TNB，需要防止输出的设备，费用和批准由工程部确认。',draft:(m,k,n)=>['草稿',`超过${n?'申请的':'检测到的'} MD（MD ${m} kW，逆变器 ${k} kW），ATAP 申请不会按这个大小批准，需要先调整。`],how:['没有电池时，多出的电不会输出，逆变器会自动减少发电。','不够用时才从电网取电，不输出电力。'],","mdn:n=>(n?'MD 用"),
'en':("selco:'SELCO self-use system with no export to TNB. Export-prevention equipment is required; its cost and the approval are to be confirmed by engineering.',draft:(m,k,n)=>['DRAFT',`Above the ${n?'declared':'recorded'} MD (MD ${m} kW, inverters ${k} kW). An ATAP application will not be approved at this size; the system must be adjusted first.`],how:['Without a battery, surplus is not exported; the inverter lowers its output.','Used only when solar is not enough. No electricity is exported.'],","mdn:n=>(n?' The MD"),
'ms':("selco:'Sistem guna sendiri SELCO tanpa eksport ke TNB. Peralatan pencegah eksport diperlukan; kos dan kelulusan akan disahkan oleh jurutera.',draft:(m,k,n)=>['DRAF',`Melebihi MD yang ${n?'dipohon':'direkodkan'} (MD ${m} kW, inverter ${k} kW). Permohonan ATAP tidak akan diluluskan pada saiz ini; sistem perlu dilaras dahulu.`],how:['Tanpa bateri, lebihan tidak dieksport; inverter mengurangkan penjanaannya.','Digunakan hanya apabila solar tidak mencukupi. Tiada elektrik dieksport.'],","mdn:n=>(n?' MD ialah")}
def r(a,b):
    global s;assert s.count(a)==1,(a,s.count(a));s=s.replace(a,b)
for l,(w,a) in W.items():r(a,w+a)
r("(!x.md||d.mdNew?Y.mdn(!!x.md&&d.mdNew):'')","(d.way==='selco'?(language==='zh'?'':' ')+Y.selco:!x.md||d.mdNew?Y.mdn(!!x.md&&d.mdNew):'')+(d.way==='draft'?(language==='zh'?'':' ')+draft.join(language==='zh'?'：':': '):'')")
r("let adviser={};try{","const draft=d.way==='draft'?Y.draft(+x.md.toFixed(2),p.inv.kw,d.mdNew):null;let adviser={};try{")
r("   let y=316;const top=y,","   let y=316;if(draft||d.way==='selco'){const h=draft?112:84;P.box(M,y-6,IW,h,draft?'#b3261e':'#4c303a',10);if(draft)P.text(draft[0],M+22,y+30,24,700,'#fff');P.wrap(draft?draft[1]:Y.selco,M+22,y+(draft?60:30),IW-44,18.5,600,'#fff',1.35);y+=h+12}const top=y,")
r("const words=N=>({...N,","const words=N=>({...N,...(d.way==='selco'?{how:{...N.how,rows:N.how.rows.map((r,i)=>i===3?[r[0],[r[1][0],Y.how[0]]]:i===4?[r[0],[Y.how[1]]]:r)}}:{}),")
r(" return renderNew(q,"," const pages=await renderNew(q,")
r("words,front},scale);\n}","""words,front},scale);
 // A draft carries its warning on the cover as well; it cannot be switched off.
 if(draft){const c=pages[0].c,g=c.getContext('2d'),k=c.width/W0;g.save();g.setTransform(k,0,0,k,0,0);g.fillStyle='#b3261e';g.fillRect(55,1452,1131,150);g.fillStyle='#fff';g.textBaseline='alphabetic';g.font=`700 34px ${FONT}`;g.fillText(draft[0],84,1500);g.font=`600 22px ${FONT}`;let line='',y=1538;for(const w of draft[1].match(/[\\u4e00-\\u9fff，。（）]|[^\\s\\u4e00-\\u9fff，。（）]+\\s*|\\s+/g)){if(g.measureText(line+w).width>1072&&line){g.fillText(line,84,y);line='';y+=32}line+=w}g.fillText(line,84,y);g.restore()}
 return pages;
}""")
open(B+'new/ci-pdf.mjs','w').write(s)
