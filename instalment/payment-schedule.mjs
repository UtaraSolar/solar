// SPOWER Payment Schedule — standalone module (moved out of the internal workstation's quotation page).
// Self-contained: needs no Firebase, no quotation total and no other script. It mounts one card into the
// instalment calculator and talks to it only through the public #amount input.
// Behaviour kept from the workstation: company standard 5% / 45% / 50%, custom stages (2–6, name, %, note),
// presets, "restore standard", 100% check, last stage absorbs rounding, same WhatsApp text.
const STORE = 'spower_pay_stages';
const STD = [
  {pct: 5, label: 'Down Payment (Booking Fee)', note: 'Upon confirmation of booking'},
  {pct: 45, label: 'Progress Payment (Material Delivery)', note: 'Before material delivery & installation'},
  {pct: 50, label: 'Balance Payment (Completion / Handover)', note: 'Upon completion and handover'}
];
const PRESETS = [
  {zh: '公司标准 5/45/50', en: 'Standard 5/45/50', s: STD},
  {zh: '两段 50/50', en: 'Two-stage 50/50', s: [
    {pct: 50, label: 'Deposit', note: 'Upon confirmation of order'},
    {pct: 50, label: 'Balance Payment', note: 'Upon completion and handover'}]},
  {zh: '四段 10/40/40/10', en: 'Four-stage 10/40/40/10', s: [
    {pct: 10, label: 'Booking Fee', note: 'Upon confirmation of booking'},
    {pct: 40, label: 'Upon SEDA Approval', note: 'After SEDA approval'},
    {pct: 40, label: 'Before Installation', note: 'Before material delivery & installation'},
    {pct: 10, label: 'Retention', note: 'Upon TNB meter change completion'}]}
];
const T = {
  zh: {title: '💰 付款分期 Payment Schedule', total: 'Total Project Amount (RM)', empty: '填总价后自动显示明细',
    copy: '📋 复制文字(发WhatsApp)', copied: '✅ 已复制,可以直接贴到WhatsApp', needTotal: '❌ 先填 Total Project Amount',
    copyFail: '❌ 复制失败(浏览器权限问题),长按下面文字自己选取复制',
    hint: '默认公司标准 5% / 45% / 50%，金额跟着总价自动算。客户有特殊要求时，点「⚙️ 自定义付款阶段」可改阶段数、名称和百分比。阶段设定只存在这台设备。',
    custom: '⚙️ 自定义付款阶段', collapse: '▲ 收起自定义', customTitle: '自定义付款阶段', customSub: '— 客户有特殊要求时改这里',
    stageName: '阶段名称', stageNote: '什么时候付？（会显示给客户）', remove: '删除这一阶段', add: '加一个阶段',
    reset: '还原公司标准 5/45/50', presets: '快速套用：', newStage: '新阶段', max: '最多 6 个阶段',
    ok: '✓ 合计 100%，没问题', bad: (s, d) => `⚠ 目前合计 ${s}%，应该是 100%（差 ${d}%）`,
    toCard: (p, rm) => `↓ 用 ${p} 算刷卡分期（RM ${rm}）`, toCardDone: '✅ 已带入上面的分期金额',
    toCardHint: '通常第一期订金付现或转账，后面的阶段才刷卡分期。'},
  en: {title: '💰 Payment Schedule', total: 'Total Project Amount (RM)', empty: 'Enter the total to see the breakdown',
    copy: '📋 Copy text (WhatsApp)', copied: '✅ Copied — paste it into WhatsApp', needTotal: '❌ Fill in Total Project Amount first',
    copyFail: '❌ Copy failed (browser permission) — long-press the text below to select and copy manually',
    hint: 'Company standard is 5% / 45% / 50%; amounts follow the total. For special requests, tap “⚙️ Customise stages” to change the number of stages, names and percentages. Stage settings are saved on this device only.',
    custom: '⚙️ Customise stages', collapse: '▲ Collapse', customTitle: 'Customise payment stages', customSub: '— change these for special requests',
    stageName: 'Stage name', stageNote: 'When is it due? (shown to customer)', remove: 'Remove', add: 'Add stage',
    reset: 'Restore standard 5/45/50', presets: 'Quick presets:', newStage: 'New stage', max: 'Up to 6 stages',
    ok: '✓ Total 100% — good', bad: (s, d) => `⚠ Total is ${s}% — should be 100% (off by ${d}%)`,
    toCard: (p, rm) => `↓ Use ${p} for card instalment (RM ${rm})`, toCardDone: '✅ Amount filled in above',
    toCardHint: 'The first deposit is usually paid in cash or by transfer; the later stages go on the card instalment.'}
};

