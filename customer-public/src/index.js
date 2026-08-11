import page from './site-fixed.js';
import logoSvg from './spower-logo.js';

// ===== 维护模式开关：想恢复正常，把下面这个改成 false 就行，其它代码完全不用动 =====
const MAINTENANCE_MODE = false;
const MAINTENANCE_HTML = `<!DOCTYPE html>
<html lang="zh">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0">
<title>系统维护中 · SPOWER SOLAR</title>
<style>
  *{margin:0;padding:0;box-sizing:border-box;}
  body{
    min-height:100vh;
    display:flex;align-items:center;justify-content:center;
    background:radial-gradient(900px 480px at 50% -8%, rgba(200,16,46,.28), transparent 60%), #0d0b14;
    font-family:'Segoe UI',-apple-system,'PingFang SC','Microsoft YaHei',sans-serif;
    color:#f2ecdf;
    padding:24px;
  }
  .card{
    max-width:440px;width:100%;
    background:linear-gradient(170deg,rgba(255,255,255,.06),rgba(255,255,255,.02));
    border:1px solid rgba(255,255,255,.1);
    border-radius:22px;
    padding:44px 32px 36px;
    text-align:center;
    box-shadow:0 20px 60px rgba(0,0,0,.5);
    backdrop-filter:blur(14px);
  }
  .icon{font-size:3rem;line-height:1;margin-bottom:18px;animation:spin 3.5s linear infinite;display:inline-block;}
  @keyframes spin{from{transform:rotate(0deg);}to{transform:rotate(360deg);}}
  h1{font-size:1.3rem;font-weight:800;margin-bottom:10px;
    background:linear-gradient(120deg,#fff,#ffd873);
    -webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;}
  p{font-size:.9rem;color:#b9b3c4;line-height:1.7;margin-bottom:6px;}
  .sub{font-size:.78rem;color:#8b8494;margin-top:18px;}
  .logo{font-size:.72rem;letter-spacing:.15em;color:#e0a92a;font-weight:700;margin-top:26px;text-transform:uppercase;}
  .bar{width:100%;height:3px;border-radius:3px;background:rgba(255,255,255,.08);margin:22px 0 4px;overflow:hidden;position:relative;}
  .bar::after{content:'';position:absolute;left:-40%;top:0;bottom:0;width:40%;
    background:linear-gradient(90deg,transparent,#e0a92a,transparent);animation:load 1.6s ease-in-out infinite;}
  @keyframes load{0%{left:-40%;}100%{left:100%;}}
</style>
</head>
<body>
  <div class="card">
    <div class="icon">⚙️</div>
    <h1>系统维护中</h1>
    <p>我们正在对系统进行升级维护，</p>
    <p>暂时无法访问，请稍后再回来看看。</p>
    <div class="bar"></div>
    <p class="sub">如有紧急事项，请直接联系团队处理。</p>
    <div class="logo">SPOWER SOLAR</div>
  </div>
</body>
</html>`;
function maintenanceResponse() {
  return new Response(MAINTENANCE_HTML, {
    status: 503,
    headers: { 'content-type': 'text/html; charset=UTF-8', 'Retry-After': '3600', 'Cache-Control': 'no-store' },
  });
}
// ===== 维护模式开关结束，下面是原本的代码，完全没动 =====

// This hostname accidentally served the internal PWA before.  Some visitors
// may still have that PWA's root-scoped service worker.  Serve a one-time
// self-removing worker so their next visit returns to the customer website.
const LEGACY_SERVICE_WORKER_CLEANUP = `
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil((async () => {
  await self.registration.unregister();
  const keys = await caches.keys();
  await Promise.all(keys.map(key => caches.delete(key)));
  const windows = await self.clients.matchAll({ type: 'window' });
  await Promise.all(windows.map(client => client.navigate(client.url)));
})()));
`;

const sunshine = {
  'Johor Bahru': 3, Kedah: 3.7, Penang: 3.5, Perak: 3.3,
  'Kuala Lumpur': 3.2, Sarawak: 3.5, Perlis: 3.7, Selangor: 3.2,
  Melaka: 3.2, 'Negeri Sembilan': 3.2, Pahang: 3.2, Kelantan: 3.2,
  Terengganu: 3.2, Sabah: 3.2,
};
const curves = {
  3: [3, 11, 20, 42, 72, 55, 35, 28, 18, 12, 5, 1],
  3.2: [3, 13, 23, 47, 75, 57, 37, 30, 19, 13, 6, 1],
  3.3: [4, 14, 25, 50, 75, 58, 38, 31, 20, 14, 7, 1],
  3.5: [5, 16, 28, 54, 77, 59, 39, 32, 21, 15, 8, 1],
  3.7: [6, 18, 31, 57, 77, 60, 40, 33, 22, 16, 9, 1],
};
const requests = new Map();

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=UTF-8', 'cache-control': 'no-store', 'X-Content-Type-Options': 'nosniff' },
  });
}

