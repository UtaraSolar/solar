import re,os
from shutil import copy as shutil_copy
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
    f.t='import * as book from "./price-ui.mjs?v=260";let bookSeq=0;\n'+f.t
    r('<aside class="proposal-fields">','<aside class="proposal-fields"><input type="hidden" data-proposal="coRoof"><input type="hidden" data-proposal="coBuilding">')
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
      'async function z(d=!1){const id=++bookSeq,old=a&&!a.table&&a.version!=="v249"&&Be(a)!=="direct"&&book.sameSystem(l,a.input);I(),l.entrySource==="direct"&&(t=null),l.entrySource="system";try{const cfg={...r,sun:{...We.sun,...r.sun},afa:l.afa,rebate:l.rebateEnabled===!1?0:r.rebate,rebateFull:r.rebate};if(old&&book.sameSystem(l,a.input))a=Ct(l,cfg);else{if(l.version!=="v249"){l.version="v249",l.battery249="dyness",l.sale249=null;for(const k of["book","tier","remote","offerKey","offerZone","offerRev","sale"])delete l[k];t&&S("旧报价没有改动。这份按新价重新计算，会存成新的记录。");t=null,kept="";[0,1,2].some(i=>l.plans.includes(i)&&i)||(l.plans=[0,1,2])}const ask=structuredClone(l);a=null,G("…");const next=await book.calculate(ask,cfg,Ct,Ie);if(id!==bookSeq||o!=="quote"||!book.sameInput(ask,l))return;l.sale249=next.input.sale249,a=next,a.input=structuredClone(l)}a.entrySource="system"')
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
    r("import {renderCompany} from './company-proposal-2027.mjs';",("import {renderCompany} from './company-proposal-2027.mjs';" if codex else "")+"\nimport {renderNew,companyName,words249} from './company-new.mjs?v=8';")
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
    r("P.wrap(T.same, M, end + 50, IW, 25)","P.wrap(T.same + epp + (backNote(result, language || lang()) ? ' ' + backNote(result, language || lang()) : ''), M, end + 50, IW, 25)")
    r("import {renderNew,companyName,words249}","import {monthly,extraNote,noText,backNote} from './price-ui.mjs?v=260';\nimport {renderNew,companyName,words249}")
    r("  const units = Math.min(3","  const epp = result.table && monthly(1) !== null ? { zh: ' 分期每月（HLB 60 期）：', en: ' Instalment a month (HLB, 60 months): ', ms: ' Ansuran sebulan (HLB, 60 bulan): ' }[language || lang()] + use.map(q => `${T.plan(q.batteries)} ${cash(Math.round(monthly(q.original)))}`).join('　') : '';\n  const units = Math.min(3")
    r('result.input.paybackNet === false ? p.original : p.final',"result.input.paybackNet === false ? p.original : result.table?.net ? p.original - (result.settings.rebateFull ?? result.settings.rebate) : p.final")
    r('foot(P, 2, T.cum)',"foot(P, 2, T.cum + (backNote(result, language || lang()) ? ' ' + backNote(result, language || lang()) : ''))")
    r("Math.round(result.input.dayShare * 100));\n","Math.round(result.input.dayShare * 100)) + (extraNote(result, language || lang()) ? ' ' + extraNote(result, language || lang()) : '');\n")
    r("P.text(name || today, W - M, 86,","P.text([name || today, noText(result.input)].filter(Boolean).join(' · '), W - M, 86,")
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
    # one clear list of editions: company 13 pages, company short, personal, the older master, QUI
    n0=f.t.count("['company2027','new']");f.t=f.t.replace("['company2027','new']","['company2027','new','new5']").replace("['sun','company2027','new']","['sun','company2027','new','new5']")
    r("options.edition==='new')return new File([await bind(await renderNew(result,options,1.5))]","/^new/.test(options.edition))return new File([await bind(await renderNew(result,{...options,short:options.edition==='new5'},1.5))]")
    r("companyName(options.language)]","companyName(options.language,options.edition==='new5')]")
    r("const made = mode==='new'?await renderNew(result,now,","const made = /^new/.test(mode)?await renderNew(result,{...now,short:mode==='new5'},")
    r("(mode==='new'?newOption:companyOption)","(mode==='new'?newOption:mode==='new5'?new5Option:companyOption)")
    r("mine||mode==='new'","mine||/^new/.test(mode)")
    r("(own||previous==='new')) {","(own||/^new/.test(previous))) {")
    r("newOption=new Option('', 'new');edition.prepend(newOption);","newOption=new Option('', 'new'),new5Option=new Option('', 'new5');edition.prepend(newOption,new5Option);")
    if codex:r("edition.append(option,companyOption);","edition.append(option);");r("previous=held?held.value||'':saved().mode||'';","previous=(held?held.value||'':saved().mode||'').replace(/^company2027$/,'new');")
    r("newOption.remove();option.remove();","newOption.remove();new5Option.remove();option.remove();")
    r("set(newOption, {zh:'新的公司模板',en:'New company template',ms:'Templat syarikat baharu'}[lang()]); set(option, U[0]);","""const O=v=>[...edition.options].find(o=>o.value===v),name=(o,z,e,m)=>o&&set(o,{zh:z,en:e,ms:m}[lang()]);name(newOption,'公司版 · 完整 13 页（跟公司网站一样）','Company · full 13 pages (same as the company website)','Syarikat · penuh 13 halaman (sama seperti laman syarikat)');name(new5Option,'公司版 · 精简 5 页（价钱、保固、付款）','Company · short 5 pages (price, warranty, payment)','Syarikat · ringkas 5 halaman (harga, waranti, bayaran)');name(O('personal'),'个人版 · 可以选风格','Personal · choose a style','Peribadi · pilih gaya');name(O('company-master'),'旧的公司母版 · 以前的格式','Older company master','Templat lama syarikat'); set(option, U[0]+{zh:' · 只有您看得到',en:' · only you see this',ms:' · hanya anda nampak'}[lang()]);""")
    # the company's present terms are 5 / 65 / 30; the fields arrive filled with the older split
    r("if(next===on&&mode===(next?choice:''))return;","if(next===on&&mode===(next?choice:''))return;{const F=['deposit','before','after'].map(find),now=F.map(x=>String(x?.value||'').replace(/\\s/g,'')).join('/'),co=/^new/.test(choice);if(F.every(Boolean)){if(co&&/^(5%\\/45%\\/50%|\\/\\/)$/.test(now)){termsWere=F.map(x=>x.value);['5%','65%','30%'].forEach((v,i)=>{F[i].value=v})}else if(!co&&termsWere&&now==='5%/65%/30%'){termsWere.forEach((v,i)=>{F[i].value=v});termsWere=null}}}")
    r("const favourite = () =>","let termsWere=null;\n  const favourite = () =>")
    # the English edition that follows the company website's PDF in everything, with its two cover details
    f.t=f.t.replace("'new','new5']","'new','newco','new5']")
    r("edition.prepend(newOption,new5Option);","const newcoOption=new Option('', 'newco');edition.prepend(newOption,newcoOption,new5Option);")
    r("newOption.remove();new5Option.remove();","newOption.remove();newcoOption.remove();new5Option.remove();roofRow.remove();houseRow.remove();")
    r("{...options,short:options.edition==='new5'}","{...options,short:options.edition==='new5',same:options.edition==='newco'}")
    r("{...now,short:mode==='new5'}","{...now,short:mode==='new5',same:mode==='newco'}")
    r("companyName(options.language,","companyName(options.edition==='newco'?'en':options.language,")
    r("mode==='new5'?new5Option:companyOption","mode==='new5'?new5Option:mode==='newco'?newcoOption:companyOption")
    r("'公司版 · 完整 13 页（跟公司网站一样）','Company · full 13 pages (same as the company website)','Syarikat · penuh 13 halaman (sama seperti laman syarikat)');","'公司版 · 完整 13 页（中文 / English / BM）','Company · full 13 pages (three languages)','Syarikat · penuh 13 halaman (tiga bahasa)');name(newcoOption,'公司原版 · 纯英文 13 页（跟公司网站一模一样）','Company original · English, 13 pages (exactly as the company website)','Asal syarikat · Inggeris, 13 halaman (sama seperti laman syarikat)');for(const [row,w] of [[roofRow,{zh:'屋顶类型（印在封面，可不填）',en:'Roof type (on the cover, optional)',ms:'Jenis bumbung (pada muka depan, pilihan)'}],[houseRow,{zh:'房屋类型（印在封面，可不填）',en:'Building type (on the cover, optional)',ms:'Jenis bangunan (pada muka depan, pilihan)'}]])if(row.firstChild.data!==w[lang()])row.firstChild.data=w[lang()];")
    r("let termsWere=null;","""let termsWere=null;
  // Kept with the customer they were typed for, so the next customer starts empty.
  const cover=(key,list)=>{const row=document.createElement('label'),field=document.createElement('input'),choices=document.createElement('datalist'),store=find(key),who=()=>find('customerName').value.trim();row.className='co-only sun-keep';choices.id='list-'+key;for(const v of list)choices.append(new Option(v));field.setAttribute('list',choices.id);field.maxLength=40;row.append(document.createTextNode(''),field,choices);try{const [n,v]=JSON.parse(store?.value||'[]');if(n===who())field.value=v||''}catch{}const keep=()=>{if(store)store.value=field.value?JSON.stringify([who(),field.value]):''};field.addEventListener('input',keep);find('customerName').addEventListener('input',keep,true);tongueRow.after(row);return row};
  const houseRow=cover('coBuilding',['Terrace','Semi-D','Bungalow']),roofRow=cover('coRoof',['Roof tiles','Metal deck','RC roof']);""")
    r("address:find('address')?.value.trim()||'',","address:find('address')?.value.trim()||'', roof:roofRow.querySelector('input').value.trim(), building:houseRow.querySelector('input').value.trim(),")
    r("editor.classList.toggle('sun-mode',on);","editor.classList.toggle('sun-mode',on);editor.classList.toggle('co-mode',mode==='newco');")
    r(".proposal-editor:not(.sun-mode) .sun-only{display:none!important}",".proposal-editor:not(.sun-mode) .sun-only,.proposal-editor:not(.co-mode) .co-only,.co-mode .co-hide{display:none!important}")
    r("tongueRow.className = 'sun-only sun-keep';","tongueRow.className = 'sun-only sun-keep co-hide';")
    return f
