// Quotation records follow the signed-in colleague. app.js keeps them in a list of the account's own on this device
// (window.spowerQuoteOwner); this file carries that list to and from the cloud through the page that holds the sign-in.
// Visitors, and anyone whose sales name is not approved yet, keep everything on the device as before.
const app = document.getElementById('quote-app'), root = document.documentElement, W = 'spower-quotation-web-v1', DAY = 864e5, KEEP = 90 * DAY, BIG = 880000;
const inside = parent !== window, scope = () => { try { return parent.getWorkshopAgRecoveryScope?.() || {}; } catch { return {}; } };
const say = (zh, en, ms) => root.lang === 'ms' ? ms : root.lang.startsWith('en') ? en : zh;
let owner = '', generation = 0, state = 'off', held = {}, busy = false, again = false, timer = 0, tries = 0, last = 0;
const box = () => W + ':m:' + owner, dropKey = () => W + ':gone:' + owner;
const read = k => { try { return JSON.parse(localStorage.getItem(k) || '{}') || {}; } catch { return {}; } };
const mine = () => read(box()).quotes || [], stamp = r => Date.parse(r.updatedAt), named = r => !r.auto || !!String(r.snapshot?.input?.name || '').trim();
const store = detail => new Promise(done => app.dispatchEvent(new CustomEvent('quote-store', { detail: { ...detail, done } })));
const device = () => { const k = W + ':device'; let v = localStorage.getItem(k); if (!v) { v = crypto.randomUUID(); localStorage.setItem(k, v); } return v; };
const still = at => owner && at === generation && scope().mode === 'member' && scope().generation === at;
const soon = (ms = 2500) => { if (!owner || typeof parent.syncWorkshopAgDrafts !== 'function') return; clearTimeout(timer); timer = setTimeout(sync, ms); };
const sound = (r, id) => r && r.id === id && Number.isFinite(stamp(r)) && r.snapshot?.input && typeof r.snapshot.input === 'object' && r.snapshot.settings && Array.isArray(r.snapshot.input.plans);
window.spowerQuoteSynced = () => { const r = owner && state === 'on' && mine()[0]; return !!r && held[r.id] === stamp(r); };

async function sync() {
  clearTimeout(timer); timer = 0; if (!owner) return; if (busy) { again = true; return; }
  const at = generation, drop = read(dropKey()), now = Date.now(); busy = true; let changed = false;
  try {
    const have = {}, put = []; let size = 0;
    for (const r of mine()) {
      const when = stamp(r); if (!named(r) || now - when > KEEP) continue;
      if (held[r.id] === when) { have[r.id] = when; continue; }
      const text = JSON.stringify({ version: 1, id: r.id, writer: device(), savedAt: when, snapshot: { quote: r } });
      if (text.length > BIG) continue; if (size + text.length > 2400000) { again = true; continue; } put.push(text); size += text.length;
    }
    const answer = await parent.syncWorkshopAgDrafts(JSON.stringify({ have, put, drop }), at, 'quotes'); if (!still(at)) return;
    const left = read(dropKey()); for (const id of Object.keys(drop)) if (left[id] === drop[id]) delete left[id]; localStorage.setItem(dropKey(), JSON.stringify(left));
    let list = mine();
    for (const text of answer.drafts) { try { const o = JSON.parse(text), r = o.snapshot.quote; if (left[o.id] || !sound(r, o.id)) continue; const old = list.find(x => x.id === o.id); if (old && stamp(old) >= stamp(r)) continue; list = [r, ...list.filter(x => x.id !== o.id)]; changed = true; } catch {} }
    const kept = list.filter(r => !(answer.gone[r.id] >= stamp(r))); if (kept.length !== list.length) changed = true;
    if (changed) localStorage.setItem(box(), JSON.stringify({ quotes: kept.sort((a, b) => stamp(b) - stamp(a)).slice(0, 50) }));
    held = answer.kept; state = 'on'; tries = 0; last = Date.now();
  } catch (e) {
    if (still(at)) { state = e.message === 'name_not_approved' ? 'name' : 'wait'; if (state === 'wait' && tries < 5) soon([5e3, 15e3, 45e3, 12e4, 3e5][tries++]); }
  } finally {
    busy = false; dispatchEvent(new CustomEvent('spower-quotes-synced')); if (changed) store({ op: 'refresh' }); else dress(); if (again) { again = false; soon(400); }
  }
}

function follow() {
  const s = scope(); if (s.mode === 'checking' || s.mode === 'unavailable') return;
  const next = s.mode === 'member' && /^[0-9a-f]{8,64}$/i.test(s.space || '') ? s.space : ''; generation = s.generation || 0;
  if (next === owner) return;
  // Someone is leaving: save what is on the form to their list, then clear it, so the next person does not see it.
  const leaving = !!owner; if (leaving) dispatchEvent(new CustomEvent('spower-quotes-leaving'));
  owner = next; window.spowerQuoteOwner = next; held = {}; state = next ? 'wait' : 'off'; tries = 0; again = false; clearTimeout(timer);
  if (leaving) {
    document.querySelector('#proposal-close')?.click();
    const k = 'spower-personal-proposal-v1', p = read(k); try { localStorage.setItem(k, JSON.stringify(Object.fromEntries(['salesName', 'salesPhone', 'style'].filter(x => p[x]).map(x => [x, p[x]])))); } catch {}
  }
  store({ op: leaving ? 'leave' : 'refresh' }); soon(0);
}