function allowed(request) {
  const key = request.headers.get('CF-Connecting-IP') || 'anonymous';
  const now = Date.now();
  const recent = (requests.get(key) || []).filter((time) => now - time < 60_000);
  if (recent.length >= 45) return false;
  recent.push(now);
  requests.set(key, recent);
  return true;
}

function number(value, fallback, min, max) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= min && parsed <= max ? parsed : fallback;
}

function assess(body) {
  const bill = number(body.bill, 600, 1, 20_000);
  const sun = sunshine[body.state] || 3.2;
  const day = number(body.day, 30, 10, 60) / 100;
  const afa = number(body.afa, 0.038, 0, 1);
  const phase = body.phase === 'three' ? 'three' : 'single';
  const rateFor = (energy) => {
    const base = ((energy + 0.0455 + 0.1285) * 1.016) + afa;
    const raw = bill / base;
    return (1500 * base + (raw - 1500) * base * 1.08) / raw;
  };
  const low = rateFor(0.2703);
  const usage = bill / (bill / low <= 1500 ? low : rateFor(0.3703));
  const minimumPanels = phase === 'three' ? 12 : 8;
  const auto = Math.max(minimumPanels, Math.ceil((usage / 30 / sun) / 0.655));
  const p = Math.round(number(body.panel, auto, 1, 80));
  const hourly = curves[sun].map((value) => (value / 100) * p * 0.655);
  const daytimeUse = usage * day / 30 / 12;
  const nighttimeUse = usage * (1 - day) / 30 / 12;
  const generatedDaily = hourly.reduce((sum, value) => sum + value, 0);
  const surplus = hourly.map((value) => value - daytimeUse).filter((value) => value > 0).reduce((sum, value) => sum + value, 0);
  const selfUse = generatedDaily - surplus;
  const batteryNeed = Math.abs(hourly.map((value) => value - daytimeUse).concat(Array(12).fill(-nighttimeUse)).filter((value) => value < 0).reduce((sum, value) => sum + value, 0));
  const recommendedBattery = auto >= 25 || day >= 0.5 ? 2 : 1;
  const b = Math.round(number(body.battery, recommendedBattery, 0, 2));
  const usable = b * 14.4;
  const offset = Math.min(usable, surplus);
  const exported = Math.max(0, generatedDaily - selfUse - offset);
  const rate = usage <= 1500 ? low : rateFor(0.3703);
  const save = Math.min(bill, (selfUse + offset) * 30 * rate + exported * 0.3703 * 30);
  const ratio = generatedDaily * 30 / usage;
  let band = p * 0.655 <= 6.5 ? 1 : p * 0.655 <= 12 ? 2 : p * 0.655 <= 18 ? 3 : 4;
  if (b >= 2 && band < 4) band += 1;
  return {
    bill: Math.round(bill), sun, p, b, auto,
    kwp: Math.round(p * 0.655 * 100) / 100,
    gen: Math.round(generatedDaily * 30), save: Math.round(save), after: Math.round(Math.max(0, bill - save)),
    valid: usable <= surplus && surplus <= batteryNeed,
    grade: ratio >= 0.75 && ratio <= 1.08 ? 'A' : 'B', band,
  };
}

export default {
  async fetch(request) {
    if (MAINTENANCE_MODE) return maintenanceResponse();
    const url = new URL(request.url);
    if (url.pathname === '/sw.js') {
      return new Response(LEGACY_SERVICE_WORKER_CLEANUP, {
        headers: {
          'content-type': 'application/javascript; charset=UTF-8',
          'cache-control': 'no-store, max-age=0',
          'service-worker-allowed': '/',
          'X-Content-Type-Options': 'nosniff',
        },
      });
    }
    // Keep the public site's identity self-contained.  The former GitHub URL
    // became unavailable when the internal repository was made private.
    if (url.pathname === '/spower-logo.svg') {
      return new Response(logoSvg, {
        headers: {
          'content-type': 'image/svg+xml; charset=UTF-8',
          'cache-control': 'public, max-age=86400',
          'X-Content-Type-Options': 'nosniff',
        },
      });
    }
    if (url.pathname === '/api/assess') {
      if (request.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);
      if (!allowed(request)) return json({ error: 'too_many_requests' }, 429);
      try { return json(assess(await request.json())); } catch { return json({ error: 'invalid_request' }, 400); }
    }
    if (url.pathname !== '/' && url.pathname !== '/index.html') return new Response('Not found', { status: 404 });
    return new Response(page, { headers: { 'content-type': 'text/html; charset=UTF-8', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin', 'Cache-Control': 'no-store, max-age=0' } });
  },
};
