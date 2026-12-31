// The company's customer proposal, in a two-page and a five-page version, built around the sun in the company logo.
// It is deliberately different from the maintainer's own Quillar proposal; keep the two apart.
// Every number is read from the finished calculation; nothing is calculated again here except simple totals.
// Who may see this edition on the live site: approved sales names from the centre's own name review.
// The name comes from the signed-in Google account and is confirmed by the server, never typed here.

import {monthly,panelCount,extraNote,noText,backNote, panelOf, forPanel } from './price-ui.mjs?v=262';
import {renderNew,companyName,words249} from './company-new.mjs?v=10';
const ALLOWED = ['QW'], OPEN = location.hostname.startsWith('workshop-beta.');
const allowed = () => { if (OPEN) return true; try { if (typeof parent.spowerOwner === 'boolean') return parent.spowerOwner; return ALLOWED.includes(String(parent.spowerApprovedName || '').normalize('NFKC').toUpperCase().replace(/[.\s]/gu, '')); } catch { return false; } };
const app = document.getElementById('quote-app'), KEY = 'spower.quote.adviser';
const lang = () => { const l = document.documentElement.lang; return l === 'ms' ? 'ms' : l.startsWith('en') ? 'en' : 'zh'; };
// The document speaks the language chosen for the customer in the quotation form; the buttons around it keep the site's.
const forCustomer = () => { const l = app.querySelector('[data-language].selected')?.dataset.language; return TEXT[l] ? l : lang(); };
const BASE = new URL('./customer/', import.meta.url).href;
const W = 1240, H = 1754, M = 90, IW = W - 2 * M;
const C = { ink: '#1f1512', soft: '#75655c', line: '#eadccb', red: '#b8292b', gold: '#f3b233', deep: '#e8871e', cream: '#fff6e3', night: '#1a100d', wine: '#4a1a14', green: '#1f9d55' };
const rm = v => 'RM' + Math.round(v).toLocaleString('en-MY');
const TEXT = {
 zh: { ui: ['QUI 专属', '主推哪一套', 'QUI 专属 · 预览', '下载 PDF', '分享 PDF', '正在准备预览…', '正在制作 PDF…', '做好了。', '制作失败，请再试一次。'],
  file: '太阳能方案', long: '详细', hello: n => n ? `${n}，您好` : '您的太阳能方案', save: '每月省', bill: (a, b) => `电费 ${a} → ${b}`, price: '系统价格', net: '扣 SuRIA 回扣后', deal: '优惠后价格', back: '回本', years: v => `${v} 年`, sys: '系统大小', pcs: n => `${n} 片`, promo: (p, f) => `Promo ${p} + ${f}`, estimate: '价格以上门勘察后的正式报价为准。',
  t2: '让太阳帮您付电费', less: '电费少了', now: '现在每月', after: '装了以后', year: '一年省下', backIn: v => `约 ${v} 年回本`, twenty: '20 年一共省', yr: n => n ? `${n} 年` : '安装', cum: '按现在的电价和用电量估算，没有计入电价变动、设备老化和更换。',
  t3: '装在您家的设备', make: k => `每月大约发 ${k} 度电`, dev: ['太阳板', '逆变器', '电池'], fact: ['少怕遮挡，30 年后还有约 88.85% 功率', '手机 App 看得到每天发多少电', '白天存起来，晚上拿来用'], war: '保固', wPv: '产品 15 年 · 发电 30 年', w: n => `${n} 年`, more: ['支架', '安装工程', '屋顶防漏'], real: '公司安装现场', warN: '电池保固 10 年，或 70% SOH / 8,000 次循环，以先到者为准。保固条款以原厂和合约为准。', warS: '保固条款以原厂和合约为准。',
  t4: '选适合您的一套', plan: n => n ? `${n} 粒电池` : '不装电池', best: '推荐', same: '每套的太阳板数量一样，差别在电池。电池越多，晚上越少用 TNB。',
  t5: '我们装过的屋顶', next: '接下来四步', step: ['确认方案', '上门勘察', '申请安装', '开始发电'], ask: '想了解更多，找我就可以', wa: 'WhatsApp 联系', t6: '您的方案', basis: (b, s, d) => `估算根据：每月电费 ${b}，日照 ${s} 小时，白天用电 ${d}%。实际结果会因天气、屋顶和用电习惯而不同。` },
 en: { ui: ['QUI Exclusive', 'Plan to feature', 'QUI Exclusive · Preview', 'Download PDF', 'Share PDF', 'Preparing preview…', 'Creating PDF…', 'Ready.', 'Could not create the PDF. Please try again.'],
  file: 'Solar proposal', long: 'detailed', hello: n => n ? `Prepared for ${n}` : 'Your solar plan', save: 'Save every month', bill: (a, b) => `Bill ${a} → ${b}`, price: 'System price', net: 'After SuRIA rebate', deal: 'Price after offer', back: 'Payback', years: v => `${v} years`, sys: 'System size', pcs: n => `${n} panels`, promo: (p, f) => `Promo ${p} + ${f}`, estimate: 'Final price follows the site survey and formal quotation.',
  t2: 'Let the sun pay your bill', less: 'lower bill', now: 'Bill now', after: 'With solar', year: 'Saved in a year', backIn: v => `Paid back in about ${v} years`, twenty: 'Saved over 20 years', yr: n => n ? `Year ${n}` : 'Install', cum: 'Estimated from today’s tariff and usage. Tariff changes, equipment ageing and replacement are not included.',
  t3: 'What goes into your home', make: k => `About ${k} kWh generated each month`, dev: ['Solar panels', 'Inverter', 'Battery'], fact: ['Less affected by shade, about 88.85% power left after 30 years', 'See daily output in the phone app', 'Stores daytime power for the night'], war: 'Warranty', wPv: 'Product 15 · Output 30 years', w: n => `${n} year${n > 1 ? 's' : ''}`, more: ['Mounting', 'Workmanship', 'Roof leaks'], real: 'Installed by our team', warN: 'Battery warranty: 10 years, or 70% SOH / 8,000 cycles, whichever comes first. Manufacturer and contract terms apply.', warS: 'Manufacturer and contract warranty terms apply.',
  t4: 'Choose the plan that suits you', plan: n => n ? `${n} ${n > 1 ? 'batteries' : 'battery'}` : 'No battery', best: 'Recommended', same: 'Every plan has the same panels. More batteries mean less TNB power at night.',
  t5: 'Roofs we have installed', next: 'Four steps from here', step: ['Confirm plan', 'Site survey', 'Installation', 'Switch on'], ask: 'Questions? Just ask me', wa: 'Chat on WhatsApp', t6: 'Your plan', basis: (b, s, d) => `Based on a ${b} monthly bill, ${s} sun hours and ${d}% daytime use. Actual results vary with weather, roof and usage.` },
 ms: { ui: ['QUI Eksklusif', 'Pelan utama', 'QUI Eksklusif · Pratonton', 'Muat turun PDF', 'Kongsi PDF', 'Menyediakan pratonton…', 'Menjana PDF…', 'Siap.', 'PDF gagal dijana. Sila cuba lagi.'],
  file: 'Cadangan solar', long: 'terperinci', hello: n => n ? `Untuk ${n}` : 'Pelan solar anda', save: 'Jimat setiap bulan', bill: (a, b) => `Bil ${a} → ${b}`, price: 'Harga sistem', net: 'Selepas rebat SuRIA', deal: 'Harga selepas tawaran', back: 'Balik modal', years: v => `${v} tahun`, sys: 'Saiz sistem', pcs: n => `${n} panel`, promo: (p, f) => `Promo ${p} + ${f}`, estimate: 'Harga akhir tertakluk pada tinjauan tapak dan sebut harga rasmi.',
  t2: 'Biar matahari bayar bil anda', less: 'bil berkurang', now: 'Bil sekarang', after: 'Dengan solar', year: 'Jimat setahun', backIn: v => `Balik modal kira-kira ${v} tahun`, twenty: 'Jumlah jimat 20 tahun', yr: n => n ? `Tahun ${n}` : 'Pasang', cum: 'Anggaran berdasarkan tarif dan penggunaan semasa. Perubahan tarif, penuaan dan penggantian peralatan tidak dikira.',
  t3: 'Peralatan di rumah anda', make: k => `Menjana kira-kira ${k} kWh sebulan`, dev: ['Panel solar', 'Inverter', 'Bateri'], fact: ['Kurang terjejas oleh teduhan, kira-kira 88.85% kuasa selepas 30 tahun', 'Lihat penjanaan harian dalam aplikasi', 'Simpan tenaga siang untuk malam'], war: 'Waranti', wPv: 'Produk 15 · Kuasa 30 tahun', w: n => `${n} tahun`, more: ['Struktur', 'Pemasangan', 'Kebocoran'], real: 'Dipasang oleh pasukan kami', warN: 'Waranti bateri: 10 tahun, atau 70% SOH / 8,000 kitaran, mengikut mana yang dahulu. Tertakluk pada terma pengeluar dan kontrak.', warS: 'Waranti tertakluk pada terma pengeluar dan kontrak.',
  t4: 'Pilih pelan yang sesuai', plan: n => n ? `${n} bateri` : 'Tanpa bateri', best: 'Disyorkan', same: 'Bilangan panel sama bagi setiap pelan. Lebih banyak bateri, kurang guna TNB pada waktu malam.',
  t5: 'Bumbung yang telah kami pasang', next: 'Empat langkah seterusnya', step: ['Sahkan pelan', 'Tinjauan tapak', 'Pemasangan', 'Mula menjana'], ask: 'Ada soalan? Hubungi saya', wa: 'WhatsApp', t6: 'Pelan anda', basis: (b, s, d) => `Berdasarkan bil ${b} sebulan, ${s} jam cahaya matahari dan ${d}% guna siang. Hasil sebenar bergantung pada cuaca, bumbung dan penggunaan.` }
};
// Real company installations; sizes come from the install records.
const ROOFS = [['r183', 15.72, 24], ['r93', 10.48, 16], ['r137', 11.14, 17], ['r189', 17.69, 27], ['r176', 83.07], ['r185', 72]];
const load = name => new Promise(done => { const i = new Image(); i.onload = () => done(i); i.onerror = () => done(null); i.src = BASE + name; });
const device = d => /mg\d+tl/i.test(d.key) ? 'p-mgtl' : /mg5/i.test(d.key) ? 'p-mg5' : /mg/i.test(d.key) ? 'p-mg8' : /deye(15|20)/i.test(d.key) ? 'p-deye20' : /deye/i.test(d.key) ? 'p-deye12' : '';
const cell = b => /dyness/i.test(b?.brand) ? 'p-dyness' : /eve/i.test(b?.brand) ? 'p-eve' : /spower/i.test(b?.brand) ? 'p-spower16' : '';

