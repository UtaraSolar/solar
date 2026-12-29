import re,os
B='/home/claude/v249/';U=lambda s:s.encode('ascii','backslashreplace').decode() # zh -> \uXXXX
def uz(s): # app.js writes Chinese as \uXXXX (upper-case hex)
    return ''.join(c if ord(c)<128 else '\\x%02X'%ord(c) if ord(c)<256 else '\\u%04X'%ord(c) for c in s)
class F:
    def __init__(s,p): s.t=open(p).read(); s.p=p
    def r(s,a,b,n=1,esc=True):
        a2=a if a in s.t else uz(a)
        c=s.t.count(a2)
        if c!=n: raise SystemExit(f'{s.p}: {c}x not {n}x: {a[:110]}')
        s.t=s.t.replace(a2,uz(b) if esc else b)
    def w(s,p): os.makedirs(os.path.dirname(p),exist_ok=True); open(p,'w').write(s.t)
def app(src):
    f=F(src);r=f.r
    f.t='import * as book from "./price-ui.mjs?v=249";let bookSeq=0;\n'+f.t
    # defaults
    r('We={afa:.0359,sun:{kedah:3.7,perlis:3.7,penang:3.5,perak:3.3,selangor_kl:3.2,johor:3}','We={afa:.0361,afaRev:249,sun:{kedah:3.7,perlis:3.7,penang:3.5,perak:3.3,selangor_kl:3.2,johor:3,pahang:3.3,melaka:3.3,kuantan:3.5,terengganu:3.5,kelantan:3.5,langkawi:3.7}')
    r('v244:"V24.4版"}','v244:"V24.4版",v249:"V24.9版"}')
    r('"V24.4版":"V24.4"','"V24.4版":"V24.4","V24.9版":"V24.9"')
    r('<option value="johor">Johor · 3.0h</option>','<option value="johor">Johor · 3.0h</option><option value="melaka">Melaka · 3.3h</option><option value="pahang">Pahang · 3.3h</option><option value="kuantan">Kuantan · 3.5h</option><option value="terengganu">Terengganu · 3.5h</option><option value="kelantan">Kelantan · 3.5h</option><option value="langkawi">Langkawi · 3.7h</option>')
    r('selangor_kl:"Selangor / KL",johor:"Johor"}','selangor_kl:"Selangor / KL",johor:"Johor",melaka:"Melaka",pahang:"Pahang",kuantan:"Kuantan",terengganu:"Terengganu",kelantan:"Kelantan",langkawi:"Langkawi"}')
    f.t=f.t.replace('RM0.0359','RM0.0361').replace(uz('3.59仙'),uz('3.61仙')).replace('3.59仙','3.61仙').replace('3.59 sen','3.61 sen')
    r('language:"zh",version:"v244",plans:[0,1,2]}),l=g()','language:"zh",version:"v249",battery249:"dyness",plans:[0,1,2]}),l=g()')
    f.t=f.t.replace(uz('价格会采用该 Inverter 的 V23.8 成本'),uz('价格会采用该 Inverter 的公司新价')).replace(uz('产品价格跟随 V23.8 Excel'),uz('产品价格统一用公司新价 V24.9')).replace(uz('当前价格版本 V23.8'),uz('当前价格版本 V24.9')).replace('replaceAll("V23.8","V23.8 / V24.2 / V24.4")','replaceAll("V23.8","V24.9")').replace('PRICE V23.8','V24.9')
    # settings: one-time move to the new AFA, new regions
    r('{settings:f.settings};if(d==="quotes")','{settings:book.migrate(f.settings,We)};if(d==="quotes")')
    r('h.sun.perlis=h.sun.kedah,st(h)','h.sun.perlis=h.sun.kedah,h.afaRev=249,st(h)')
    # the old version picker makes room for the battery choice
    r('U.innerHTML=\'<div><strong>计算版本</strong><small>同一组资料，切换后重新计算</small></div><div class="segmented"><button data-version="reference">原站版</button><button data-version="v242">V24.2版</button><button data-version="v244">V24.4版</button></div><span class="afa-current"></span>\'',
      'U.innerHTML=\'<span class="afa-current"></span>\'')
    r('T.querySelector(".system-mode-picker").before(F),','T.querySelector(".system-mode-picker").before(F),T.querySelector(".choice-row").after(Object.assign(document.createElement("div"),{className:"choice-row book249"})),')
    r('e.querySelectorAll("[data-version]").forEach(Q=>{Q.classList.toggle("selected",Q.dataset.version===l.version),Q.setAttribute("aria-pressed",String(Q.dataset.version===l.version))}),',
      'book.form(e,l,key=>{I(),l.battery249=key,l.sale249=null;const had=!!a;R();had?z():(a=null,G())}),')
    r('l.version==="reference"?"原站版 · V23.8":`EXCEL ${Ge[l.version].replace("版","")}`','"V24.9"')
    r('if(i.dataset.version){I(),l.version=i.dataset.version,z();return}','')
    # calculation
    r('function z(d=!1){I(),l.entrySource==="direct"&&(t=null),l.entrySource="system";try{a=Ct(l,{...r,afa:l.afa,rebate:l.rebateEnabled===!1?0:r.rebate}),a.entrySource="system"',
      'async function z(d=!1){const id=++bookSeq,old=a&&!a.table&&a.version!=="v249"&&Be(a)!=="direct"&&book.sameSystem(l,a.input);I(),l.entrySource==="direct"&&(t=null),l.entrySource="system";try{const cfg={...r,sun:{...We.sun,...r.sun},afa:l.afa,rebate:l.rebateEnabled===!1?0:r.rebate};if(old&&book.sameSystem(l,a.input))a=Ct(l,cfg);else{if(l.version!=="v249"){l.version="v249",l.battery249="dyness",l.sale249=null;for(const k of["book","tier","remote","offerKey","offerZone","offerRev","sale"])delete l[k];t&&S("旧报价没有改动。这份按新价重新计算，会存成新的记录。");t=null,kept="";[0,1,2].some(i=>l.plans.includes(i)&&i)||(l.plans=[0,1,2])}const ask=structuredClone(l);a=null,G("…");const next=await book.calculate(ask,cfg,Ct,Ie);if(id!==bookSeq||o!=="quote"||!book.sameInput(ask,l))return;l.sale249=next.input.sale249,a=next,a.input=structuredClone(l)}a.entrySource="system"')
    r('catch(i){a=null,G(i.message)}}function G(d=""){','catch(i){if(id!==bookSeq||o!=="quote")return;a=null,G(i.message)}}function G(d=""){')
    r('re(O,"h2",d?"此输入暂时无法生成报价":"报价结果会显示在这里"),re(O,"p",d||','re(O,"h2",d==="…"?"正在读取最新价格…":d?"此输入暂时无法生成报价":"报价结果会显示在这里"),re(O,"p",d==="…"?"":d||')
    # screen
    r('F=a.device.phase===1?"Single Phase":"Three Phase";re(f,".result-heading h2"','dv=book.mixed(a,[0,1,2]),F=a.device.phase===1?"Single Phase":"Three Phase";re(f,".result-heading h2"')
    r('${a.kwp.toFixed(2)}kWp · ${a.device.brand} ${a.device.power}kWac · ${a.device.model} · ${Ge[a.version]}`);let U=','${a.kwp.toFixed(2)}kWp · ${dv.brand} ${dv.power}kWac · ${dv.model} · ${Ge[a.version]}`);let U=')
    r('[`${a.device.power} kWac`,`${a.device.brand} · ${a.device.model}`]','[`${dv.power} kWac`,`${dv.brand} · ${dv.model}`]')
    r('re(O,".price-box > div:first-child strong",me(w.original))','re(O,".price-box > div:first-child strong",book.money(w.original,me))')
    r('re(O,".final-price",me(w.final))','re(O,".final-price",book.money(w.final,me))')
    r('f.querySelector(".result-heading").after(O)}let oe=f.querySelectorAll(".result-actions button")','f.querySelector(".result-heading").after(O)}book.present(f,a,offer=>{l.sale249=offer,z()});let oe=f.querySelectorAll(".result-actions button")')
    # simple PDF
    r('h=a.device.phase===1?"Single Phase":"Three Phase";re(B,".quote-header p"','dv=book.mixed(a,d,f?"en":"zh"),h=a.device.phase===1?"Single Phase":"Three Phase";re(B,".quote-header p"')
    r('X[1].textContent=a.device.model,re(x[1],"span",`${a.device.power} kWac`)','X[1].textContent=dv.model,re(x[1],"span",`${dv.power} kWac`)')
    r('H[1].textContent=`${a.device.brand} · ${a.device.model} · ${a.device.power}kWac`','H[1].textContent=(v=>`${v.brand} · ${v.model} · ${v.power}kWac`)(book.deviceOf(a,J))')
    r('re(E,".quote-price > div:first-child strong",me(O.original))','re(E,".quote-price > div:first-child strong",book.money(O.original,me))')
    r('re(E,".quote-price em",me(O.final))','re(E,".quote-price em",book.money(O.final,me))')
    r('B.querySelectorAll(".quote-price > b").forEach(J=>J.textContent=l.rebateEnabled===!1?f?"Payable price"','book.pdf(B,a,f),B.querySelectorAll(".quote-price > b").forEach(J=>J.textContent=l.rebateEnabled===!1?f?"Payable price"')
    # full proposal
    r('e.device.power<=12?"deye-lv12":"deye-lv20"','parseFloat(e.device.power)<=12?"deye-lv12":"deye-lv20"')
    r('p.id===((e.battery?.brand||"Dyness").toUpperCase().includes("EVE")?"eve":"dyness")','p.id===((e.battery?.brand||"Dyness").toUpperCase().includes("EVE")?"eve":/genix/i.test(e.battery?.brand)?"genix-box":"dyness")')
    r('||v[1]);let Y=[[o("太阳能板"','||v[1],/genix/i.test(e.battery?.brand)&&(v[2]=ge(e.battery.brand+" "+e.battery.model)));let Y=[[o("太阳能板"')
    r('function A(){I(),z.activate(G())','function A(){I(),r||(p.device=book.mixed(p,p.input.plans.filter(i=>p.plans[i]?.available),p.input.language==="zh"?"zh":p.input.language==="ms"?"ms":"en")),z.activate(G())')
    r('p.version==="v244"?"V24.4":','p.version==="v249"?"V24.9":p.version==="v244"?"V24.4":')
    r('te=[[[c("应付系统原价（回扣前）","Payable price (before rebate)"),""],"original"]','te=[...i.some(V=>V.device&&V.device.key!==i[0].device?.key)?[[[c("逆变器","Inverter"),""],"device"]]:[],[[c("应付系统原价（回扣前）","Payable price (before rebate)"),""],"original"]')
    r('<td>${se==="payback"?','<td>${se==="device"?pe(ve.device.brand+" "+ve.device.power+"kW · "+ve.device.model):se==="payback"?')
    r('</small><strong class="red">\'+l(E.saving)+"</strong></div>"','</small><strong class="red">\'+l(E.saving)+"</strong>"+(E.device&&N.some(x=>x.device?.key!==E.device.key)?"<br><small>"+ge(E.device.brand+" "+E.device.power+"kW · "+E.device.model)+"</small>":"")+"</div>"')
    # instalment per month in the other PDFs
    r('H[2].textContent=J?`${J} × ${i.batteryNominal}kWh`:f?"No battery":"没有电池",','H[2].textContent=J?`${J} × ${i.batteryNominal}kWh`:f?"No battery":"没有电池",(t=>{if(!t||!a.table)return;let D=H[2].closest("div").cloneNode(!0);D.querySelector("dt").textContent=l.language==="ms"?"Ansuran":f?"Instalment":"分期每月",D.querySelector("dd").textContent=t,H[2].closest("dl").append(D)})(book.monthlyText(O.original,l.language)),')
    r('[[p.input.rebateEnabled===!1?c("最终价格","Final price")','...p.table&&book.monthly(1)!==null?[[[c("分期每月（HLB 60 期）","Instalment a month (HLB, 60 months)"),""],"epp"]]:[],[[p.input.rebateEnabled===!1?c("最终价格","Final price")')
    r('<td>${se==="device"?','<td>${se==="epp"?book.money(Math.round(book.monthly(ve.original)*100)/100,Ae):se==="device"?')
    r('w=[["original",o("应付价格","Payable")],','w=[["original",o("应付价格","Payable")],...e.table&&!j&&book.monthly(1)!==null?[["epp",o("分期每月，HLB 60 期","Instalment, HLB 60 months")]]:[],')
    r('...N.map(ce=>H==="payback"?','...N.map(ce=>H==="epp"?l(Math.round(book.monthly(ce.original)*100)/100):H==="payback"?')
    r('"</strong>"+(E.device&&N.some(','"</strong>"+(e.table&&!j&&book.monthly(1)!==null?"<br><small>"+o("分期每月 ","Instalment ")+l(Math.round(book.monthly(E.original)*100)/100)+"</small>":"")+(E.device&&N.some(')
    # settings page: the price inputs no longer decide anything
    r('T.querySelectorAll("[data-setting]").forEach(x=>{x.dataset.setting in n&&','book.hideOldPrices(T),T.querySelectorAll("[data-setting]").forEach(x=>{x.dataset.setting in n&&')
    r('f.textContent="各版共用 AFA、日照和太阳板价格；以下原电池参数用于原站版/V24.2。V24.4 Dyness 为当前方案；V24.3 EVE 参数只用于历史报价。"','f.textContent="价格统一用公司新价 V24.9，不在这里改。这里可以改 AFA、日照、用电比例和回扣。"')
    # saved quotations keep their price: never recalculate on opening; a copy gets the new price
    r('r=structuredClone(U.settings);let ce=','r=structuredClone(U.settings),r.sun={...We.sun,...r.sun};if(l.afaMode==="local"&&U.settings.afa!==$)l.afaMode="manual",l.afa=l.manualAfa=U.settings.afa;let ce=')
    r('if(K("quote"),l.afaMode==="local"&&U.settings.afa!==$){z(),S(i("已按本机 AFA 重新计算；保存后更新此记录。","Recalculated using local AFA. Save to update this record."));return}','if(K("quote"),ee&&!(U.table?.v===249)){l.version==="v249"&&(l.version="v244"),l.afaMode="local",l.sale249=null,a=null,z(),S(i("已复制，并按新价重新计算。原来的报价没有改动。","Copied and calculated with the new prices. The original is unchanged."));return}')
    # the full proposal can be opened before a calculation
    r('.addEventListener("click",()=>{let p;try{p=t()}catch','.addEventListener("click",async()=>{let p;try{p=await t()}catch')
    r('Yt(e,()=>{if(l.entrySource==="direct")','Yt(e,async()=>{if(l.entrySource==="direct")')
    r('if(I(),a||z(),!a)throw','if(I(),a||await z(),!a)throw')
    return f