/* ---------- The records page: what follows the account, what is only here, and a way to delete ---------- */
const style = document.createElement('style'); style.textContent = `.quote-cloud{display:flex;flex-wrap:wrap;gap:10px 14px;align-items:center;margin:14px 0;padding:12px 16px;border:1px solid #ffffff24;border-radius:14px;background:#ffffff0d;font-size:14px;line-height:1.6}.quote-cloud p{margin:0;flex:1 1 260px}.quote-cloud button,.record-card .record-remove{min-height:44px;padding:0 16px}.record-card .record-remove{margin-left:8px}.record-here{display:inline-block;margin-left:8px;padding:2px 10px;border-radius:99px;border:1px solid #ffffff2e;font-size:12px;opacity:.85}`; document.head.append(style);
function dress() {
  const list = app.querySelector('.records-page .records-list'); if (!list) return;
  let bar = app.querySelector('.quote-cloud'); if (!bar) { bar = document.createElement('div'); bar.className = 'quote-cloud'; bar.append(document.createElement('p')); list.before(bar); }
  const here = owner ? (read(W).quotes || []).length : 0, p = bar.firstChild;
  const text = !inside ? say('这里只显示存在这台设备的记录。', 'Only records kept on this device are shown here.', 'Hanya rekod pada peranti ini dipaparkan.') : !owner ? say('登录后，报价记录会跟着你的账号，电脑和手机都看得到。', 'Sign in and your quotation records follow you to any computer or phone.', 'Log masuk supaya rekod sebut harga mengikut akaun anda di komputer dan telefon.') : state === 'on' ? say('记录跟着你的账号，已同步。90 天没有更改的会从云端删除。', 'Your records follow your account and are synced. Those unchanged for 90 days leave the cloud.', 'Rekod mengikut akaun anda dan telah disegerakkan. Rekod tanpa perubahan 90 hari dipadam dari awan.') : state === 'name' ? say('销售名称审核通过后，记录才会同步；现在先存在这台设备。', 'Records sync once your sales name is approved. For now they stay on this device.', 'Rekod disegerakkan selepas nama jualan diluluskan. Buat masa ini disimpan pada peranti ini.') : say('正在同步…没有网络时会先存在这台设备。', 'Syncing… Without a connection they stay on this device for now.', 'Menyegerak… Tanpa sambungan, rekod disimpan pada peranti ini dahulu.');
  if (p.textContent !== text) p.textContent = text;
  let claim = bar.querySelector('button'); if (!here) claim?.remove(); else {
    if (!claim) { claim = document.createElement('button'); claim.type = 'button'; claim.onclick = async () => { const n = (read(W).quotes || []).length; if (!confirm(say(`把这台设备的 ${n} 份记录放进你的账号？请先确认都是你自己的客户。`, `Move ${n} records on this device into your account? Please check they are all your own customers.`, `Pindahkan ${n} rekod pada peranti ini ke akaun anda? Pastikan semuanya pelanggan anda sendiri.`))) return; await store({ op: 'claim' }); soon(0); }; bar.append(claim); }
    const word = say(`把这台设备的 ${here} 份放进我的账号`, `Move ${here} from this device to my account`, `Pindahkan ${here} dari peranti ini ke akaun saya`); if (claim.textContent !== word) claim.textContent = word;
  }
  for (const card of list.querySelectorAll('.record-card')) {
    if (card.dataset.onDevice && !card.querySelector('.record-here')) { const b = document.createElement('span'); b.className = 'record-here'; b.textContent = say('只在这台设备', 'This device only', 'Peranti ini sahaja'); card.querySelector('h3').before(b); }
    if (card.querySelector('.record-remove')) continue;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'record-remove'; b.textContent = say('删除', 'Delete', 'Padam');
    b.onclick = async e => { e.stopPropagation(); const name = card.querySelector('h3').textContent, cloud = owner && !card.dataset.onDevice; if (!confirm(cloud ? say(`删除“${name}”？你其他设备上的同一份也会删除。`, `Delete “${name}”? It is also removed from your other devices.`, `Padam “${name}”? Rekod pada peranti lain turut dipadam.`) : say(`删除“${name}”？删除后找不回来。`, `Delete “${name}”? This cannot be undone.`, `Padam “${name}”? Tindakan ini tidak boleh dibatalkan.`))) return;
      const gone = await store({ op: 'remove', id: card.dataset.recordId }); if (owner && gone?.id) { const all = read(dropKey()); all[gone.id] = Math.max(all[gone.id] || 0, stamp(gone)); localStorage.setItem(dropKey(), JSON.stringify(all)); soon(300); } };
    card.append(b);
  }
}
new MutationObserver(dress).observe(app, { childList: true, subtree: true });
new MutationObserver(dress).observe(root, { attributes: true, attributeFilter: ['lang'] });
addEventListener('spower-quotes-changed', () => soon());
if (inside) {
  const go = () => { if (owner && Date.now() - last > 15000) soon(0); };
  addEventListener('online', () => { tries = 0; soon(500); }); document.addEventListener('visibilitychange', () => { if (document.hidden) { if (timer) sync(); } else go(); });
  app.addEventListener('click', e => { if (e.target.closest('.top-tabs button,[data-action="records"]')) go(); });
  const ends = new AbortController(); parent.document.addEventListener('spower-workshop-ag-scope', follow, { signal: ends.signal }); addEventListener('pagehide', e => { if (!e.persisted) ends.abort(); });
  follow();
}
dress();
