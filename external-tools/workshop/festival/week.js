/* The working week: Saturday morning, Saturday after 1 pm, Sunday off and Monday. One small card a day on the home page, never inside a tool.
   boot.js decides the moment (weekMoment) and scene.js gives the original theme that day's light and lines.
   It waits until films, windows and typing are over, leaves by itself, and never takes the focus. */
(() => {
if (parent !== window) return;
const root = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)'), DAY = 864e5;
const tongue = () => { const l = (root.dataset.locale || root.lang || 'zh').slice(0, 2); return l === 'ms' ? 2 : l === 'en' ? 1 : 0; };
const say = v => v[tongue()];
const HEAD = {
  sat: [['星期六 · 今天到 1pm', 'Saturday · until 1 pm', 'Sabtu · hingga 1 petang'], ['半天，稳稳收尾', 'Half a day, a strong finish', 'Separuh hari, tamat dengan kemas'], ['开工', 'Let’s start', 'Jom mula']],
  off: [['星期六 · 1pm', 'Saturday · 1 pm', 'Sabtu · 1 petang'], ['放工啦，这周辛苦了', 'That’s a wrap. Well done', 'Masa pulang. Syabas minggu ini'], ['周一见', 'See you Monday', 'Jumpa Isnin']],
  rest: [['星期天 · 休息', 'Sunday · day off', 'Ahad · hari rehat'], ['今天好好充电', 'Recharge today', 'Cas semula tenaga hari ini'], ['知道了', 'Got it', 'Baik']],
  mon: [['星期一 · 开工', 'Monday · back to work', 'Isnin · mula kerja'], ['新的一周，早安', 'A fresh week. Good morning', 'Minggu baharu. Selamat pagi'], ['开工', 'Let’s start', 'Jom mula']]
};
const LINES = {
  sat: [['半天时间刚刚好，先联络最重要的那位客户。', 'Half a day is enough. Call your most important customer first.', 'Separuh hari sudah cukup. Hubungi pelanggan paling penting dahulu.'],
    ['把还没回复的客户回一回，周一就轻松。', 'Reply to everyone who is waiting, and Monday will be easy.', 'Balas semua yang menunggu, Isnin pasti lebih mudah.'],
    ['这个星期最后一程，一起走完。', 'The last stretch of the week. Let’s finish it together.', 'Langkah terakhir minggu ini. Jom habiskan bersama.'],
    ['太阳上班了，我们也是。', 'The sun is at work, and so are we.', 'Matahari sudah bekerja, kita juga.'],
    ['今天约看屋顶，下星期就能给方案。', 'Look at a roof today, bring the proposal next week.', 'Tinjau bumbung hari ini, beri cadangan minggu depan.'],
    ['一杯咖啡，一份报价，开始。', 'One coffee, one quotation, and go.', 'Secawan kopi, satu sebut harga, mula.'],
    ['今天多问一句，下星期可能多一单。', 'One more question today may be one more deal next week.', 'Satu soalan lagi hari ini, mungkin satu jualan lagi minggu depan.'],
    ['慢慢来，做好一件就很棒。', 'No rush. One thing done well is plenty.', 'Tidak perlu tergesa. Satu perkara siap pun sudah bagus.']],
  mon: [['从第一个电话开始，今天就动起来。', 'Start with one call and the day gets moving.', 'Mulakan dengan satu panggilan, hari terus bergerak.'],
    ['先写下三位今天要跟进的客户。', 'Write down three customers to follow up today.', 'Tulis tiga pelanggan untuk disusuli hari ini.'],
    ['上周说要考虑的客户，今天问候一声。', 'Say hello to the customer who wanted to think about it.', 'Sapa pelanggan yang mahu berfikir dahulu minggu lepas.'],
    ['太阳准时上班，我们也准备好了。', 'The sun is on time, and we are ready.', 'Matahari tiba tepat masa, kita pun sudah sedia.'],
    ['一单一单，好好做。', 'One deal at a time, done well.', 'Satu demi satu, buat dengan baik.'],
    ['给这个星期定一个小目标。', 'Set one small goal for this week.', 'Tetapkan satu sasaran kecil minggu ini.'],
    ['先喝口水，再开始算报价。', 'Have some water, then open the quotation.', 'Minum air dahulu, kemudian buka sebut harga.'],
    ['这个星期，也一起发光。', 'Let’s shine this week too.', 'Jom bersinar lagi minggu ini.']],
  off: [['回家吃饭，好好陪家人。', 'Go home, eat well, be with your family.', 'Pulang, makan sedap, luangkan masa dengan keluarga.'],
    ['事情先放下，太阳明天还会上来。', 'Put it down for now. The sun will be back tomorrow.', 'Letak dahulu kerja. Matahari tetap terbit esok.'],
    ['路上小心，慢慢开车。', 'Drive home safely.', 'Pandu dengan cermat.'],
    ['今天到这里就好，你已经做得很好。', 'That is enough for today. You did well.', 'Cukup untuk hari ini. Anda telah buat dengan baik.']],
  rest: [['电池要充电，你也是。', 'Batteries need charging, and so do you.', 'Bateri perlu dicas, anda juga.'],
    ['工作周一再说，今天慢慢过。', 'Work can wait until Monday. Take it slow.', 'Kerja boleh tunggu Isnin. Santai sahaja.'],
    ['睡晚一点也没关系。', 'It is fine to sleep in.', 'Bangun lewat pun tidak mengapa.'],
    ['出去晒晒太阳吧。', 'Go out and enjoy some sunshine.', 'Keluar dan nikmati cahaya matahari.']]
};
// A small thing that helps today, each with the tool it is about.
const TIPS = [
  ['roi', ['客户说要考虑？把回本结果给他看。', 'Customer still thinking? Show the payback result.', 'Pelanggan masih berfikir? Tunjukkan pulang modal.'], ['打开回本', 'Open payback', 'Buka pulang modal']],
  ['quotation', ['报价算好后，可以一键带去回本、分期或协议。', 'A finished quotation goes to payback, instalments or the agreement in one tap.', 'Sebut harga siap boleh dihantar ke pulang modal, ansuran atau perjanjian dengan satu tekan.'], ['打开报价', 'Open quotation', 'Buka sebut harga']],
  ['ag', ['登录后，协议在电脑填一半，手机可以接着填。', 'Signed in, you can start an agreement on a computer and finish it on your phone.', 'Selepas log masuk, mulakan perjanjian di komputer dan sambung di telefon.'], ['打开协议', 'Open agreement', 'Buka perjanjian']],
  ['credit', ['客户觉得一次付太多？一起看看信用卡分期。', 'Too much to pay at once? Look at card instalments together.', 'Terlalu banyak dibayar sekali gus? Lihat ansuran kad bersama.'], ['打开分期', 'Open instalments', 'Buka ansuran']]
];
const DRAFT = { mon: n => [`还有 ${n} 份协议没填完，要接着填吗？`, `${n} unfinished agreement${n > 1 ? 's' : ''}. Carry on?`, `${n} perjanjian belum siap. Sambung sekarang?`], off: n => [`${n} 份没填完的协议已经保存好，周一接着填。`, `${n} unfinished agreement${n > 1 ? 's are' : ' is'} saved. Carry on next week.`, `${n} perjanjian belum siap sudah disimpan. Sambung minggu depan.`] };
const CARRY = ['接着填', 'Carry on', 'Sambung'];

/* Agreements left unfinished on this device by whoever is using it now. Only the times are read, never what is in them. */
function drafts() {
  try {
    const s = window.getWorkshopAgRecoveryScope?.(), p = s?.mode === 'member' ? 'spower-workshop-ag-member-recovery-v1:' + s.space + ':' : s?.mode === 'guest' ? 'spower-workshop-beta-ag-visitor-recovery-v2:' : null; if (!p) return 0;
    const seen = Number(localStorage.getItem(p + 'seen')) || 0; let n = 0;
    for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (!k.startsWith(p) || !/^[0-9a-f-]{36}$/.test(k.slice(p.length))) continue; const at = Number(/"savedAt":(\d+)/.exec(localStorage.getItem(k))?.[1]); if (at > seen && Date.now() - at < 7 * DAY) n++; }
    return n;
  } catch { return 0; }
}