def carry(src):
    f=F(src);f.r("roi:round(input.paybackNet===false?plan.original:plan.final)","roi:round(input.paybackNet===false?plan.original:result.table?.net?plan.original-(result.settings.rebateFull??result.settings.rebate):plan.final)",esc=False);f.r("inverter:{brand:result.device.brand||'',model:result.device.model||''}","inverter:(d=>({brand:d.brand||'',model:d.model||''}))(plan.device||result.device)",esc=False);return f
def html(src):
    f=F(src);f.t=re.sub(r'app\.js\?v=[\w-]+','app.js?v=price-260',f.t);f.t=f.t.replace('/tool-workshop.mjs?v=ms18','/tool-workshop.mjs?v=price249').replace('customer-pdf.mjs?v=1','customer-pdf.mjs?v=260').replace('workbench.mjs?v=tier-bridge-1','workbench.mjs?v=price-249');f.t=f.t.replace('customer-pdf.mjs?v=company2027-1','customer-pdf.mjs?v=company2027-256');f.r('</head>','<link rel="stylesheet" href="quote-ui.css?v=11"></head>',esc=False);f.r('</body>','<script type="module" src="quote-ui.mjs?v=14"></script></body>',esc=False);return f
def shell(src):
    f=F(src);f.r("bm?'Versi pengiraan dan AFA':en()?'Calculation version & AFA':'计算版本与 AFA 设置'","bm?'Tetapan AFA':en()?'AFA setting':'AFA 设置'",esc=False);return f