def pdf(src):
    f=F(src);r=f.r
    r("sungrow = /sungrow/i.test(result.device.brand)","dev = p.device || result.device, kinds = [...new Map(use.map(q => [q.device?.key, q])).values()].filter(q => q.device), split = kinds.length > 1, sungrow = /sungrow/i.test(dev.brand)",esc=False)
    r("inv: device(result.device) && device(result.device) + '.webp'","inv: device(dev) && device(dev) + '.webp'",esc=False)
    r("`${result.device.brand} ${result.device.power}kW`, result.device.model || ''","`${dev.brand} ${split ? kinds.map(q => q.device.power).join(' / ') : dev.power}kW`, split ? kinds.map(q => `${q.device.model} · ${q.batteries ? T.dev[2] : T.plan(0)}`).join('　') : dev.model || ''",esc=False)
    if "genix-box" not in f.t:
        r("bat: cell(result.battery)","bat: /genix/i.test(result.battery?.brand) ? '../catalog/products/genix-box.png' : cell(result.battery)",esc=False)
        for v in ('q','p'):
            f.t=f.t.replace(f'rm({v}.final)',f'cash({v}.final)').replace(f'rm({v}.original)',f'cash({v}.original)')
        f.t=f.t.rstrip('\n')+"\nfunction cash(v) { return 'RM' + v.toLocaleString('en-MY', { minimumFractionDigits: Number.isInteger(v) ? 0 : 2, maximumFractionDigits: 2 }); }\n"
    return f
