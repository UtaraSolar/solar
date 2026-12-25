// Keeps every calculated quotation in "Quotation records" by itself. app.js owns the data: it decides what is a new
// customer, skips what has not changed, and never touches a price. This file only says when, and shows a line about it.
const app = document.getElementById('quote-app'), root = document.documentElement;
const say = (zh, en, ms) => root.lang === 'ms' ? ms : root.lang.startsWith('en') ? en : zh;
const style = document.createElement('style'); style.textContent = '.quote-autosaved{flex:0 0 100%;grid-column:1/-1;margin:0 2px;text-align:inherit;font-size:13px;line-height:1.5;color:#9fb3c8}.quote-autosaved[data-bad]{color:#ffb4a8}'; document.head.append(style);
let timer = 0, last = null, at = 0;
function line() {
  const save = app.querySelector('[data-action="save"]'); if (!save || last === null) return;
  const row = save.parentElement; let p = row.querySelector('.quote-autosaved'); if (!p) { p = document.createElement('p'); p.className = 'quote-autosaved'; p.setAttribute('role', 'status'); row.append(p); row.style.flexWrap = 'wrap'; }
  const time = new Date(at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  const text = last ? window.spowerQuoteSynced?.() ? say(`已自动保存并同步 · ${time}`, `Saved and synced · ${time}`, `Disimpan dan disegerakkan · ${time}`) : say(`已自动保存到报价记录 · ${time}`, `Saved to Quotation records · ${time}`, `Disimpan dalam rekod sebut harga · ${time}`) : say('没有自动保存成功，请按“保存记录”再试。', 'Not saved automatically. Please press Save.', 'Tidak disimpan secara automatik. Sila tekan Simpan.');
  p.toggleAttribute('data-bad', !last); if (p.textContent !== text) p.textContent = text;
}
function save() { clearTimeout(timer); timer = 0; app.dispatchEvent(new CustomEvent('quote-autosave', { detail: ok => { if (ok === null) return; last = ok; at = Date.now(); line(); } })); }
const soon = ms => { clearTimeout(timer); timer = setTimeout(save, ms); };
app.addEventListener('click', e => { if (e.target.closest('button')) soon(900); });
app.addEventListener('change', () => soon(900));
app.addEventListener('input', () => soon(2500));
document.addEventListener('visibilitychange', () => { if (document.hidden && timer) save(); });
addEventListener('pagehide', () => { if (timer) save(); });
addEventListener('spower-quotes-synced', line);
addEventListener('spower-quotes-leaving', () => { if (timer) save(); });
new MutationObserver(line).observe(app, { childList: true, subtree: true });
new MutationObserver(line).observe(root, { attributes: true, attributeFilter: ['lang'] });
