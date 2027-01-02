exec(open('/home/claude/v249/panel-patch.py').read().split("edit('new/quote-tools.mjs'")[0])
edit('new/ci.mjs',[("ci-ui.mjs?v=8","ci-ui.mjs?v=9")])
edit('new/ci-pdf.mjs',[
("company-new.mjs?v=8","company-new.mjs?v=9"),
("pcs:n=>`${n} 片 × 655 Wp`","pcs:(n,w)=>`${n} 片 × ${w} Wp`"),
("pcs:n=>`${n} panels × 655 Wp`","pcs:(n,w)=>`${n} panels × ${w} Wp`"),
("pcs:n=>`${n} panel × 655 Wp`","pcs:(n,w)=>`${n} panel × ${w} Wp`"),
("settings:{panelKwp:.655}","settings:{panelKwp:(p.w||655)/1000}"),
("[Y.pcs(p.count),'LONGi LR8-66HYD-655M']","[Y.pcs(p.count,PV.w),PV.brand+' '+PV.model]"),
("['LONGi LR8-66HYD-655M',Y.pcs(p.count),Y.panel]","[PV.brand+' '+PV.model,Y.pcs(p.count,PV.w),Y.panel]"),
("const Y=X[language]||X.en,p=d.plan,x=d.facts;","const Y=X[language]||X.en,p=d.plan,x=d.facts,PV=PANELS[p.w||655];"),
])
edit('new/ci-ui.mjs',[
("ci-pdf.mjs?v=6","ci-pdf.mjs?v=7",2),("ci-energy.mjs?v=3","ci-energy.mjs?v=4"),("quote-tools.mjs?v=5","quote-tools.mjs?v=6"),
("who:'',fees:'yes'};","who:'',fees:'yes',panel:''};"),
("'mdMode','who','fees'].includes(k)","'mdMode','who','fees','panel'].includes(k)"),
("E.full(x.kwh,x.sun)","E.full(x.kwh,x.sun,wOf())"),
("const h=held(),q={...x,top,","const h=held(),q={...x,top,...(wOf()?{w:wOf()}:{}),"),
("const held=(s=S)=>s.carry?.on?s.carry:null;","const held=(s=S)=>s.carry?.on?s.carry:null;\n// 740 or 620 when another panel is chosen; the usual 655 sends nothing.\nconst wOf=()=>otherPanel(S.panel),panelName=p=>{const v=PANELS[p?.w||655];return v.brand+' '+v.w+'W'};"),
("t(`太阳板 655W × ${p.count}`,`Panels 655W × ${p.count}`,`Panel 655W × ${p.count}`)","t(`太阳板 ${panelName(p)} × ${p.count}`,`Panels ${panelName(p)} × ${p.count}`,`Panel ${panelName(p)} × ${p.count}`)"),
("`${p.count} 片 LONGi 655W（","`${p.count} 片 ${panelName(p)}（"),("`${p.count} × LONGi 655W panels (","`${p.count} × ${panelName(p)} panels ("),("`${p.count} panel LONGi 655W (","`${p.count} panel ${panelName(p)} ("),
('<label>${t(\'地区\',\'Area\',\'Kawasan\')}<select data-k="area">','<div class="l">${t(\'太阳板\',\'Solar panel\',\'Panel solar\')}${radio(\'panel\',[[\'\',\'LONGi 655W\'],[\'740\',\'Trina 740W\'],[\'620\',\'LONGi 620W\']])}</div>\n<label>${t(\'地区\',\'Area\',\'Kawasan\')}<select data-k="area">'),
("bill:d.bill,area:near,mine:1,","bill:d.bill,area:near,mine:1,panel:otherPanel(d.panel)?String(d.panel):'',"),
("c0.count===d.count&&+S.bill===+d.bill","c0.count===d.count&&String(S.panel||'')===String(d.panel||'')&&+S.bill===+d.bill"),
("p.kwp.toFixed(2)} kWp`+(p.inv?","p.kwp.toFixed(2)} kWp`+(p.w?' · '+panelName(p):'')+(p.inv?"),
])