def editions(f,codex):
    """The new company template for everybody, and two more pages in the long QUI edition."""
    r=lambda a,b,n=1:f.r(a,b,n,esc=False)
    r("import {renderCompany} from './company-proposal-2027.mjs';",("import {renderCompany} from './company-proposal-2027.mjs';" if codex else "")+"\nimport {renderNew,companyName,words249} from './company-new.mjs?v=1';")
    if not codex: f.t=re.sub(r"mode==='company2027'\?await renderCompany\([^;]*?\):await render\(result, now, innerWidth <= 700 \? \.85 : 1\)","await render(result, now, innerWidth <= 700 ? .85 : 1)",f.t);f.t=f.t.replace("options.edition==='company2027' ? await renderCompany(result,options,1.25) : ","")
    r("const T = TEXT[options.language] || TEXT[forCustomer()], out = ","if(options.edition==='new')return new File([await bind(await renderNew(result,options,1.5))],[(options.name||'').replace(/[\\\\/:*?\"<>|]/g,' ').trim(),companyName(options.language)].filter(Boolean).join(' ')+'.pdf',{type:'application/pdf'});\n  const T = TEXT[options.language] || TEXT[forCustomer()], out = ")
    f.t=f.t.replace("['sun','company2027']","['sun','company2027','new']")
    r("edition.append(option,companyOption);","const own=allowed(),newOption=new Option('', 'new');edition.prepend(newOption);if(own)edition.append(option"+(",companyOption" if codex else "")+");")
    r("const names_=1;","",0)
    r("const T = words(), U = T.ui; set(option, U[0]);","const T = words(), U = T.ui; set(newOption, {zh:'新的公司模板',en:'New company template',ms:'Templat syarikat baharu'}[lang()]); set(option, U[0]);")
    r("mode==='company2027'?companyOption.textContent+","['company2027','new'].includes(mode)?(mode==='new'?newOption:companyOption).textContent+")
    f.t,n=re.subn(r"const made = (?!mount)","const made = mode==='new'?await renderNew(result,now,innerWidth<=700?.7:.85):",f.t);assert n==1,n
    r("editor.classList.toggle('company2027-mode',mode==='company2027');","editor.classList.toggle('company2027-mode',['company2027','new'].includes(mode));for(const [row,mine] of extra)row.classList.toggle('sun-keep',mine||mode==='new');")
    r("const favourite = () =>","const extra=[];for(const k of ['address','quoteDate','deposit','before','after']){const row=find(k)?.closest('label'),group=row?.closest('.proposal-field-group');for(const x of [row,group])if(x&&!extra.some(e=>e[0]===x))extra.push([x,x.classList.contains('sun-keep')])}\n  const favourite = () =>")
    r("name: find('customerName').value.trim(), quoteDate","name: find('customerName').value.trim(), address:find('address')?.value.trim()||'', quoteDate")
    r("const previous=find('extendedEdition')?.value||'';","const held=find('extendedEdition'),previous=held?held.value||'':saved().mode||'';")
    r("'].includes(previous)) {","'].includes(previous)&&(own||previous==='new')) {")
    r("return { names: () => { names(); draw(); }, end()","return { own, names: () => { names(); draw(); }, end()")
    r("option.remove();","newOption.remove();option.remove();")
    r("return ALLOWED.includes(","if (typeof parent.spowerOwner === 'boolean') return parent.spowerOwner; return ALLOWED.includes(")
    r("if (!allowed()) { if (here) { here.end(); mounted.delete(editor); } return; }\n  if (here) return;","if (here && here.own === allowed()) return; if (here) { here.end(); mounted.delete(editor); }")
    r("mode==='company2027'&&e?.message","['company2027','new'].includes(mode)&&e?.message&&e.message!=='empty'",2)
    # long QUI edition: how it works, payment and project steps
    r("detail = false, language }","detail = false, language, paymentFields = [] }")
    r("total = detail ? 5 : 2","total = detail ? 7 : 2")
    r("if (detail) { need.c1 = 'r50.webp';","if (detail) { need.how = '../company/how.webp'; need.c1 = 'r50.webp';")
    r("P.wrap(T.same, M, end + 50, IW, 25)","P.wrap(T.same + epp, M, end + 50, IW, 25)")
    r("import {renderNew,companyName,words249}","import {monthly} from './price-ui.mjs?v=249';\nimport {renderNew,companyName,words249}")
    r("  const units = Math.min(3","  const epp = result.table && monthly(1) !== null ? { zh: ' 分期每月（HLB 60 期）：', en: ' Instalment a month (HLB, 60 months): ', ms: ' Ansuran sebulan (HLB, 60 bulan): ' }[language || lang()] + use.map(q => `${T.plan(q.batteries)} ${cash(Math.round(monthly(q.original)))}`).join('　') : '';\n  const units = Math.min(3")
    r("foot(P, 4, T.estimate)","foot(P, 5, T.estimate)");r("foot(P, 5, basis)","foot(P, 7, basis)")
    r("    /* 4. Plans */","""    /* 4. How it works */
    page(P => { const N = words249(language), y = head(P, N.t[1]), g = P.g, ih = IW * .71; P.photo(pics.how, M, y, IW, ih, 32); if (language !== 'en') [[.291, .083, .186], [.45, .508, .197], [.214, .648, .12], [.669, .742, .128], [.815, .182, .176], [.816, .881, .176]].forEach(([a, b, c], i) => { const x = M + a * IW, t = y + b * ih, h = .074 * ih, w = c * IW; P.box(x, t, w, h, '#fff', h / 2); P.disc(x + h / 2, t + h / 2, h / 2, C.night); P.text(i + 1, x + h / 2, t + h / 2 + 10, 28, 800, C.gold, 'center'); P.text(N.lab[i], x + h + 8, t + h / 2 + 9, 25, 700, C.ink, 'left', w - h - 18); });
      const top = y + ih + 50, cw = (IW - 40) / 2; N.how.forEach(([a, b], i) => { const x = M + i % 2 * (cw + 40), t = top + Math.floor(i / 2) * 156; P.disc(x + 30, t + 26, 30, C.gold); P.text(i + 1, x + 30, t + 38, 32, 800, C.ink, 'center'); P.text(a, x + 80, t + 24, 29, 800, C.ink, 'left', cw - 84); P.wrap(b, x + 80, t + 58, cw - 84, 21, C.soft, 400, 1.35); }); foot(P, 4); });
    /* 5. Plans */""")
    r("    /* 5. Company roofs, steps, contact */","""    /* 6. Payment and project steps */
    page(P => { const N = words249(language), y = head(P, N.t[4]) + 10, money = [0, 1, 2].map(i => String(paymentFields[i] || '').trim() || ['5%', '45%', '50%'][i]), at = { 0: 0, 2: 1, 3: 2 }, x = M + 72, hs = [190, 262, 190, 230, 200]; let t = y; P.line(M + 26, y + 26, M + 26, y + 872 + 26, C.gold, 6);
      N.ms.forEach(([a, b, c], i) => { const w = i in at ? 640 : IW - 90; P.disc(M + 26, t + 26, 28, C.night); P.text(i + 1, M + 26, t + 38, 30, 800, C.gold, 'center'); P.text(a, x, t + 38, 34, 800, C.ink, 'left', w); let e = P.wrap(b, x, t + 78, w, 23, C.soft, 400, 1.4); if (c) P.wrap(c, x, e + 4, w, 22, C.red, 700, 1.3); if (i in at) { const [p, q] = N.pays[at[i]], bx = W - M - 330; P.box(bx, t - 8, 330, 164, C.cream, 24); P.text(money[at[i]], bx + 26, t + 58, 58, 800, C.red, 'left', 280); P.text(p, bx + 26, t + 94, 25, 700, C.ink, 'left', 280); P.wrap(q, bx + 26, t + 122, 284, 18, C.soft, 400, 1.25); } t += hs[i]; });
      P.box(M, 1470, IW, 116, C.cream, 24); P.wrap(N.note, M + 28, 1508, IW - 56, 20, C.soft, 400, 1.4); foot(P, 6); });
    /* 7. Company roofs, steps, contact */""")
    return f