/* ---------- Picture ---------- */
const SKY = { sat: ['#27406e', '#e98a5b', '#ffd79a', '#ffcf6e'], off: ['#3a2a63', '#e0607a', '#ffb072', '#ffb45c'], rest: ['#1f4b6e', '#5fa3ad', '#d8eed2', '#ffe3a1'], mon: ['#173c74', '#4fa6c9', '#ffe6b0', '#ffd977'] };
function picture(m) {
  const [top, mid, low, sun] = SKY[m], up = m === 'sat' || m === 'mon', P = [];
  // Roof: twelve panels that light up one after another (or keep a soft glow after work).
  const a = [70, 132], b = [214, 132], c = [190, 88], d = [92, 88], at = (u, v) => { const x1 = a[0] + (b[0] - a[0]) * u, y1 = a[1], x2 = d[0] + (c[0] - d[0]) * u, y2 = d[1]; return [x1 + (x2 - x1) * v, y1 + (y2 - y1) * v].map(n => n.toFixed(1)).join(); };
  let n = 0; for (let r = 0; r < 3; r++) for (let k = 0; k < 6; k++) { const u = k / 6 + .012, w = (k + 1) / 6 - .012, v = r / 3 + .03, z = (r + 1) / 3 - .03; P.push(`<path class="p" style="--i:${n++}" d="M${at(u, v)}L${at(w, v)}L${at(w, z)}L${at(u, z)}Z"/>`); }
  const beams = Array.from({ length: 12 }, (_, i) => `<circle class="b" r="${(1.5 + i % 3 * .6).toFixed(1)}" style="--x:${105 + i * 37 % 90}px;--y:${94 + i * 17 % 32}px;--i:${i}"/>`).join('');
  const prop = {
    sat: '<g transform="translate(244 150)"><path d="M0 0h25v17a8 8 0 0 1-8 8H8a8 8 0 0 1-8-8Z" fill="#fff6e6"/><path d="M25 5h4a5 5 0 0 1 0 11h-4" fill="none" stroke="#fff6e6" stroke-width="3.4"/><path d="M8 9l6-5-2 6h5l-7 8 2-7H7Z" fill="#f2a51e"/><path class="s" d="M7-4c-4-5 4-7 0-12M16-4c-4-5 4-7 0-12" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/></g>',
    off: '<g transform="translate(256 158)"><circle r="19" fill="#fff6e6" stroke="#5b3a57" stroke-width="3"/><path d="M0-14v3M14 0h-3M0 14v-3M-14 0h3" stroke="#5b3a57" stroke-width="2" stroke-linecap="round"/><path class="hh" d="M0 0v-8" stroke="#d6465c" stroke-width="3.2" stroke-linecap="round"/><path class="mm" d="M0 0v-12" stroke="#5b3a57" stroke-width="2.2" stroke-linecap="round"/></g>',
    rest: '<g><path d="M232 176q4-40-3-66M286 176q-3-40 4-66" fill="none" stroke="#6b4b3a" stroke-width="5" stroke-linecap="round"/><path d="M229 110q-17-11-27-1 14-1 27 1Zq-9-17-21-14 13 4 21 14Zq5-18 18-16-12 5-18 16Zq16-10 26 0-13-2-26 0ZM290 110q-17-11-27-1 14-1 27 1Zq-9-17-21-14 13 4 21 14Zq5-18 18-16-12 5-18 16Zq16-10 26 0-13-2-26 0Z" fill="#2f7d63"/><g class="sw"><path d="M231 140q28 30 57 0q-28 17-57 0Z" fill="#ffb45c"/><path d="M231 140q28 30 57 0" fill="none" stroke="#fff1d2" stroke-width="2"/></g></g>',
    mon: '<path class="way" d="M150 60q40-34 74-10t60-26" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="2 6" stroke-linecap="round" opacity=".75"/><g class="fly"><path d="M0 0L-24-9l6 9-6 9Z" fill="#fff"/><path d="M0 0l-18 0-6 9Z" fill="#cfe3f2"/></g><g transform="translate(238 132)"><rect width="36" height="44" rx="5" fill="#fff6e6"/><path d="M15 12h14M15 22h14M15 32h14" stroke="#b9a98d" stroke-width="2.4" stroke-linecap="round"/><path class="t" style="--i:0" d="M6 12l2.500 2.500 4-5"/><path class="t" style="--i:1" d="M6 22l2.500 2.500 4-5"/><path class="t" style="--i:2" d="M6 32l2.500 2.500 4-5"/></g>'
  }[m];
  const battery = m === 'rest' ? '<g transform="translate(110 146)"><rect width="22" height="12" rx="3" fill="none" stroke="#fff6e6" stroke-width="2"/><path d="M24 4v4" stroke="#fff6e6" stroke-width="2.4"/><rect class="cell" x="3" y="3" width="16" height="6" rx="1.500" fill="#7fe0a0"/></g>' : '';
  return `<svg viewBox="0 0 420 190" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="wk" x2="0" y2="1"><stop stop-color="${top}"/><stop offset=".62" stop-color="${mid}"/><stop offset="1" stop-color="${low}"/></linearGradient><radialGradient id="wg"><stop stop-color="${sun}"/><stop offset=".34" stop-color="${sun}" stop-opacity=".55"/><stop offset="1" stop-color="${sun}" stop-opacity="0"/></radialGradient></defs>
<rect width="420" height="190" fill="url(#wk)"/><g class="sun ${up ? 'up' : m === 'off' ? 'down' : ''}"><circle cx="52" cy="66" r="66" fill="url(#wg)"/><circle cx="52" cy="66" r="20" fill="#fff3cf"/></g>
<g class="cl" fill="#fff" opacity=".34"><path d="M250 44a9 9 0 0 1 17-4 8 8 0 0 1 12 8h-33a6 6 0 0 1 4-4Z"/><path d="M120 32a7 7 0 0 1 13-3 6 6 0 0 1 9 6h-25a5 5 0 0 1 3-3Z"/></g>
<path d="M0 142q70-34 150-14t140-10 130 8v64H0Z" fill="#0d2b3a" opacity=".36"/><path d="M0 166q110-16 210-7t210-6v37H0Z" fill="#10303a"/>
<path d="M84 131h116v45H84Z" fill="#f4e6cf"/><path d="M62 134l28-50h104l28 50Z" fill="#1c2b3d"/>${P.join('')}<path d="M150 146h18v30h-18Z" fill="#7a4e36"/><path class="${up ? '' : 'lit'}" d="M176 144h16v14h-16Z" fill="${up ? '#a8c7d8' : '#ffd277'}"/>${battery || `<path class="${up ? '' : 'lit'}" d="M98 144h34v16H98Z" fill="${up ? '#a8c7d8' : '#ffd277'}"/>`}${m === 'off' ? '' : beams}${prop}</svg>`;
}