def beta(f):
    r=f.r
    f.t='import * as pay from "./payment-schedules.mjs";\n'+f.t
    r('"自动计算三套方案 →")}async function z(','"自动计算三套方案 →");pay.mountPayment(T,l,patch=>{if(l.paymentScheduleId===patch.paymentScheduleId&&l.paymentAgreedDate===patch.paymentAgreedDate&&l.paymentDateConfirmed===patch.paymentDateConfirmed)return;bookSeq++;t=null;kept="";Object.assign(l,patch);let fields=Ee();delete fields.deposit;delete fields.before;delete fields.after;Xe(fields);if(a)a.input=structuredClone(l);R();G()})}async function z(')
    r('a=next,a.input=structuredClone(l)}a.entrySource="system"','a=next,a.input=structuredClone(l)}if(l.paymentScheduleId){const chosen=pay.selection(pay.scheduleFor(l).id,l.paymentAgreedDate,l.paymentDateConfirmed);Object.assign(l,chosen),Object.assign(a.input,chosen)}a.entrySource="system"')
    assert 'preservedBook' not in f.t and 'book3' not in f.t,[f.t[max(0,f.t.find(k)-200):f.t.find(k)+80] for k in('preservedBook','book3') if k in f.t]
    return f
def more(f): # number, extras, second inverter, records money (29 Dec 2026, evening)
    r=f.r
    # what the screen may read and change
    r('e.querySelector("#count").value=s.count??String(l.count);let f=e.querySelector("#device");','e.querySelector("#count").value=s.count??String(l.count);l.device2&&(Ie[l.device2]?.phase!==l.phase||l.phase===3&&Ie[l.device2]?.brand!==l.brand)&&(l.device2="");book.lend({get:()=>l,devices:Ie,change:(p,again)=>{I();Object.assign(l,p);const had=!!a;a=null;R();had||again?z():G()}});let f=e.querySelector("#device");')
    r('f.add(new Option(`${oe.power} kWac · ${oe.brand}`,Q))','f.add(new Option(`${oe.power} kWac · ${oe.brand} · ${book.limitWord(oe.power)}`,Q))')
    r('language:"zh",version:"v249",battery249:"dyness",plans:[0,1,2]}),l=g()','language:"zh",version:"v249",battery249:"dyness",plans:[0,1,2]}),held=null,l=g()')
    r('q("settings").then(d=>{if(d.settings&&(r=d.settings,$=r.afa,','q("settings").then(d=>{setTimeout(()=>book.officeAfa(()=>$,v=>{$=v;r={...r,afa:v};if(o==="quote")R()},We.afa),0);if(d.settings&&(r=d.settings,$=r.afa,')
    # payback after the rebate by default, as the company calculator (Wei, 29 Dec 2026)
    r('rebateEnabled:!1,paybackNet:!1,','rebateEnabled:!1,paybackNet:!0,')
    r('e.input.rebateEnabled===!1||j?o("预计回本期（年）","Payback (yr)"):e.input.paybackNet===!1?','j||e.input.rebateEnabled===!1&&!book.netOf(e)?o("预计回本期（年）","Payback (yr)"):!book.netOf(e)?')
    r('p.input.rebateEnabled===!1?c("预计回本期","Payback"):p.input.paybackNet===!1?','p.input.rebateEnabled===!1&&!book.netOf(p)?c("预计回本期","Payback"):!book.netOf(p)?')
    r('l.rebateEnabled!==!1&&re(O,".roi-row span",(()=>{let g=document.documentElement.lang,n=l.paybackNet!==!1;','(l.rebateEnabled!==!1||book.netOf(a))&&re(O,".roi-row span",(()=>{let g=document.documentElement.lang,n=book.netOf(a);')
    r('l.rebateEnabled!==!1&&re(E,".quote-roi span",l.paybackNet!==!1?','(l.rebateEnabled!==!1||book.netOf(a))&&re(E,".quote-roi span",book.netOf(a)?')
    r('pb.style.display=rb.checked?"flex":"none"','pb.style.display="flex"')
    r(U('"回本年数也扣掉回扣来算","Deduct the rebate from the payback period too","Tolak rebat dalam tempoh pulang modal juga"'),'"回本年数先扣回扣来算","Payback after the rebate","Balik modal selepas rebat"')
    r(U('"不勾：按顾客先付的原价算（跟内部工作台一样）。勾选：按扣掉回扣后的价格算，年数会短一点。","Off: uses the full price the customer pays first, same as the internal workstation. On: uses the price after rebate, so the period is shorter.","Tidak ditanda: guna harga penuh yang dibayar dahulu, sama seperti sistem dalaman. Ditanda: guna harga selepas rebat, jadi tempoh lebih singkat."'),'"勾选：先扣 SuRIA 回扣再算，跟公司计算器一样。不勾：按顾客付的原价算。","On: after the SuRIA rebate, same as the company calculator. Off: on the full price the customer pays.","Ditanda: selepas rebat SuRIA, sama seperti kalkulator syarikat. Tidak ditanda: guna harga penuh yang dibayar."')
    # number and kept original
    r('if(i.auto&&sum(i.snapshot)===kept)return view();','if(i.auto&&!i.number&&sum(i.snapshot)===kept)return view();')
    r('B=void 0}if(i.auto&&(B?same(B.snapshot,i.snapshot):L.some(x=>same(x.snapshot,i.snapshot))))return L;let h=new Date().toISOString(),P={id:B?.id||crypto.randomUUID(),createdAt:B?.createdAt||h,updatedAt:h,revision:B?B.revision+1:1,...(i.auto&&(!B||B.auto)?{auto:!0}:{}),',
      'B=void 0}let was=!!B&&held===B.id&&!book.sameQuote(B.snapshot,i.snapshot),bare=i.number&&!B?.snapshot.input.quoteNo;if(i.auto&&!bare&&!was&&(B?same(B.snapshot,i.snapshot):L.some(x=>same(x.snapshot,i.snapshot))))return L;let src=B?.snapshot.input,no=src?.quoteNo||(i.number||!i.auto||String(i.snapshot.input.name||"").trim()?book.nextNo([...mine,...dev]):""),rev=was?book.nextRev(L,no):src?.quoteNo?src.quoteRev||1:1;if(was&&!src.quoteNo)rev=1;for(const x of[i.snapshot.input,l])no?(x.quoteNo=no,x.quoteRev=rev):(delete x.quoteNo,delete x.quoteRev);if(was)S(document.documentElement.lang==="en"?`Saved as ${book.noText(l)}. The original quotation is unchanged.`:document.documentElement.lang==="ms"?`Disimpan sebagai ${book.noText(l)}. Sebut harga asal tidak berubah.`:`已另存为 ${book.noText(l)}，原本那份没有改动。`);let pr=Ee();if(no&&book.autoNo(pr.quoteNo)&&pr.quoteNo!==book.noText(l))pr.quoteNo=book.noText(l),Xe(pr);(was||!B)&&(held=null);if(was)B=void 0;let h=new Date().toISOString(),P={id:B?.id||crypto.randomUUID(),createdAt:B?.createdAt||h,updatedAt:h,revision:B?B.revision+1:1,...(i.auto&&(!B||B.auto)?{auto:!0}:{}),')
    r('let E=ee=>{t=ee?null:F.id,','let E=ee=>{t=ee?null:F.id,held=t,')
    r('l=structuredClone(U.input),l.entrySource=Z,','l=structuredClone(U.input),ee&&(delete l.quoteNo,delete l.quoteRev),l.entrySource=Z,')
    r('a=structuredClone(U),kept=ee?"":sum(U)','a=structuredClone(U),ee&&(a.input=structuredClone(l)),kept=ee?"":sum(U)')
    r('function y(d){let i=Ee();t=null,','function y(d){let i=Ee();t=held=null,')
    # record list
    r('${i("修改","Updated")} ${new Date(F.updatedAt)','${i("修改","Updated")} ${new Date(F.updatedAt)')
    r('J.textContent=`${O} · R${F.revision} · ','J.textContent=`${book.noText(U.input)||"R"+F.revision} · ${O} · ')
    r('String(F.snapshot.input.name||"").toLocaleLowerCase().includes(','(String(F.snapshot.input.name||"")+" "+book.noText(F.snapshot.input)).toLocaleLowerCase().includes(')
    r('Q.append(oe,ne,J,w,H),B.append(Q)}}','Q.append(oe,ne,J,w,H),B.append(Q)}book.recordMoney(B,X)}')
    # customer documents
    r('let f=A();i=document.createElement("div"),i.className="quote-capture-shell"','await number();let f=A();i=document.createElement("div"),i.className="quote-capture-shell"')
    r('function A(){if(!a)throw','async function number(){if(!a||Be(a)==="direct")return;I();a.input=structuredClone(l);try{await q("quotes",{snapshot:a,auto:!0,number:!0})}catch{}a.input=structuredClone(l)}function A(){if(!a)throw')
    r('l.name||l.phone||l.address){let J=document.createElement("div");J.className="quote-client",J.textContent=[l.name,l.phone,l.address]','l.name||l.phone||l.address||l.quoteNo){let J=document.createElement("div");J.className="quote-client",J.textContent=[l.quoteNo&&(l.language==="ms"?"No. ":f?"No. ":"编号 ")+book.noText(l),l.name,l.phone,l.address]')
    r('let oe=Re(Ee(),"notes",f).trim();if(oe)','let oe=[book.extraLines(a,l.language==="ms"?"ms":f?"en":"zh",d).join("\\n"),Re(Ee(),"notes",f).trim()].filter(Boolean).join("\\n");if(oe)')
    r('b.__sourceIdentity=m,b={customerName:','b.__sourceIdentity=m,p.input.quoteNo&&book.autoNo(b.quoteNo)&&(b.quoteNo=book.noText(p.input)),b={customerName:')
    r('h=$("notes")','h=[j||!e.table?"":ge(book.extraNote(e,r?e.input?.language==="ms"?"ms":"en":"zh")),$("notes")].filter(Boolean).join("<br>")')
    r('ee=Re(b,"notes",Y).trim()','ee=[p.table&&!v?book.extraNote(p,p.input.language==="ms"?"ms":Y?"en":"zh"):"",Re(b,"notes",Y).trim()].filter(Boolean).join("\\n")')
    r('if(I(),a||await z(),!a)throw Error("请先完成有效的报价计算。");return a.input=structuredClone(l),','if(I(),a||await z(),!a)throw Error("请先完成有效的报价计算。");await number();return a.input=structuredClone(l),')
    return f