def carry(src):
    f=F(src);f.r("inverter:{brand:result.device.brand||'',model:result.device.model||''}","inverter:(d=>({brand:d.brand||'',model:d.model||''}))(plan.device||result.device)",esc=False);return f
def html(src):
    f=F(src);f.t=re.sub(r'app\.js\?v=[\w-]+','app.js?v=price-249',f.t);f.t=f.t.replace('/tool-workshop.mjs?v=ms18','/tool-workshop.mjs?v=price249').replace('customer-pdf.mjs?v=1','customer-pdf.mjs?v=249').replace('workbench.mjs?v=tier-bridge-1','workbench.mjs?v=price-249');f.r('</head>','<link rel="stylesheet" href="quote-ui.css?v=1"></head>',esc=False);f.r('</body>','<script type="module" src="quote-ui.mjs?v=1"></script></body>',esc=False);return f
def shell(src):
    f=F(src);f.r("bm?'Versi pengiraan dan AFA':en()?'Calculation version & AFA':'计算版本与 AFA 设置'","bm?'Tetapan AFA':en()?'AFA setting':'AFA 设置'",esc=False);return f
def beta(f):
    r=f.r
    f.t='import * as pay from "./payment-schedules.mjs";\n'+f.t
    r('"自动计算三套方案 →")}async function z(','"自动计算三套方案 →");pay.mountPayment(T,l,patch=>{if(l.paymentScheduleId===patch.paymentScheduleId&&l.paymentAgreedDate===patch.paymentAgreedDate&&l.paymentDateConfirmed===patch.paymentDateConfirmed)return;bookSeq++;t=null;kept="";Object.assign(l,patch);let fields=Ee();delete fields.deposit;delete fields.before;delete fields.after;Xe(fields);if(a)a.input=structuredClone(l);R();G()})}async function z(')
    r('a=next,a.input=structuredClone(l)}a.entrySource="system"','a=next,a.input=structuredClone(l)}if(l.paymentScheduleId){const chosen=pay.selection(pay.scheduleFor(l).id,l.paymentAgreedDate,l.paymentDateConfirmed);Object.assign(l,chosen),Object.assign(a.input,chosen)}a.entrySource="system"')
    assert 'preservedBook' not in f.t and 'book3' not in f.t,[f.t[max(0,f.t.find(k)-200):f.t.find(k)+80] for k in('preservedBook','book3') if k in f.t]
    return f