function pen(g) {
  const font = (s, w) => { g.font = `${w} ${s}px Inter,"SF Pro Display","Segoe UI",system-ui,"PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif`; };
  const wide = (t, s, w = 400) => { font(s, w); return g.measureText(t).width; };
  const text = (t, x, y, s = 24, w = 400, c = C.ink, a = 'left', max = 0) => { t = String(t ?? ''); if (max) while (wide(t, s, w) > max && s > 14) s--; font(s, w); g.fillStyle = c; g.textAlign = a; g.fillText(t, x, y); return g.measureText(t).width; };
  // Chinese may break anywhere except before punctuation; other languages break at spaces.
  const wrap = (t, x, y, max, s, c = C.soft, w = 400, lead = 1.5) => { font(s, w); g.fillStyle = c; g.textAlign = 'left'; let line = ''; for (const p of String(t).match(/[\u3000-\u9fff\uff00-\uffef]|[^\s\u3000-\u9fff\uff00-\uffef]+\s*|\s+/g) || []) { if (line && g.measureText(line + p.trimEnd()).width > max && !/^[，。、；：！？）]/.test(p)) { g.fillText(line.trimEnd(), x, y); y += s * lead; line = ''; } line += p; } g.fillText(line.trimEnd(), x, y); return y + s * lead; };
  const box = (x, y, w, h, c, r = 0) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
  const whole = (i, x, y, w, h) => { if (!i) return; const k = Math.min(w / i.width, h / i.height); g.drawImage(i, x + (w - i.width * k) / 2, y + (h - i.height * k) / 2, i.width * k, i.height * k); };
  const line = (x, y, x2, y2, c = C.line, w = 2) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke(); };
  const cover = (i, x, y, w, h, fy) => { if (!i) return; const k = Math.max(w / i.width, h / i.height), a = w / k, b = h / k; g.drawImage(i, (i.width - a) / 2, (i.height - b) * fy, a, b, x, y, w, h); };
  const photo = (i, x, y, w, h, r = 24, fy = .5) => { g.save(); g.beginPath(); g.roundRect(x, y, w, h, r); g.clip(); g.fillStyle = C.cream; g.fillRect(x, y, w, h); cover(i, x, y, w, h, fy); g.restore(); };
  const disc = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  const round = (i, x, y, r, ring = 0, c = '#fff', fy = .5) => { if (ring) disc(x, y, r + ring, c); g.save(); g.beginPath(); g.arc(x, y, r, 0, 7); g.clip(); g.fillStyle = C.wine; g.fillRect(x - r, y - r, 2 * r, 2 * r); cover(i, x - r, y - r, 2 * r, 2 * r, fy); g.restore(); };
  // The rays of the company logo: short blocks that widen outwards, every second one longer.
  const rays = (x, y, r, len, n, c, alpha = 1) => { g.save(); g.translate(x, y); g.fillStyle = c; g.globalAlpha = alpha; for (let i = 0; i < n; i++) { const l = i % 2 ? len * .62 : len, a = Math.PI * r / n * .5, b = a * 1.5; g.beginPath(); g.moveTo(-a, -r); g.lineTo(a, -r); g.lineTo(b, -r - l); g.lineTo(-b, -r - l); g.fill(); g.rotate(2 * Math.PI / n); } g.restore(); };
  const pill = (t, x, y, s, bg, c, a = 'left', max = 500) => { while (wide(t, s, 700) > max - s * 1.4 && s > 14) s--; const w = wide(t, s, 700) + s * 1.4, h = s * 1.9; if (a === 'right') x -= w; if (a === 'center') x -= w / 2; box(x, y, w, h, bg, h / 2); text(t, x + w / 2, y + h / 2 + s * .36, s, 700, c, 'center'); return w; };
  return { g, text, wrap, wide, box, photo, whole, line, disc, round, rays, pill };
}