def ui(o):
    import shutil;open(o+'company-new.mjs','w').write(open(B+'new/company-new.mjs').read());shutil.copytree(B+'out/assets',o+'company',dirs_exist_ok=True);shutil.copytree(B+'out/assets2',o+'company',dirs_exist_ok=True);shutil.copytree(B+'out/assets3',o+'company',dirs_exist_ok=True)
    c=open(B+'new/quote-ui.css.src').read();c=re.sub(r'(?<![\w-])Q (?=[.#:>])','html[data-q5] body #quote-app#quote-app#quote-app ',c).replace('Q = html[data-q5] body #quote-app#quote-app#quote-app ','')
    open(o+'quote-ui.css','w').write(c);open(o+'quote-ui.mjs','w').write(open(B+'new/quote-ui.mjs').read());open(o+'name-mark.mjs','w').write(open(B+'new/name-mark.mjs').read())
if __name__=='__main__':
    o=B+'out/prod/quotation/'
    more(app(B+'prod/quotation/app.js')).w(o+'app.js');editions(pdf(B+'b20/quotation/customer-pdf.mjs'),False).w(o+'customer-pdf.mjs');carry(B+'prod/quotation/carry-buttons.mjs').w(o+'carry-buttons.mjs');html(B+'prod/quotation/workbench.html').w(o+'workbench.html')
    shell(B+'prod/tool-workshop.mjs').w(B+'out/prod/tool-workshop.mjs')
    open(o+'price-ui.mjs','w').write(open(B+'new/price-ui.mjs').read());open(o+'quote-tools.mjs','w').write(open(B+'new/quote-tools.mjs').read());b=B+'out/beta/quotation/'
    more(beta(app(B+'merge/app.js'))).w(b+'app.js');editions(pdf(B+'b20/quotation/customer-pdf.mjs'),True).w(b+'customer-pdf.mjs');carry(B+'b20/quotation/carry-buttons.mjs').w(b+'carry-buttons.mjs');html(B+'b20/quotation/workbench.html').w(b+'workbench.html');shell(B+'prod/tool-workshop.mjs').w(B+'out/beta/tool-workshop.mjs')
    css=open(B+'b20/quotation/price.css').read()+'\n.record-money-bar{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;margin:0 0 14px}.record-money-bar[hidden]{display:none!important}.record-money-bar button{min-height:44px;padding:8px 16px;border:1px solid #f6ce89;border-radius:10px;background:#f6ce8922;color:inherit;font:600 15px/1.3 inherit;font-size:15px}.record-money-bar small{font-size:13px;line-height:1.5;opacity:.85}.record-money{list-style:none;margin:10px 0;padding:0;border-top:1px solid #ffffff2e}.record-money li{display:grid;grid-template-columns:1fr auto;gap:2px 12px;padding:8px 0;border-bottom:1px solid #ffffff2e;font-size:14px;line-height:1.5}.record-money span{grid-column:1/-1;opacity:.88}@media print{.record-money,.record-money-bar{display:none!important}}.price-all{list-style:none;margin:14px 0;padding:0;border-top:1px solid #ffffff2e}.price-all li{display:grid;grid-template-columns:1fr auto;gap:2px 12px;padding:10px 0;border-bottom:1px solid #ffffff2e;font-size:15px;line-height:1.45}.price-all strong{grid-column:1/-1;color:#ffdc90}\n';open(b+'price.css','w').write(css)
    c=F(B+'b20/quotation/company-proposal-2027.mjs');print('proposal device uses',c.t.count('result.device'));c.r("const a=plans.find(x=>x.index===star)||plans[0];if(!a)throw Error('No calculated quotation is selected');","const a=plans.find(x=>x.index===star)||plans[0];if(!a)throw Error('No calculated quotation is selected');if(a.plan.device)result={...result,device:a.plan.device};",esc=False);c.w(b+'company-proposal-2027.mjs')
    open(b+'price-ui.mjs','w').write(open(B+'new/price-ui.mjs').read());open(b+'quote-tools.mjs','w').write(open(B+'new/quote-tools.mjs').read());open(b+'quote-scene.mjs','w').write(open(B+'new/quote-scene.mjs').read());[open(b+n,'w').write(open(B+'new/'+n).read()) for n in('prices.mjs','prices.css','sales-guide.mjs','sales-guide.css')];open(b+'bm.mjs','w').write(open(B+'rel/bm/bm.mjs').read());ui(b);print('built')
    # instalment page: two cards, and the RHB / BSN rates of the company's December table (Beta defaults only)
    i=B+'out/beta/instalment/';os.makedirs(i,exist_ok=True)
    f=F(B+'src/instalment/app.js');f.r("{name:'RHB Bank',rates:{6:3.6,12:4.8,24:7}}","{name:'RHB Bank',rates:{6:3,12:4,24:7}}");f.r("{name:'BSN',rates:{6:3.6,12:4.8,24:7}}","{name:'BSN',rates:{6:3,12:4,24:7}}");f.w(i+'app.js')
    f=F(B+'src/instalment/index.html');f.r('<link rel="stylesheet" href="bank-compare.css?v=1.0.8">','<link rel="stylesheet" href="bank-compare.css?v=1.0.8"><script type="module" src="split-pay.mjs?v=1"></script><link rel="stylesheet" href="split-pay.css?v=1">');f.w(i+'index.html')
    for n in('split-pay.mjs','split-pay.css'):shutil_copy(B+'new/'+n,i+n)
    f=F(B+'src/carry.mjs');f.r("if(tool==='credit')hints.push(","""if(tool==='roi'&&d.roi<d.price)hints.push(say('已先扣 SuRIA 回扣 '+rm(d.price-d.roi)+'，跟报价的回本年数一样。','After the SuRIA rebate of '+rm(d.price-d.roi)+', same as the quotation.','Selepas rebat SuRIA '+rm(d.price-d.roi)+', sama seperti sebut harga.'));
  if(tool==='credit')hints.push(""",esc=False);f.r("add('amount',plain(d.price-deposit(d.price)));return","add('amount',plain(d.price-deposit(d.price)));add('split-price',plain(d.price));return",esc=False);f.r("credit:{amount:'30,000'}","credit:{amount:'30,000','split-price':'30,000'}",esc=False);f.r("const LABELS={","const LABELS={'split-price':()=>say('系统价钱（两张卡）','System price (two cards)','Harga sistem (dua kad)'),",esc=False);f.w(B+'out/beta/carry.mjs')