const CSS = `:host{all:initial}*{box-sizing:border-box}
.card{--ink:#fff8ea;--face:color-mix(in srgb,var(--night,#0f1b2a) 88%,#fff);--gold:var(--glint,#ffd98a);position:fixed;z-index:46;right:22px;bottom:22px;width:min(400px,calc(100vw - 24px));border-radius:24px;overflow:hidden;color:var(--ink);background:var(--face);border:1px solid color-mix(in srgb,var(--gold) 45%,transparent);box-shadow:0 24px 70px #000a;font:15px/1.6 system-ui,-apple-system,"PingFang SC","Microsoft YaHei",sans-serif;animation:in .6s cubic-bezier(.2,.9,.25,1.05) both}
.card.bye{animation:out .32s ease-in forwards}@keyframes in{from{opacity:0;transform:translateY(46px) scale(.96)}}@keyframes out{to{opacity:0;transform:translateY(30px) scale(.97)}}
.pic{position:relative;height:178px}.pic svg{display:block;width:100%;height:100%}.pic img{position:absolute;right:20px;bottom:-4px;height:140px;width:auto;filter:drop-shadow(0 6px 10px #0006);transform-origin:50% 100%;animation:hop .7s .35s cubic-bezier(.2,1.3,.4,1) both,nod 4.5s 1.2s ease-in-out infinite}
@keyframes hop{from{transform:translateY(70%)}}@keyframes nod{50%{transform:rotate(-2.200deg)}}
.x{position:absolute;z-index:2;top:0;right:0;width:44px;height:44px;border-radius:50%;border:0;color:#fff;background:radial-gradient(#07121cb8 0 15px,transparent 15.500px);cursor:pointer;display:grid;place-items:center}.x svg{width:14px;height:14px}
.in{padding:14px 18px 16px}.eye{display:block;font-size:13px;font-weight:700;color:var(--gold)}h2{margin:2px 0 4px;font-size:21px;line-height:1.35;color:#fff}p{margin:0}.tip{margin-top:12px;padding:10px 12px;border-radius:14px;background:#ffffff14;font-size:14px}
.row{display:flex;flex-wrap:wrap;gap:10px;margin-top:14px}button.go,button.alt{min-height:44px;padding:0 18px;border-radius:14px;font-family:inherit;font-size:15px;font-weight:700;line-height:1.2;cursor:pointer}.go{border:0;background:linear-gradient(135deg,#ffe3a0,#f5b63f);color:#2a1a02;flex:1}.alt{border:1px solid #ffffff40;background:#ffffff14;color:var(--ink)}button:focus-visible{outline:3px solid #ffd98a;outline-offset:2px}
.bar{position:absolute;left:0;bottom:0;height:3px;width:100%;background:var(--gold);transform-origin:0 50%;animation:run 16s linear forwards}.card:hover .bar,.card:focus-within .bar,.card.hold .bar{animation-play-state:paused}@keyframes run{to{transform:scaleX(0)}}
.sun.up{animation:rise 2.4s cubic-bezier(.2,.7,.2,1) both}.sun.down{animation:set 5s ease-in-out both}@keyframes rise{from{transform:translateY(96px)}}@keyframes set{to{transform:translateY(52px)}}.cl{animation:drift 16s ease-in-out infinite alternate}@keyframes drift{to{transform:translateX(-22px)}}
.p{fill:#2a4a72;stroke:#5d86b3;stroke-width:.7;animation:lit .5s calc(1.1s + var(--i)*.09s) both,flow 3.2s calc(3.2s + var(--i)*.13s) ease-in-out infinite}@keyframes lit{from{fill:#1a2636;stroke:#33475f}60%{fill:#ffe9a8}to{fill:#3f78b8}}@keyframes flow{0%,60%,to{fill:#3f78b8}25%{fill:#8fd0f5}}
.b{fill:#ffe9a8;opacity:0;animation:beam 2.6s calc(1s + var(--i)*.21s) ease-in infinite}@keyframes beam{0%{transform:translate(58px,68px);opacity:0}15%{opacity:1}90%{opacity:.9}to{transform:translate(var(--x),var(--y));opacity:0}}
.lit{animation:warm 3s ease-in-out infinite alternate}@keyframes warm{from{opacity:.75}}.s{animation:steam 2.6s ease-in-out infinite}@keyframes steam{0%{opacity:0;transform:translateY(5px)}50%{opacity:.85}to{opacity:0;transform:translateY(-7px)}}
.hh{transform:rotate(30deg);animation:hh 1.800s .7s cubic-bezier(.3,.8,.3,1) both}.mm{animation:mm 1.800s .7s cubic-bezier(.3,.8,.3,1) both}@keyframes hh{from{transform:rotate(-120deg)}}@keyframes mm{from{transform:rotate(-1800deg)}}
.sw{transform-origin:259px 112px;animation:sway 4s ease-in-out infinite alternate}@keyframes sway{from{transform:rotate(-4deg)}to{transform:rotate(4deg)}}.cell{transform-origin:3px 0;animation:cell 4s ease-in-out infinite}@keyframes cell{from{transform:scaleX(.12)}70%,to{transform:none}}
.fly{transform:translate(286px,22px) rotate(-20deg);animation:fly 2.400s .6s cubic-bezier(.3,.6,.3,1) both}@keyframes fly{from{transform:translate(120px,84px) rotate(-38deg);opacity:0}30%{opacity:1}55%{transform:translate(212px,50px) rotate(8deg)}}.t{fill:none;stroke:#2f9e62;stroke-width:3;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:14;animation:tick .4s calc(1.5s + var(--i)*.45s) both}@keyframes tick{from{stroke-dashoffset:14}}
@media(max-width:700px){.card{right:12px;left:12px;width:auto;bottom:calc(78px + env(safe-area-inset-bottom))}.pic{height:138px}.pic img{height:112px;right:14px}h2{font-size:19px}.in{padding:12px 16px 14px}}
@media(max-height:560px){.pic{display:none}.in{padding-right:60px}.card{bottom:12px}}
@media(prefers-reduced-motion:reduce){*,.card{animation:none!important}.bar{display:none}}@media print{.card{display:none}}`;