def ui(o):
    import shutil;open(o+'company-new.mjs','w').write(open(B+'new/company-new.mjs').read());shutil.copytree(B+'out/assets',o+'company',dirs_exist_ok=True)
    c=open(B+'new/quote-ui.css.src').read();c=re.sub(r'(?<![\w-])Q (?=[.#:>])','html[data-q5] body #quote-app#quote-app#quote-app ',c).replace('Q = html[data-q5] body #quote-app#quote-app#quote-app ','')
    open(o+'quote-ui.css','w').write(c);open(o+'quote-ui.mjs','w').write(open(B+'new/quote-ui.mjs').read())
if __name__=='__main__':
    o=B+'out/prod/quotation/'
    app(B+'prod/quotation/app.js').w(o+'app.js');editions(pdf(B+'b20/quotation/customer-pdf.mjs'),False).w(o+'customer-pdf.mjs');carry(B+'prod/quotation/carry-buttons.mjs').w(o+'carry-buttons.mjs');html(B+'prod/quotation/workbench.html').w(o+'workbench.html')
    shell(B+'prod/tool-workshop.mjs').w(B+'out/prod/tool-workshop.mjs')
    open(o+'price-ui.mjs','w').write(open(B+'new/price-ui.mjs').read());b=B+'out/beta/quotation/'
    beta(app(B+'merge/app.js')).w(b+'app.js');editions(pdf(B+'b20/quotation/customer-pdf.mjs'),True).w(b+'customer-pdf.mjs');carry(B+'b20/quotation/carry-buttons.mjs').w(b+'carry-buttons.mjs');html(B+'b20/quotation/workbench.html').w(b+'workbench.html');shell(B+'prod/tool-workshop.mjs').w(B+'out/beta/tool-workshop.mjs')
    css=open(B+'b20/quotation/price.css').read()+'\n.price-all{list-style:none;margin:14px 0;padding:0;border-top:1px solid #ffffff2e}.price-all li{display:grid;grid-template-columns:1fr auto;gap:2px 12px;padding:10px 0;border-bottom:1px solid #ffffff2e;font-size:15px;line-height:1.45}.price-all strong{grid-column:1/-1;color:#ffdc90}\n';open(b+'price.css','w').write(css)
    c=F(B+'b20/quotation/company-proposal-2027.mjs');print('proposal device uses',c.t.count('result.device'));c.r("const a=plans.find(x=>x.index===star)||plans[0];if(!a)throw Error('No calculated quotation is selected');","const a=plans.find(x=>x.index===star)||plans[0];if(!a)throw Error('No calculated quotation is selected');if(a.plan.device)result={...result,device:a.plan.device};",esc=False);c.w(b+'company-proposal-2027.mjs')
    open(b+'price-ui.mjs','w').write(open(B+'new/price-ui.mjs').read());ui(b);print('built')