// Draws the pages; `k` is the sharpness: 1.5 for the PDF, less for the preview on screen.
// The other panels: product warranty 12 years, their own figure after 30 years, and no claim about shade.
const panelWords = (T, p) => p.years === 15 ? T : { ...T, wPv: T.wPv.replace('15', p.years), fact: [T.fact[0].replace(/^少怕遮挡，/, '').replace(/^Less affected by shade, a/, 'A').replace(/^Kurang terjejas oleh teduhan, k/, 'K').replace('88.85%', p.keep), ...T.fact.slice(1)] };
export async function render(result, { star, adviser = {}, name = '', detail = false, language, paymentFields = [] }, k = 1.5) {
  const PV = panelOf(result), T = panelWords(TEXT[language] || TEXT[forCustomer()], PV), use = result.input.plans.map(i => ({ ...result.plans[i], i })).filter(p => p.available && p.annual > 0), p = use.find(q => q.i === star) || use[0];
  if (!p) throw Error('empty');
  const lead = result.input.paybackNet === false ? p.original : result.table?.net ? p.original - (result.settings.rebateFull ?? result.settings.rebate) : p.final, bill = result.input.bill, kwp = +result.kwp.toFixed(2), promo = result.panelPromotion, cutOf = q => q.original - q.final > 1, netWord = result.input.rebateEnabled && result.settings.rebate > 0 ? T.net : T.deal;
  const store = Math.max(0, ...use.map(q => q.batteries)), dyness = /dyness/i.test(result.battery?.brand), dev = p.device || result.device, kinds = [...new Map(use.map(q => [q.device?.key, q])).values()].filter(q => q.device), split = kinds.length > 1, sungrow = /sungrow/i.test(dev.brand), less = Math.round((1 - p.after / bill) * 100), rec = result.input.recommendedPlan, isRec = q => rec !== null && rec !== '' && rec !== undefined && Number(rec) === q.i;
  const pics = {}, need = { logo: 'logo.png', home: 'home.webp', a: 'r183.webp', b: 'r93.webp', pv: PV.years === 15 ? 'p-longi.webp' : '..' + PV.image.slice(10), inv: dev.key === 'micro' ? '../catalog/products/ds3d-machine-v2.png' : device(dev) && device(dev) + '.webp', bat: /genixgreen/i.test(result.battery?.brand) ? '../catalog/products/genix-box.png' : cell(result.battery) && cell(result.battery) + '.webp' };
  if (detail) { need.how = '../company/how.webp'; need.c1 = 'r50.webp'; need.c2 = 'r59.webp'; need.wall = store && dyness ? (sungrow ? 'wall-a.webp' : 'wall-b.webp') : 'r39.webp'; for (const [n] of ROOFS) need[n] = n + '.webp'; }
  await Promise.all(Object.entries(need).filter(([, v]) => v).map(async ([k, v]) => { pics[k] = await load(v); })); await document.fonts?.ready;
  const phone = String(adviser.phone || '').replace(/\D/g, '').replace(/^0/, '60'), nice = '+' + phone.replace(/^(60)(\d{2})(\d{3,4})(\d{4})$/, '$1 $2-$3 $4'), today = new Date(Date.now() + 288e5).toISOString().slice(0, 10), out = [], total = detail ? 7 : 2, basis = T.basis(rm(bill), result.sun, Math.round(result.input.dayShare * 100)) + (extraNote(result, language || lang()) ? ' ' + extraNote(result, language || lang()) : '');
  const page = draw => { const c = document.createElement('canvas'), links = []; c.width = W * k; c.height = H * k; const g = c.getContext('2d'); g.scale(k, k); g.fillStyle = '#fffdf9'; g.fillRect(0, 0, W, H); draw(pen(g), links); out.push({ c, links }); };
  const mix = (g, x, y, x2, y2, ...stops) => { const q = g.createLinearGradient(x, y, x2, y2); stops.forEach((c, i) => q.addColorStop(i / (stops.length - 1), c)); return q; };
  // Page top: a dark curve with the logo, and the sun rising from its right end.
  const head = (P, t) => { const g = P.g; P.rays(W - 170, 158, 74, 34, 22, C.gold); P.disc(W - 170, 158, 62, C.gold); g.fillStyle = mix(g, 0, 0, W, 0, C.night, C.wine); g.beginPath(); g.moveTo(0, 0); g.lineTo(W, 0); g.lineTo(W, 132); g.quadraticCurveTo(W / 2, 200, 0, 158); g.fill(); P.whole(pics.logo, M - 6, 24, 220, 110); P.text([name || today, noText(result.input)].filter(Boolean).join(' · '), W - M, 86, 23, 500, '#ecd9c6', 'right', 620); P.text(t, M, 286, 58, 800, C.ink, 'left', IW - 175); return 330; };
  const foot = (P, n, note, light) => { if (note) P.wrap(note, M, H - 122, IW, 19, light || C.soft, 400, 1.35); P.text('SPOWER SOLAR', M, H - 44, 19, 700, light || C.soft); P.text(`${n} / ${total}`, W - M, H - 44, 19, 500, light || C.soft, 'right'); };
  const inSun = (P, pic, n, x, y, r) => { P.rays(x, y, r + 10, r * .2, 26, C.gold); P.disc(x, y, r, C.cream); const w = r * 1.25 / Math.max(1, n * .72), box = n > 1 ? r * 1.5 / n : w; for (let i = 0; i < n; i++) P.whole(pic, x - box * n / 2 + i * box, y - r * .66, box, r * 1.32); };
  const epp = result.table && monthly(1) !== null ? { zh: ' 分期每月（HLB 60 期）：', en: ' Instalment a month (HLB, 60 months): ', ms: ' Ansuran sebulan (HLB, 60 bulan): ' }[language || lang()] + use.map(q => `${T.plan(q.batteries)} ${cash(Math.round(monthly(q.original)))}`).join('　') : '';
  const units = Math.min(3, p.batteries || 1), gear = [[pics.pv, 1, T.dev[0], PV.years === 15 ? 'LONGi Hi-MO 9 · 655W' : PV.name + ' · ' + PV.w + 'W', `${panelCount(result, language || lang())}`, T.wPv, T.fact[0]], [pics.inv, 1, T.dev[1], `${split ? [...new Set(kinds.map(q => q.device.brand))].join(' / ') : dev.brand} ${split ? kinds.map(q => q.device.power).join(' / ') : dev.power}kW`, split ? kinds.map(q => `${q.device.model} · ${q.batteries ? T.dev[2] : T.plan(0)}`).join('　') : dev.model || '', T.w(10), T.fact[1]]];
  if (store) gear.push([pics.bat, units, T.dev[2], `${result.battery.brand} ${result.battery.model || ''}`.trim(), `${T.plan(p.batteries || 1)} · ${result.battery.batteryNominal} kWh`, T.w(10), T.fact[2]]);

  const cards = (P, y, room) => {
    const n = use.length, gap = n > 3 ? 14 : 20, slim = (room - gap * (n - 1)) / n < 118; if (slim) { room -= 34; y += 34; const any = use.some(cutOf); [[M + 430, any ? netWord : T.price], [M + 680, T.save], [M + 892, T.back]].forEach(([x, t]) => P.text(t, x, y - 14, 22, 500, C.soft, 'left', 200)); } const h = Math.min(236, (room - gap * (n - 1)) / n), big = Math.min(1, h / 190), g = P.g;
    use.forEach((q, i) => {
      const on = q === p, cy = y + i * (h + gap), mid = cy + h / 2, ink = on ? '#fff' : C.ink, faint = on ? '#e2c9b4' : C.soft, hot = on ? C.gold : C.red;
      if (on) { g.fillStyle = mix(g, M, 0, W - M, 0, C.night, C.wine); g.beginPath(); g.roundRect(M, cy, IW, h, 26); g.fill(); g.strokeStyle = C.gold; g.lineWidth = 4; g.stroke(); } else P.box(M, cy, IW, h, C.cream, 26);
      const px = M + 104, r = h * .4; P.disc(px, mid, r, on ? '#ffffff' : '#fff'); const k = Math.min(3, q.batteries), pic = k ? pics.bat : pics.pv, bw = k > 1 ? r * 1.45 / k : r * 1.2; for (let j = 0; j < Math.max(1, k); j++) P.whole(pic, px - bw * Math.max(1, k) / 2 + j * bw, mid - r * .7, bw, r * 1.4);
      const x = M + 208, lab = 21 + 2 * big, tag = isRec(q); P.text(T.plan(q.batteries), x, mid + (tag ? slim ? 0 : -4 : 12), 30 + 8 * big, 800, ink, 'left', tag && slim ? 130 : 206); if (tag) P.pill(T.best, x, mid + (slim ? 8 : 14), slim ? 15 : 18, C.gold, C.ink, 'left', 206);
      const cell2 = (cx, label, value, size, color, sub, w) => { if (slim) { P.text(value, cx, mid + 13, Math.min(size, 36), 800, color, 'left', w); return; } const s = sub ? -10 : 0; P.text(label, cx, mid - 24 * big - 4 + s, lab, 500, faint, 'left', w); P.text(value, cx, mid + 28 * big + 2 + s, size, 800, color, 'left', w); if (sub) { const sw = P.text(sub, cx, mid + 58 * big + 6 + s, 21, 500, faint); P.line(cx, mid + 51 * big + 6 + s, cx + sw, mid + 51 * big + 6 + s, faint, 2); } };
      cell2(M + 430, cutOf(q) ? netWord : T.price, (result.table ? cash(q.final) : rm(q.final)), 34 + 14 * big, ink, cutOf(q) ? (result.table ? cash(q.original) : rm(q.original)) : '', 226); cell2(M + 680, T.save, rm(q.saving), 34 + 14 * big, hot, '', 186); cell2(M + 892, T.back, q.payback ? T.years(q.payback.toFixed(1)) : '—', 28 + 8 * big, ink, '', 142);
    }); return y + n * h + (n - 1) * gap;
  };
  const contact = (P, links, y, h) => {
    const g = P.g; g.save(); g.beginPath(); g.roundRect(M, y, IW, h, 32); g.clip(); g.fillStyle = mix(g, M, y, W - M, y + h, C.night, C.wine, '#a8481c'); g.fillRect(M, y, IW, h); const q = Math.min(h, 350), cx = W - M - q * .56, cy = y + h / 2 + q * .06, r = q * .5; P.rays(cx, cy, r + 16, 46, 30, C.gold); P.round(pics.home, cx, cy, r, 6, C.gold); g.restore();
    const x = M + 48; if (adviser.name || phone) { const s = y + h / 2 - (phone ? 74 : 20); P.text(T.ask, x, s, 27, 500, '#f0dcc8', 'left', 580); P.text(adviser.name || nice, x, s + 62, 52, 800, '#fff', 'left', 580); if (phone) { const w = P.pill(T.wa + (adviser.name ? '  ' + nice.replace('+60 ', '0') : ''), x, s + 92, 29, C.green, '#fff', 'left', 600); links.push([x, s + 92, w, 56, 'https://wa.me/' + phone]); } }
    else P.whole(pics.logo, x, y + h / 2 - 90, 360, 180);
  };

  /* 1. Cover: the company sun with a real roof inside it. */
  page(P => {
    const g = P.g; g.fillStyle = mix(g, 0, 0, W, H, C.night, '#2a130e', C.wine, '#8f3a18'); g.fillRect(0, 0, W, H); const glow = g.createRadialGradient(820, 560, 200, 820, 560, 900); glow.addColorStop(0, '#f3b23366'); glow.addColorStop(1, '#f3b23300'); g.fillStyle = glow; g.fillRect(0, 0, W, H);
    P.rays(846, 540, 440, 88, 40, C.gold); P.round(pics.home, 846, 540, 414, 10, C.gold); P.round(pics.b, 236, 496, 132, 9, '#fff6e3'); P.round(pics.a, 326, 812, 172, 9, '#fff6e3');
    P.whole(pics.logo, M - 14, 56, 330, 166); P.text(T.hello(name), M, 1134, 36, 600, '#f3dcc4', 'left', IW); P.text(T.save, M, 1204, 38, 700, '#fff'); const v = P.text(rm(p.saving), M - 6, 1356, 176, 800, C.gold); const bw = P.wide(T.bill(rm(bill), rm(p.after)), 31, 700); if (v + bw + 100 < IW) P.pill(T.bill(rm(bill), rm(p.after)), W - M, 1290, 31, '#ffffff24', '#fff', 'right'); else P.pill(T.bill(rm(bill), rm(p.after)), W - M, 1160, 29, '#ffffff24', '#fff', 'right');
    const cw = (IW - 40) / 3, y = 1412, h = 190; [[cutOf(p) ? netWord : T.price, (result.table ? cash(p.final) : rm(p.final)), cutOf(p) ? (result.table ? cash(p.original) : rm(p.original)) : '', 1], [T.back, p.payback ? T.years(p.payback.toFixed(1)) : '—', ''], [T.sys, `${kwp} kWp`, [panelCount(result, language || lang()), promo?.free ? '' : T.plan(p.batteries)].join(' · ')]].forEach(([a, b, c, old], i) => { const x = M + i * (cw + 20); P.box(x, y, cw, h, C.cream, 26); P.text(a, x + 28, y + 52, 25, 600, C.soft, 'left', cw - 50); P.text(b, x + 28, y + 114, 56, 800, C.ink, 'left', cw - 50); if (c) { const w = P.text(c, x + 28, y + 156, 24, 500, C.soft, 'left', cw - 50); if (old) P.line(x + 28, y + 148, x + 28 + w, y + 148, C.soft, 2); } });
    P.text(T.estimate, M, 1654, 21, 400, '#e6c9b2', 'left', IW); foot(P, 1, '', '#e6c9b2'); P.text(today, W / 2, H - 44, 19, 500, '#e6c9b2', 'center');
  });

  if (detail) {
    /* 2. Savings: the bill as a sun, then twenty years as one sunrise. */
    page(P => {
      head(P, T.t2); const g = P.g, cx = 330, cy = 590, r = 168; P.rays(cx, cy, r + 48, 36, 36, C.gold); g.lineWidth = 56; g.strokeStyle = '#f1e3cd'; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke(); g.strokeStyle = mix(g, cx - r, cy - r, cx + r, cy + r, C.gold, C.deep, C.red); g.beginPath(); g.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(.999, less / 100)); g.stroke(); P.text(less + '%', cx, cy + 20, 92, 800, C.red, 'center'); P.text(T.less, cx, cy + 62, 26, 600, C.soft, 'center', 220);
      const x = 670, w = W - M - x; P.text(T.now, x, 420, 27, 600, C.soft); P.text(rm(bill), x, 480, 56, 700, '#a3948a'); P.text(T.after, x, 550, 27, 600, C.soft); P.text(rm(p.after), x, 656, 112, 800, C.ink, 'left', w); P.box(x, 700, w, 112, C.cream, 24); P.text(T.year, x + 28, 767, 27, 600, C.soft, 'left', 190); P.text(rm(p.annual), W - M - 28, 773, 50, 800, C.red, 'right', w - 250);
      const y = 890, h = 706, ox = W / 2, oy = y + h - 134, R = 404, b = lead / p.annual, A = v => Math.PI * (1 + Math.min(20, v) / 20); g.save(); g.beginPath(); g.roundRect(M, y, IW, h, 36); g.clip(); g.fillStyle = mix(g, 0, y, 0, oy, C.night, C.wine, '#8f3a18', '#d4711f'); g.fillRect(M, y, IW, h); const s = g.createRadialGradient(ox, oy, 40, ox, oy + 40, 430); s.addColorStop(0, '#f3b23366'); s.addColorStop(1, '#f3b23300'); g.fillStyle = s; g.fillRect(M, y, IW, h);
      // Rooftops along the horizon.
      g.fillStyle = '#1a100d'; g.fillRect(M, oy + 24, IW, h); for (let i = 0; i < 8; i++) { const hx = M + 14 + i * 132, hh = 28 + i * 37 % 18, w = 118, base = oy + 44; g.fillStyle = '#1a100d'; g.beginPath(); g.moveTo(hx - 8, base - hh * .45); g.lineTo(hx + w / 2, base - hh * 1.25); g.lineTo(hx + w + 8, base - hh * .45); g.fill(); g.fillRect(hx + 4, base - hh * .5, w - 8, hh); if (i % 2 === 0) { g.fillStyle = C.gold; const at = t => [hx + w / 2 + (w / 2 + 8) * t, base - hh * 1.25 + hh * .8 * t]; const [ax, ay] = at(.2), [bx, by] = at(.8); g.beginPath(); g.moveTo(ax, ay - 7); g.lineTo(bx, by - 7); g.lineTo(bx, by - 1); g.lineTo(ax, ay - 1); g.fill(); } } g.restore();
      g.lineCap = 'round'; g.lineWidth = 22; g.strokeStyle = '#ffffff55'; g.beginPath(); g.arc(ox, oy, R, Math.PI, 2 * Math.PI); g.stroke(); if (b < 20) { g.strokeStyle = C.gold; g.beginPath(); g.arc(ox, oy, R, A(b), 2 * Math.PI); g.stroke(); } g.lineCap = 'butt';
      for (const v of [0, 5, 10, 15, 20]) { const a = A(v), c = Math.cos(a), d = Math.sin(a); P.disc(ox + c * R, oy + d * R, 8, '#fff'); if (v % 20 && Math.abs(b - v) < 1.2) continue; if (v % 20) P.text(T.yr(v), ox + c * (R + 50), oy + d * (R + 50) + (v === 10 ? 8 : 4), 23, 600, '#ffe9c9', 'center'); else P.text(T.yr(v), ox + c * R, oy + 92, 23, 600, '#ffe9c9', 'center'); }
      if (b < 20) { const a = A(b), sx = ox + Math.cos(a) * R, sy = oy + Math.sin(a) * R; P.rays(sx, sy, 36, 16, 14, C.gold); P.disc(sx, sy, 32, C.gold); P.disc(sx, sy, 22, '#fff2c8'); }
      P.text(p.payback ? T.backIn(p.payback.toFixed(1)) : T.back + ' —', ox, oy - 196, 46, 800, '#fff', 'center', 520); P.text(T.twenty, ox, oy - 126, 28, 600, '#ffe9c9', 'center'); P.text(rm(p.annual * 20), ox, oy - 36, 96, 800, '#fff', 'center', 640); foot(P, 2, T.cum + (backNote(result, language || lang()) ? ' ' + backNote(result, language || lang()) : ''));
    });
    /* 3. Equipment */
    page(P => {
      let y = head(P, T.t3); P.text(T.make(Math.round(result.monthlyGeneration).toLocaleString('en-MY')), M, y + 10, 28, 500, C.soft); y += 62; const rh = gear.length > 2 ? 318 : 440, r = 112, end = y + rh * gear.length;
      gear.forEach(([pic, n, kind, title, size, war, fact], i) => { const cy = y + i * rh + rh / 2 - 14, x = M + 296, w = 430; inSun(P, pic, n, M + 136, cy, r); P.text(kind, x, cy - 84, 25, 700, C.red); P.text(title, x, cy - 38, 38, 800, C.ink, 'left', w); P.text(size, x, cy, 25, 600, C.soft, 'left', w); const fy = P.wrap(fact, x, cy + 38, w, 24, C.soft, 400, 1.35); P.pill(`${T.war} ${war}`, x, fy - 14, 23, C.gold, C.ink, 'left', w); });
      const px = M + 770, pw = W - M - px; P.photo(pics.wall, px, y, pw, 560, 28); P.photo(pics.r189, px, y + 580, pw, end - y - 640, 28); P.text(T.real, px + pw / 2, end - 20, 21, 500, C.soft, 'center', pw);
      const by = 1400, cw = (IW - 40) / 3; T.more.forEach((t, i) => { const x = M + i * (cw + 20), g = P.g; g.fillStyle = mix(g, x, 0, x + cw, 0, C.night, C.wine); g.beginPath(); g.roundRect(x, by, cw, 150, 26); g.fill(); P.text([10, 3, 1][i], x + 34, by + 100, 76, 800, C.gold); const nw = P.wide(String([10, 3, 1][i]), 76, 800); P.text(T.w([10, 3, 1][i]).replace(/^\d+\s*/, ''), x + 46 + nw, by + 66, 23, 600, '#f0dcc8'); P.text(t, x + 46 + nw, by + 100, 28, 700, '#fff', 'left', cw - nw - 66); }); foot(P, 3, store ? T.warN : T.warS);
    });
    /* 4. How it works */
    page(P => { const N = forPanel(words249(language), PV), y = head(P, N.t[1]), g = P.g, ih = IW * .71; P.photo(pics.how, M, y, IW, ih, 32); if (language !== 'en') [[.291, .083, .186], [.45, .508, .197], [.214, .648, .12], [.669, .742, .128], [.815, .182, .176], [.816, .881, .176]].forEach(([a, b, c], i) => { const x = M + a * IW, t = y + b * ih, h = .074 * ih, w = c * IW; P.box(x, t, w, h, '#fff', h / 2); P.disc(x + h / 2, t + h / 2, h / 2, C.night); P.text(i + 1, x + h / 2, t + h / 2 + 10, 28, 800, C.gold, 'center'); P.text(N.lab[i], x + h + 8, t + h / 2 + 9, 25, 700, C.ink, 'left', w - h - 18); });
      const top = y + ih + 50, cw = (IW - 40) / 2; N.how.forEach(([a, b], i) => { const x = M + i % 2 * (cw + 40), t = top + Math.floor(i / 2) * 156; P.disc(x + 30, t + 26, 30, C.gold); P.text(i + 1, x + 30, t + 38, 32, 800, C.ink, 'center'); P.text(a, x + 80, t + 24, 29, 800, C.ink, 'left', cw - 84); P.wrap(b, x + 80, t + 58, cw - 84, 21, C.soft, 400, 1.35); }); foot(P, 4); });
    /* 5. Plans */
    page(P => { const y = head(P, T.t4) + 20, end = cards(P, y, 1130), room = 1560 - end; const ny = use.length > 1 ? P.wrap(T.same + epp + (backNote(result, language || lang()) ? ' ' + backNote(result, language || lang()) : ''), M, end + 50, IW, 25) : end + 40; if (room > 260) { const w = (IW - 20) / 2, h = 1590 - ny; P.photo(pics.c1, M, ny, w, h, 28); P.photo(pics.c2, M + w + 20, ny, w, h, 28); } foot(P, 5, T.estimate); });
    /* 6. Payment and project steps */
    page(P => { const N = forPanel(words249(language), PV), y = head(P, N.t[4]) + 10, money = [0, 1, 2].map(i => String(paymentFields[i] || '').trim() || ['5%', '45%', '50%'][i]), at = { 0: 0, 2: 1, 3: 2 }, x = M + 72, hs = [190, 262, 190, 230, 200]; let t = y; P.line(M + 26, y + 26, M + 26, y + 872 + 26, C.gold, 6);
      N.ms.forEach(([a, b, c], i) => { const w = i in at ? 640 : IW - 90; P.disc(M + 26, t + 26, 28, C.night); P.text(i + 1, M + 26, t + 38, 30, 800, C.gold, 'center'); P.text(a, x, t + 38, 34, 800, C.ink, 'left', w); let e = P.wrap(b, x, t + 78, w, 23, C.soft, 400, 1.4); if (c) P.wrap(c, x, e + 4, w, 22, C.red, 700, 1.3); if (i in at) { const [p, q] = N.pays[at[i]], bx = W - M - 330; P.box(bx, t - 8, 330, 164, C.cream, 24); P.text(money[at[i]], bx + 26, t + 58, 58, 800, C.red, 'left', 280); P.text(p, bx + 26, t + 94, 25, 700, C.ink, 'left', 280); P.wrap(q, bx + 26, t + 122, 284, 18, C.soft, 400, 1.25); } t += hs[i]; });
      P.box(M, 1470, IW, 116, C.cream, 24); P.wrap(N.note, M + 28, 1508, IW - 56, 20, C.soft, 400, 1.4); foot(P, 6); });
    /* 7. Company roofs, steps, contact */
    page((P, links) => {
      const y = head(P, T.t5), cw = (IW - 40) / 3, ch = 226; ROOFS.forEach(([n, k, c], i) => { const x = M + i % 3 * (cw + 20), py = y + Math.floor(i / 3) * (ch + 74); P.photo(pics[n], x, py, cw, ch, 24); const w = P.text(`${k} kWp`, x + 4, py + ch + 38, 27, 800); if (c) P.text(T.pcs(c), x + w + 18, py + ch + 38, 23, 500, C.soft); });
      const sy = y + 2 * (ch + 74) + 62; P.text(T.next, M, sy, 40, 800); const ly = sy + 96, sw = IW / 4; P.line(M + sw / 2, ly, W - M - sw / 2, ly, C.gold, 6); T.step.forEach((t, i) => { const x = M + sw * (i + .5); if (i === 3) { P.rays(x, ly, 46, 18, 18, C.gold); } P.disc(x, ly, 40, i === 3 ? C.gold : C.night); P.text(i + 1, x, ly + 13, 36, 800, i === 3 ? C.ink : C.gold, 'center'); P.text(t, x, ly + 98, 28, 700, C.ink, 'center', sw - 20); });
      contact(P, links, ly + 150, 1602 - ly - 150); foot(P, 7, basis);
    });
  } else page((P, links) => {
    const y = head(P, T.t6), n = gear.length, cw = IW / n; gear.forEach(([pic, k, kind, title, size, war], i) => { const x = M + cw * (i + .5); inSun(P, pic, k, x, y + 146, 112); P.text(title, x, y + 334, 29, 800, C.ink, 'center', cw - 24); P.text(size, x, y + 370, 23, 500, C.soft, 'center', cw - 24); P.pill(`${T.war} ${war}`, x, y + 390, 21, C.gold, C.ink, 'center', cw - 16); });
    const end = cards(P, y + 476, 510), cy = Math.max(end + 34, 1130); contact(P, links, cy, 1604 - cy); foot(P, 2, `${basis} ${T.warS}`);
  });
  return out;
}
export async function make(result, options) {
  if(/^new/.test(options.edition))return new File([await bind(await renderNew(result,{...options,short:options.edition==='new5',same:options.edition==='newco'},1.5))],[(options.name||'').replace(/[\\/:*?"<>|]/g,' ').trim(),companyName(options.edition==='newco'?'en':options.language,options.edition==='new5')].filter(Boolean).join(' ')+'.pdf',{type:'application/pdf'});
  const T = TEXT[options.language] || TEXT[forCustomer()], out = await render(result, options);
  return new File([await bind(out)], [(options.name || '').replace(/[\\/:*?"<>|]/g, ' ').trim(), T.file, options.edition==='company2027'?'Company 13p':options.detail ? T.long : ''].filter(Boolean).join(' ') + '.pdf', { type: 'application/pdf' });
}

// Each page is one picture inside a small hand-written PDF, so all three languages look the same everywhere.
export async function bind(pages) {
  const enc = new TextEncoder(), parts = [], at = []; let size = 0; const put = v => { const b = typeof v === 'string' ? enc.encode(v) : v; parts.push(b); size += b.length; }, open = n => { at[n] = size; put(`${n} 0 obj\n`); };
  put('%PDF-1.5\n%\u00e2\u00e3\n'); const k = 595.28 / W, h = 841.89; let n = 3; const kids = [];
  for (const { c, links } of pages) {
    const jpg = new Uint8Array(await (await new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(Error('image')), 'image/jpeg', .88))).arrayBuffer()), image = n++, body = n++, page = n++, notes = links.map(() => n++); kids.push(page + ' 0 R');
    open(image); put(`<</Type/XObject/Subtype/Image/Width ${c.width}/Height ${c.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${jpg.length}>>stream\n`); put(jpg); put('\nendstream endobj\n'); c.width = c.height = 0;
    const s = `q 595.28 0 0 ${h} 0 0 cm /I Do Q`; open(body); put(`<</Length ${s.length}>>stream\n${s}\nendstream endobj\n`);
    open(page); put(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 595.28 ${h}]/Resources<</XObject<</I ${image} 0 R>>>>/Contents ${body} 0 R/Annots[${notes.map(i => i + ' 0 R').join(' ')}]>> endobj\n`);
    links.forEach(([x, y, w, t, u], i) => { open(notes[i]); put(`<</Type/Annot/Subtype/Link/Border[0 0 0]/Rect[${[x * k, h - (y + t) * h / H, (x + w) * k, h - y * h / H].map(v => v.toFixed(1)).join(' ')}]/A<</S/URI/URI(${u})>>>> endobj\n`); });
  }
  open(1); put('<</Type/Catalog/Pages 2 0 R>> endobj\n'); open(2); put(`<</Type/Pages/Count ${pages.length}/Kids[${kids.join(' ')}]>> endobj\n`);
  const x = size; put(`xref\n0 ${n}\n0000000000 65535 f \n` + Array.from({ length: n - 1 }, (_, i) => String(at[i + 1]).padStart(10, '0') + ' 00000 n \n').join('') + `trailer <</Size ${n}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);
  return new Blob(parts, { type: 'application/pdf' });
}

/* ---------- One more edition in the full proposal editor, with live preview ---------- */
// The editor in app.js stays as it is. It keeps believing the edition is "personal"; this file swaps the
// pages it draws for ours while our edition is chosen, and takes over the download button.
const style = document.createElement('style');
style.textContent = `.sun-mode .proposal-fields>:not(h2,.sun-keep,#proposal-save,#proposal-export){display:none!important}.sun-mode .proposal-field-group.sun-keep>label:not(.sun-keep){display:none!important}.company2027-mode .company2027-hide{display:none!important}
.proposal-editor:not(.sun-mode) .sun-only,.proposal-editor:not(.co-mode) .co-only,.co-mode .co-hide{display:none!important}#proposal-pages .sun-sheet{padding:0;overflow:hidden;background:#fffdf9}#proposal-pages .sun-sheet img{display:block;width:794px;height:1122px;max-width:none}#proposal-pages .sun-wait{display:grid;place-items:center;color:#75655c;font-size:22px}`;
document.head.append(style);
const saved = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } }, store = v => { try { localStorage.setItem(KEY, JSON.stringify({ ...saved(), ...v })); } catch {} };
const live = () => [...app.querySelectorAll('#results-slot > *')].find(n => n.quoteResult)?.quoteResult;
const ready = r => r?.input?.plans ? r.input.plans.filter(i => r.plans[i]?.available && r.plans[i].annual > 0) : [];
const native = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value');
const mounted = new WeakMap();

function mount(editor) {
  const find = k => editor.querySelector(`[data-proposal="${k}"]`), edition = find('edition'), look = find('style'), length = find('qLength'), pages = editor.querySelector('#proposal-pages'), exportButton = editor.querySelector('#proposal-export'), state = editor.querySelector('#proposal-state'), result = structuredClone(live() || null), plans = ready(result);
  if (!edition || !look || !length || !pages || !exportButton || !plans.length) return null;
  const fields = editor.querySelector('.proposal-fields'), words = () => TEXT[lang()], option = new Option('', 'sun'), companyOption=new Option('', 'company2027'); const own=allowed(),newOption=new Option('', 'new'),new5Option=new Option('', 'new5');const newcoOption=new Option('', 'newco');edition.prepend(newOption,newcoOption,new5Option);const ciOption=new Option('','ci');new5Option.after(ciOption);if(own)edition.append(option); length.closest('label')?.classList.add('company2027-hide');
  let on = false, mode = '', open = false, star = null, turn = 0, timer = 0, busy = false, sheets = [], urls = [], signature = '';
  // Only the picker itself sees the real choice; the editor's own code reads "personal" and a style it can page through.
  Object.defineProperty(edition, 'value', { configurable: true, get() { const v = native.get.call(this); return ['sun','company2027','new','newco','new5'].includes(v) && !open ? 'personal' : v; }, set(v) { native.set.call(this, v); } });
  Object.defineProperty(look, 'value', { configurable: true, get() { const v = native.get.call(this); return on && !['flag', 'white'].includes(v) ? 'flag' : v; }, set(v) { native.set.call(this, v); } });
  editor.addEventListener('click', e => { if (e.target.closest?.('.own-select-trigger')) { open = true; setTimeout(() => { open = false; }, 0); } }, true);

  const label = document.createElement('label'), caption = document.createTextNode(''), pick = document.createElement('select'); label.className = 'sun-only sun-keep'; label.append(caption, pick); length.closest('label').after(label); pick.addEventListener('change', () => { star = Number(pick.value); draw(); });
  let tongue = ''; const tongueRow = document.createElement('label'), tongueName = document.createTextNode(''), tonguePick = document.createElement('select'); tongueRow.className = 'sun-only sun-keep co-hide'; for (const [v, t] of [['zh', '中文'], ['en', 'English'], ['ms', 'Bahasa Melayu']]) tonguePick.append(new Option(t, v)); tongueRow.append(tongueName, tonguePick); length.closest('label').after(tongueRow); tonguePick.addEventListener('change', () => { tongue = tonguePick.value; draw(); });
  const share = document.createElement('button'); share.type = 'button'; share.className = 'sun-only sun-keep'; share.hidden = !navigator.canShare?.({ files: [new File(['x'], 'x.pdf', { type: 'application/pdf' })] }); share.onclick = () => run(true); exportButton.after(share);
  for (const k of ['edition', 'qLength', 'salesName', 'salesPhone', 'customerName']) { const row = find(k)?.closest('label'); row?.classList.add('sun-keep'); row?.closest('.proposal-field-group')?.classList.add('sun-keep'); }
  const extra=[];for(const k of ['address','quoteDate','deposit','before','after']){const row=find(k)?.closest('label'),group=row?.closest('.proposal-field-group');for(const x of [row,group])if(x&&!extra.some(e=>e[0]===x))extra.push([x,x.classList.contains('sun-keep')])}
  let termsWere=null;
  // Kept with the customer they were typed for, so the next customer starts empty.
  const cover=(key,list)=>{const row=document.createElement('label'),field=document.createElement('input'),choices=document.createElement('datalist'),store=find(key),who=()=>find('customerName').value.trim();row.className='co-only sun-keep';choices.id='list-'+key;for(const v of list)choices.append(new Option(v));field.setAttribute('list',choices.id);field.maxLength=40;row.append(document.createTextNode(''),field,choices);try{const [n,v]=JSON.parse(store?.value||'[]');if(n===who())field.value=v||''}catch{}const keep=()=>{if(store)store.value=field.value?JSON.stringify([who(),field.value]):''};field.addEventListener('input',keep);find('customerName').addEventListener('input',keep,true);tongueRow.after(row);return row};
  const houseRow=cover('coBuilding',['Terrace','Semi-D','Bungalow']),roofRow=cover('coRoof',['Roof tiles','Metal deck','RC roof']);
  const favourite = () => { const rec = result.input.recommendedPlan; return plans.includes(star) ? star : rec !== null && rec !== '' && plans.includes(Number(rec)) ? Number(rec) : plans.includes(1) ? 1 : plans[0]; };
  const values = () => ({ edition:mode, language: tongue || forCustomer(), detail: length.value === 'detail', star: favourite(), adviser: { name: find('salesName').value.trim(), phone: find('salesPhone').value.trim() }, name: find('customerName').value.trim(), address:find('address')?.value.trim()||'', roof:roofRow.querySelector('input').value.trim(), building:houseRow.querySelector('input').value.trim(), quoteDate:find('quoteDate')?.value||'',paymentFields:['deposit','before','after'].map(k=>find(k)?.value||'') });
  const set = (e, v) => { if (e.textContent !== v) e.textContent = v; };
  function names() {
    const T = words(), U = T.ui; const O=v=>[...edition.options].find(o=>o.value===v),name=(o,z,e,m)=>o&&set(o,{zh:z,en:e,ms:m}[lang()]);name(newOption,'公司版 · 完整 13 页（中文 / English / BM）','Company · full 13 pages (three languages)','Syarikat · penuh 13 halaman (tiga bahasa)');name(newcoOption,'公司原版 · 纯英文 13 页（跟公司网站一模一样）','Company original · English, 13 pages (exactly as the company website)','Asal syarikat · Inggeris, 13 halaman (sama seperti laman syarikat)');for(const [row,w] of [[roofRow,{zh:'屋顶类型（印在封面，可不填）',en:'Roof type (on the cover, optional)',ms:'Jenis bumbung (pada muka depan, pilihan)'}],[houseRow,{zh:'房屋类型（印在封面，可不填）',en:'Building type (on the cover, optional)',ms:'Jenis bangunan (pada muka depan, pilihan)'}]])if(row.firstChild.data!==w[lang()])row.firstChild.data=w[lang()];name(new5Option,'公司版 · 精简 5 页（价钱、保固、付款）','Company · short 5 pages (price, warranty, payment)','Syarikat · ringkas 5 halaman (harga, waranti, bayaran)');name(ciOption,'商业版 · 完整 11 页（中文 / English / BM）','Commercial · full 11 pages (three languages)','Komersial · penuh 11 halaman (tiga bahasa)');name(O('personal'),'个人版 · 可以选风格','Personal · choose a style','Peribadi · pilih gaya');name(O('company-master'),'旧的公司母版 · 以前的格式','Older company master','Templat lama syarikat'); set(option, U[0]+{zh:' · 只有您看得到',en:' · only you see this',ms:' · hanya anda nampak'}[lang()]); set(companyOption, {zh:'SPOWER 公司全新 13 页 Proposal',en:'SPOWER Company · 13-page Proposal',ms:'Cadangan SPOWER · 13 halaman'}[lang()]); if (caption.data !== U[1]) caption.data = U[1];
    plans.forEach((i, n) => { if (!pick.options[n]) pick.append(new Option('', i)); set(pick.options[n], T.plan(result.plans[i].batteries)); }); native.set.call(pick, String(favourite()));
    const inWords = { zh: 'PDF 语言', en: 'PDF language', ms: 'Bahasa PDF' }[lang()]; if (tongueName.data !== inWords) tongueName.data = inWords; native.set.call(tonguePick, tongue || forCustomer());
    if (!on) return; set(editor.querySelector('.proposal-bar strong'), ['company2027','new','newco','new5'].includes(mode)?(mode==='new'?newOption:mode==='new5'?new5Option:mode==='newco'?newcoOption:companyOption).textContent+' · '+({zh:'预览',en:'Preview',ms:'Pratonton'}[lang()]):U[2]); set(exportButton, U[3]); set(share, U[4]);
  }
  const fit = () => { const b = editor.querySelectorAll('.paper-tools button')[3]; if (b && innerWidth <= 700) b.click(); };
  function put(list) { sheets = list; watch.disconnect(); pages.replaceChildren(...pages.querySelectorAll(':scope>style'), ...list); watch.observe(pages, { childList: true }); fit(); }
  function draw() {
    if (!on) return; names(); const now = values(), key = JSON.stringify([now, lang()]); if (key === signature && sheets.length) return; clearTimeout(timer); const mine = ++turn;
    if (!sheets.length) { const s = document.createElement('section'); s.className = 'qsheet sun-sheet sun-wait'; s.textContent = words().ui[5]; put([s]); }
    timer = setTimeout(async () => {
      try {
        const made = /^new/.test(mode)?await renderNew(result,{...now,short:mode==='new5',same:mode==='newco'},innerWidth<=700?.7:.85):await render(result, now, innerWidth <= 700 ? .85 : 1), list = [], fresh = []; if (mine !== turn || !on) return;
        for (const { c } of made) { const blob = await new Promise(ok => c.toBlob(ok, 'image/jpeg', .9)); c.width = c.height = 0; const u = URL.createObjectURL(blob), s = document.createElement('section'), i = new Image(); fresh.push(u); i.src = u; i.alt = `${list.length + 1} / ${made.length}`; s.className = 'qsheet sun-sheet'; s.append(i); list.push(s); await i.decode().catch(() => {}); }
        if (mine !== turn || !on) { fresh.forEach(u => URL.revokeObjectURL(u)); return; } const old = urls; urls = fresh; signature = key; put(list); old.forEach(u => URL.revokeObjectURL(u)); if (!busy) set(state, '');
      } catch (e) { console.error(e); if (mine === turn) set(state, ['company2027','new','newco','new5'].includes(mode)&&e?.message&&e.message!=='empty' ? e.message : words().ui[8]); }
    }, sheets.length ? 350 : 30);
  }
  // The editor redraws its own pages after every field; ours go back in before the screen is painted.
  const watch = new MutationObserver(() => { if (on && !pages.contains(sheets[0] || null)) { put(sheets); draw(); } else if (on) draw(); });
  watch.observe(pages, { childList: true });
  function choose() {
    const choice=native.get.call(edition);if(choice==='ci'){const v=k=>find(k)?.value.trim()||'',home={plan:favourite(),name:v('customerName'),phone:v('customerPhone'),address:v('address')};native.set.call(edition,mode||'personal');editor.querySelector('#proposal-close').click();document.dispatchEvent(new CustomEvent('spower-home-ci',{detail:home}));return}const next=['sun','company2027','new','newco','new5'].includes(choice);if(next===on&&mode===(next?choice:''))return;{const F=['deposit','before','after'].map(find),now=F.map(x=>String(x?.value||'').replace(/\s/g,'')).join('/'),co=/^new/.test(choice);if(F.every(Boolean)){if(co&&/^(5%\/45%\/50%|\/\/)$/.test(now)){termsWere=F.map(x=>x.value);['5%','65%','30%'].forEach((v,i)=>{F[i].value=v})}else if(!co&&termsWere&&now==='5%/65%/30%'){termsWere.forEach((v,i)=>{F[i].value=v});termsWere=null}}}on=next;mode=next?choice:'';editor.classList.toggle('sun-mode',on);editor.classList.toggle('co-mode',mode==='newco');editor.classList.toggle('company2027-mode',['company2027','new','newco','new5'].includes(mode));for(const [row,mine] of extra)row.classList.toggle('sun-keep',mine||/^new/.test(mode));store({mode:on?mode:''});const extended=find('extendedEdition');if(extended)extended.value=mode;
    if (on) { turn++;clearTimeout(timer);urls.forEach(u=>URL.revokeObjectURL(u));urls=[];const w = saved(); store({ look: native.get.call(look) }); for (const [k, v] of [['salesName', w.name], ['salesPhone', w.phone]]) if (v && !find(k).value) find(k).value = v; signature = ''; sheets = []; } else { turn++; clearTimeout(timer); sheets = []; urls.forEach(u => URL.revokeObjectURL(u)); urls = []; }
  }
  edition.addEventListener('input', () => { choose(); }, true);
  edition.addEventListener('input', () => queueMicrotask(() => { if (on) draw(); }));
  editor.addEventListener('input', () => { if (on) queueMicrotask(draw); });
  async function run(sharing) {
    if (busy) return; busy = true; const U = words().ui, all = [exportButton, share]; all.forEach(b => { b.disabled = true; }); set(state, U[6]); await new Promise(ok => setTimeout(ok, 30));
    try {
      const file = await make(result, values()); if (sharing) await navigator.share({ files: [file], title: file.name }).catch(e => { if (e.name !== 'AbortError') throw e; });
      else { const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); } set(state, U[7]); store({ name: values().adviser.name, phone: values().adviser.phone });
    } catch (e) { console.error(e); set(state, ['company2027','new','newco','new5'].includes(mode)&&e?.message&&e.message!=='empty'?e.message:U[8]); } finally { busy = false; all.forEach(b => { b.disabled = false; }); }
  }
  editor.addEventListener('click', e => { if (on && e.target === exportButton) { e.stopImmediatePropagation(); e.preventDefault(); run(false); } }, true);
  const select = v => { native.set.call(edition, v); edition.dispatchEvent(new Event('input', { bubbles: true })); edition.dispatchEvent(new Event('change', { bubbles: true })); };
  names(); const held=find('extendedEdition'),previous=held?held.value||'':saved().mode||'';if (['sun','company2027','new','newco','new5'].includes(previous)&&(own||/^new/.test(previous))) { if (saved().look) native.set.call(look, saved().look); select(previous); }
  return { own, names: () => { names(); draw(); }, end() { if (on) { const previous=mode;select('personal');store({mode:previous}); } newOption.remove();newcoOption.remove();new5Option.remove();ciOption.remove();roofRow.remove();houseRow.remove();option.remove();companyOption.remove(); label.remove(); tongueRow.remove(); share.remove(); } };
}
function dress() {
  const editor = document.querySelector('.proposal-editor'); if (!editor) return; const here = mounted.get(editor);
  if (here && here.own === allowed()) return; if (here) { here.end(); mounted.delete(editor); } const made = mount(editor); if (made) mounted.set(editor, made);
}
new MutationObserver(dress).observe(document.body, { childList: true });
new MutationObserver(() => { const e = document.querySelector('.proposal-editor'); if (e) mounted.get(e)?.names(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
try { parent.document.addEventListener('spower-approved-name', dress); } catch {}
dress();

function cash(v){return 'RM'+v.toLocaleString('en-MY',{minimumFractionDigits:Number.isInteger(v)?0:2,maximumFractionDigits:2})}