let host = null, card = null, timer = 0;
const preview = typeof weekPreview === 'string' ? weekPreview : '';
const moment = () => typeof weekMoment === 'function' ? weekMoment() : null;
const today = () => new Date(Date.now() + 288e5).toISOString().slice(0, 10);
const KEY = 'spower:week';
const done = m => { try { return localStorage.getItem(KEY) === today() + m; } catch { return true; } };
const mark = m => { try { localStorage.setItem(KEY, today() + m); } catch {} };
const atHome = () => !document.body.classList.contains('workspace-active') && ['', '#', '#home'].includes(location.hash);
const free = () => { const e = document.activeElement; return !document.hidden && atHome() && root.hasAttribute('data-workshop-ready') && !document.querySelector('dialog[open]') && !document.querySelector('spower-notice-box')?.shadowRoot?.querySelector('dialog[open]') && !/brand-opening-active|ny-wait|ny-playing|bridge-playing|touring|workshop-refreshing/.test(root.className) && !(e?.matches?.('input,textarea,select,[contenteditable=true]') && e.value); };
function close() { if (!card) return; clearTimeout(timer); const c = card; card = null; c.classList.add('bye'); setTimeout(() => { c.remove(); }, calm.matches ? 0 : 330); }
function draw(m) {
  const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; if (tag === 'button') e.type = 'button'; return e; };
  const week = Math.floor((Date.parse(today()) / DAY + 3) / 7), H = HEAD[m], n = m === 'mon' || m === 'off' ? drafts() : 0, tip = m === 'sat' || m === 'mon' ? TIPS[(week * 2 + (m === 'mon' ? 1 : 0)) % TIPS.length] : null;
  const c = make('section', 'card'); c.setAttribute('role', 'status');
  const pic = make('div', 'pic'), cat = new Image(), x = make('button', 'x'), box = make('div', 'in'), row = make('div', 'row'), go = make('button', 'go', say(H[2]));
  pic.innerHTML = picture(m); cat.src = '/festival/joy/mochi.webp'; cat.alt = ''; pic.append(cat);
  x.setAttribute('aria-label', say(['关闭', 'Close', 'Tutup'])); x.innerHTML = '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round"><path d="M4 4l10 10M14 4L4 14"/></svg>'; x.onclick = close; go.onclick = close;
  box.append(make('span', 'eye', say(H[0])), make('h2', '', say(H[1])), make('p', '', say(LINES[m][week % LINES[m].length]))); row.append(go);
  const open = (label, tool) => { const b = make('button', 'alt', say(label)); b.onclick = () => { close(); location.hash = tool; }; row.append(b); };
  if (n) { box.append(make('p', 'tip', say(DRAFT[m](n)))); if (m === 'mon') open(CARRY, 'ag'); } else if (tip) { box.append(make('p', 'tip', say(tip[1]))); open(tip[2], tip[0]); }
  box.append(row); const bar = make('i', 'bar'); bar.addEventListener('animationend', close); c.append(pic, x, box, bar); return c;
}
function show(m) {
  if (!host) { host = document.createElement('spower-week'); host.attachShadow({ mode: 'open' }).append(Object.assign(document.createElement('style'), { textContent: CSS })); document.body.append(host); }
  card?.remove(); card = draw(m); card.dataset.moment = m; host.shadowRoot.append(card); if (!preview) mark(m);
  if (calm.matches) timer = setTimeout(close, 20000);
}
let shown = '', ready = 0;
function look() {
  if (card && !atHome()) return close();
  const m = moment(); if (!m || shown === m || !preview && done(m)) return;
  if (!free()) { ready = 0; return; }
  // Two quiet looks in a row, so it never lands on top of something that is just opening.
  if (++ready < 3) return; shown = m; show(m);
}
const start = () => { setInterval(look, 900); addEventListener('hashchange', look); document.addEventListener('keydown', e => { if (e.key === 'Escape' && card) close(); }); new MutationObserver(() => { if (card) { const m = card.dataset.moment; card.remove(); card = draw(m); card.dataset.moment = m; card.style.animation = 'none'; host.shadowRoot.append(card); } }).observe(root, { attributes: true, attributeFilter: ['data-locale'] }); };
document.body ? start() : document.addEventListener('DOMContentLoaded', start, { once: true });
window.SpowerWeek = { show };
})();