const clone = v => JSON.parse(JSON.stringify(v));
export function fmtRM(n) { return Number(n).toLocaleString('en-MY', {minimumFractionDigits: 2, maximumFractionDigits: 2}); }
// Last stage absorbs rounding so the stages always add up to the total.
export function payAmounts(total, stages) {
  const amts = stages.map(s => total * ((Number(s.pct) || 0) / 100));
  amts[amts.length - 1] = total - amts.slice(0, -1).reduce((a, b) => a + b, 0);
  return stages.map((s, i) => ({...s, amt: amts[i]}));
}
export function whatsappText(total, stages) {
  return `💰 Payment Schedule & Breakdown\nTotal Project Amount: RM ${fmtRM(total)}\n` + payAmounts(total, stages).map(s =>
    `\n• ${s.pct}% ${s.label || ''}\nAmount: RM ${fmtRM(s.amt)}${s.note ? '\nStatus: ' + s.note : ''}`).join('');
}
// Amount usually put on the card: every stage after the first (deposit). 5/45/50 → 95%.
export function cardPortion(total, stages) {
  const rows = payAmounts(total, stages);
  return {pct: rows.slice(1).map(s => (Number(s.pct) || 0) + '%').join('+'),
    amt: Math.round(rows.slice(1).reduce((a, s) => a + s.amt, 0) * 100) / 100};
}
export function loadStages(storage = globalThis.localStorage) {
  try { const s = JSON.parse(storage?.getItem(STORE) || 'null'); if (Array.isArray(s) && s.length >= 2 && s.length <= 6) return s; } catch {}
  return clone(STD);
}
const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function mount(doc = document) {
  if (doc.getElementById('pay-schedule')) return;
  const lang = () => (doc.documentElement.lang || '').toLowerCase().startsWith('zh') ? 'zh' : 'en';
  let stages = loadStages();
  const save = () => { try { localStorage.setItem(STORE, JSON.stringify(stages)); } catch {} };
  const card = doc.createElement('section');
  card.id = 'pay-schedule';
  card.className = 'pay-schedule';
  card.setAttribute('aria-labelledby', 'pay-title');
  card.innerHTML = `<h2 id="pay-title"></h2>
    <label for="pay-total" data-k="total"></label>
    <div class="pay-total-field"><span>RM</span><input id="pay-total" type="text" inputmode="decimal" placeholder="41,000" autocomplete="off"></div>
    <div id="pay-breakdown" class="pay-breakdown" aria-live="polite"></div>
    <div class="pay-actions"><button type="button" id="pay-copy" class="pay-copy"></button><button type="button" id="pay-to-card" class="pay-secondary"></button></div>
    <p id="pay-status" class="pay-status" role="status"></p>
    <p class="pay-hint" data-k="hint"></p>
    <button type="button" id="pay-custom-toggle" class="pay-secondary" aria-expanded="false" aria-controls="pay-custom"></button>
    <div id="pay-custom" class="pay-custom" hidden>
      <div class="pay-custom-title"><strong data-k="customTitle"></strong> <span data-k="customSub"></span></div>
      <div id="pay-stage-list"></div><p id="pay-sum" class="pay-sum"></p>
      <div class="pay-tools"><button type="button" id="pay-add"></button><button type="button" id="pay-reset"></button></div>
      <div id="pay-presets" class="pay-presets"></div>
    </div>`;
  const anchor = doc.querySelector('.share-row') || doc.querySelector('details');
  if (anchor) anchor.parentNode.insertBefore(card, anchor); else (doc.querySelector('main') || doc.body).append(card);
  const $ = id => doc.getElementById(id);

  const total = () => { const raw = $('pay-total').value.trim().replaceAll(',', ''); const n = /^\d+(?:\.\d{1,2})?$/.test(raw) ? Number(raw) : NaN; return n > 0 && n <= 99999999 ? n : 0; };
  const sum = () => Math.round(stages.reduce((a, s) => a + (Number(s.pct) || 0), 0) * 100) / 100;

  function render() {
    const t = T[lang()], tot = total();
    $('pay-status').textContent = '';
    if (!tot) {
      $('pay-breakdown').innerHTML = `<span class="pay-empty">${esc(t.empty)}</span>`;
      $('pay-to-card').hidden = true;
      return;
    }
    $('pay-breakdown').innerHTML = `<div class="pay-row-total"><b>Total Project Amount:</b> RM ${fmtRM(tot)}</div>` + payAmounts(tot, stages).map(s =>
      `<div class="pay-row">• <b>${esc(s.pct)}% ${esc(s.label)}</b><br><span>Amount: RM ${fmtRM(s.amt)}${s.note ? ' &nbsp;|&nbsp; Status: ' + esc(s.note) : ''}</span></div>`).join('');
    const c = cardPortion(tot, stages);
    $('pay-to-card').hidden = !doc.getElementById('amount') || !(c.amt > 0);
    $('pay-to-card').textContent = t.toCard(c.pct, fmtRM(c.amt));
    $('pay-to-card').title = t.toCardHint;
  }
  function warn() {
    const t = T[lang()], s = sum(), ok = Math.abs(s - 100) < 0.01;
    $('pay-sum').className = 'pay-sum ' + (ok ? 'ok' : 'bad');
    $('pay-sum').textContent = ok ? t.ok : t.bad(s, (100 - s).toFixed(1));
  }
  function renderEditor() {
    const t = T[lang()];
    $('pay-stage-list').innerHTML = stages.map((s, i) => `<div class="pay-stage" data-i="${i}"><span class="pay-n">${i + 1}</span>
      <div class="pay-fields"><input class="pay-pct" type="number" min="0" max="100" step="0.5" value="${esc(s.pct)}" data-f="pct" aria-label="% ${i + 1}">
      <input type="text" value="${esc(s.label)}" data-f="label" placeholder="${esc(t.stageName)}" aria-label="${esc(t.stageName)} ${i + 1}">
      <input class="pay-note" type="text" value="${esc(s.note)}" data-f="note" placeholder="${esc(t.stageNote)}" aria-label="${esc(t.stageNote)} ${i + 1}"></div>
      ${stages.length > 2 ? `<button type="button" class="pay-del" data-del="${i}" title="${esc(t.remove)}" aria-label="${esc(t.remove)} ${i + 1}">✕</button>` : ''}</div>`).join('');
    $('pay-stage-list').querySelectorAll('input').forEach(inp => inp.addEventListener('input', () => {
      const i = Number(inp.closest('.pay-stage').dataset.i), f = inp.dataset.f;
      stages[i][f] = f === 'pct' ? (parseFloat(inp.value) || 0) : inp.value;
      save(); warn(); render();
    }));
    $('pay-stage-list').querySelectorAll('[data-del]').forEach(b => b.addEventListener('click', () => {
      stages.splice(Number(b.dataset.del), 1); save(); renderEditor(); render();
    }));
    $('pay-add').disabled = stages.length >= 6;
    $('pay-add').title = stages.length >= 6 ? t.max : '';
    warn();
  }
  function renderPresets() {
    const t = T[lang()];
    $('pay-presets').innerHTML = `<span>${esc(t.presets)}</span>` + PRESETS.map((p, i) => `<button type="button" class="pay-chip" data-p="${i}">${esc(p[lang()])}</button>`).join('');
    $('pay-presets').querySelectorAll('[data-p]').forEach(c => c.addEventListener('click', () => {
      stages = clone(PRESETS[Number(c.dataset.p)].s); save(); renderEditor(); render();
    }));
  }
  function labels() {
    const t = T[lang()];
    $('pay-title').textContent = t.title;
    card.querySelectorAll('[data-k]').forEach(el => { el.textContent = t[el.dataset.k]; });
    $('pay-copy').textContent = t.copy;
    $('pay-add').textContent = '+ ' + t.add;
    $('pay-reset').textContent = '↺ ' + t.reset;
    $('pay-custom-toggle').textContent = $('pay-custom').hidden ? t.custom : t.collapse;
    renderPresets(); renderEditor(); render();
  }

  $('pay-total').addEventListener('input', render);
  $('pay-total').addEventListener('blur', () => { const n = total(); if (n) $('pay-total').value = n.toLocaleString('en-MY', {maximumFractionDigits: 2}); });
  $('pay-custom-toggle').addEventListener('click', () => {
    const open = $('pay-custom').hidden;
    $('pay-custom').hidden = !open;
    $('pay-custom-toggle').setAttribute('aria-expanded', String(open));
    labels();
  });
  $('pay-add').addEventListener('click', () => {
    if (stages.length >= 6) return;
    stages.push({pct: 0, label: T[lang()].newStage, note: ''}); save(); renderEditor(); render();
  });
  $('pay-reset').addEventListener('click', () => { stages = clone(STD); save(); renderEditor(); render(); });
  $('pay-copy').addEventListener('click', async () => {
    const t = T[lang()], tot = total();
    $('pay-breakdown').querySelector('pre')?.remove();
    if (!tot) { $('pay-status').textContent = t.needTotal; return; }
    const text = whatsappText(tot, stages);
    try { await navigator.clipboard.writeText(text); $('pay-status').textContent = t.copied; }
    catch {
      $('pay-status').textContent = t.copyFail;
      const pre = doc.createElement('pre'); pre.className = 'pay-fallback'; pre.textContent = text; $('pay-breakdown').append(pre);
    }
  });
  // Only link to the instalment calculator: fill its purchase amount and let its own input handler recalculate.
  $('pay-to-card').addEventListener('click', () => {
    const amount = doc.getElementById('amount'), tot = total();
    if (!amount || !tot) return;
    amount.value = cardPortion(tot, stages).amt.toLocaleString('en-MY', {maximumFractionDigits: 2});
    amount.dispatchEvent(new Event('input', {bubbles: true}));
    amount.scrollIntoView?.({block: 'center', behavior: 'smooth'});
    $('pay-status').textContent = T[lang()].toCardDone;
  });
  new MutationObserver(labels).observe(doc.documentElement, {attributes: true, attributeFilter: ['lang']});
  labels();
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => mount()); else mount();
}
