/* SPOWER team return, 26–27 October 2026 (Asia/Kuala_Lumpur).
   Presentation only. No business events, dependencies, network or tracking. */
(() => {
  'use strict';
  const START = Date.parse('2026-10-26T00:00:00+08:00');
  const END = Date.parse('2026-10-28T00:00:00+08:00');
  const KEY = 'spower:team-return:20261026';
  if (window.__spowerTeamReturn) return;
  window.__spowerTeamReturn = true;
  // Cosmetic review mode only; this does not grant account or data permissions.
  const preview = new URLSearchParams(location.search).get('teamPreview') === '1';
  const eligible = () => {
    if (preview) return true;
    try { return Date.now() >= START && Date.now() < END && !localStorage.getItem(KEY); }
    catch { return false; } // If persistence is blocked, stay quiet on repeat visits.
  };
  if (!eligible()) return;
  function boot() {
    let attempts = 0;
    function show() {
      if (!eligible() || document.visibilityState !== 'visible') return;
      if (document.querySelector('dialog[open],[aria-modal="true"]') || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '')) return;
      const width = Math.min(440, innerWidth - 24), height = 96;
      if (width < 260 || innerHeight < 350) return;
      const controls = [...document.querySelectorAll('button,input,select,textarea,a,[role="button"],iframe')]
        .filter(el => el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden')
        .map(el => el.getBoundingClientRect());
      const header = document.querySelector('header');
      const top = Math.max(16, Math.min(160, (header?.getBoundingClientRect().bottom || 0) + 12));
      const candidates = [top, top + 106, 16];
      const left = innerWidth - width - 12;
      const y = candidates.find(y => y + height < innerHeight - 24 && !controls.some(r => r.width && r.height && r.left < left + width && r.right > left && r.top < y + height && r.bottom > y));
      if (y === undefined) { if (++attempts < 5) setTimeout(show, 1500); return; }
      if (!eligible()) return;
      if (!preview) { try { localStorage.setItem(KEY, 'seen'); } catch { return; } }
      const host = document.createElement('div');
      host.id = 'spower-team-return';
      host.style.cssText = `position:fixed;z-index:9999;pointer-events:none;right:12px;top:${y}px;width:${width}px;height:96px;`;
      const root = host.attachShadow({mode:'closed'});
      root.innerHTML = `<style>
        :host{all:initial}*{box-sizing:border-box}.card{position:relative;display:flex;align-items:center;gap:12px;height:96px;padding:12px 38px 12px 12px;overflow:hidden;border:1px solid #72d9ec88;border-radius:20px;background:linear-gradient(115deg,#fffcf4 0%,#f1fbff 76%,#dff9ff 100%);color:#112e43;box-shadow:0 12px 38px #0b4c6d25,0 0 0 3px #ffffff55;font-family:system-ui,-apple-system,'Segoe UI',sans-serif;animation:arrive .65s cubic-bezier(.16,1,.3,1) both}
        .card::before{content:'';position:absolute;inset:0;transform:translateX(-130%) skewX(-22deg);background:linear-gradient(90deg,transparent,#fff 50%,transparent);animation:sweep .85s .5s both;opacity:.8}.card::after{content:'';position:absolute;bottom:0;left:0;height:3px;width:100%;transform-origin:left;background:linear-gradient(90deg,#17bde0,#579aff,#efbe59);animation:timer 6s linear both}
        .copy{position:relative;min-width:0}.tag{display:block;color:#247e98;font-size:9px;font-weight:800;letter-spacing:1.8px;margin-bottom:5px}strong{display:block;font-size:17px;line-height:1.4;letter-spacing:.2px}p{font-size:12px;line-height:1.5;margin:4px 0 0;color:#526878}.cat{flex:0 0 66px;width:66px;height:70px;overflow:visible;animation:peek .8s .12s both}.paw{transform-origin:66px 48px;animation:wave 1s 1s 2}.glint{transform-origin:35px 31px;animation:glint .6s 1.1s both}.spark{position:absolute;color:#dba52d;font-size:15px;right:36px;top:10px;animation:glint .8s .9s both}
        button{pointer-events:auto;position:absolute;right:2px;top:2px;width:38px;height:38px;border:0;border-radius:12px;background:transparent;color:#54758b;font:24px/1 system-ui;cursor:pointer}button:focus-visible{outline:2px solid #177baf;outline-offset:-5px}.out{animation:leave .35s ease-in both}
        @keyframes arrive{from{opacity:0;transform:translateY(-16px) scale(.95)}to{opacity:1;transform:none}}@keyframes peek{from{transform:translateY(42px) rotate(-15deg)}to{transform:none}}@keyframes wave{0%,100%{transform:rotate(0)}30%{transform:rotate(-24deg)}65%{transform:rotate(15deg)}}@keyframes sweep{to{transform:translateX(130%) skewX(-22deg)}}@keyframes glint{0%,100%{opacity:0;transform:scale(.3)}50%{opacity:1;transform:scale(1.2)}}@keyframes timer{to{transform:scaleX(0)}}@keyframes leave{to{opacity:0;transform:translateY(-10px) scale(.98)}}
        @media(max-width:380px){.card{gap:8px;padding-left:8px}strong{font-size:15px}p{font-size:11px}.cat{flex-basis:54px;width:54px}.tag{font-size:8px;letter-spacing:1px}}
        @media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important}}@media print{.card{display:none!important}}
      </style><div class="card" role="status" aria-live="polite"><svg class="cat" viewBox="0 0 80 80" aria-hidden="true"><ellipse cx="38" cy="72" rx="26" ry="4" fill="#5bc7dd" opacity=".2"/><path d="M19 65Q16 45 25 42L52 42Q62 46 59 68" fill="#efbd79"/><path d="M15 28L13 7L32 18M46 18L65 7L63 29" fill="#f2c68e" stroke="#a56e42" stroke-width="2"/><path d="M17 18L17 12L25 19M54 19L61 12L60 23" fill="#efa6a7"/><ellipse cx="39" cy="33" rx="27" ry="24" fill="#f6d39e"/><path d="M35 12L38 21M45 13L44 21" stroke="#cc935c" stroke-width="3" stroke-linecap="round"/><g fill="#122c44" stroke="#122c44" stroke-width="2"><path d="M15 27H35L33 38Q22 43 17 34Z"/><path d="M43 27H63L61 35Q55 43 45 38Z"/><path d="M35 29Q39 26 43 29" fill="none"/></g><path d="M22 29L27 35M49 29L54 35" stroke="#5fe3ef" stroke-width="2" opacity=".8"/><path d="M36 43L40 46L44 43M40 46Q34 53 29 48M40 46Q46 53 50 48" fill="none" stroke="#965e48" stroke-width="2" stroke-linecap="round"/><path d="M25 58L40 65L54 57" fill="none" stroke="#28a9c8" stroke-width="6"/><g class="paw"><ellipse cx="66" cy="47" rx="9" ry="12" fill="#f6d39e" stroke="#cc935c"/><ellipse cx="66" cy="49" rx="4" ry="5" fill="#edaaaa"/><circle cx="62" cy="41" r="1.5" fill="#edaaaa"/><circle cx="68" cy="40" r="1.5" fill="#edaaaa"/></g><path class="glint" d="M33 23L35 29L41 31L35 33L33 39L31 33L25 31L31 29Z" fill="white"/></svg><div class="copy"><span class="tag">SPOWER · BACK TOGETHER</span><strong>团建收工，默契继续 🏝️</strong><p>人回来了，灵魂还在 Langkawi 😎</p></div><span class="spark" aria-hidden="true">✦</span><button type="button" aria-label="关闭团建欢迎 / Dismiss welcome">×</button></div>`;
      const card = root.querySelector('.card');
      let closed = false, timeout, expiry;
      function dismiss() {
        if (closed) return;
        closed = true; clearTimeout(timeout); clearTimeout(expiry);
        window.removeEventListener('scroll', dismiss); window.removeEventListener('resize', dismiss);
        window.removeEventListener('storage', sync); document.removeEventListener('visibilitychange', hidden);
        document.removeEventListener('focusin', dismiss); window.removeEventListener('beforeprint', dismiss);
        // Do not strand keyboard focus inside a disappearing shadow tree.
        if (root.activeElement) { const target = document.querySelector('main'); if (target) { const old = target.getAttribute('tabindex'); target.setAttribute('tabindex','-1'); target.focus({preventScroll:true}); if (old === null) target.removeAttribute('tabindex'); else target.setAttribute('tabindex',old); } }
        card.classList.add('out'); setTimeout(() => host.remove(), 350);
      }
      function sync(e) { if (!preview && e.key === KEY) dismiss(); }
      function hidden() { if (document.visibilityState !== 'visible') dismiss(); }
      root.querySelector('button').addEventListener('click', dismiss);
      document.body.append(host);
      window.addEventListener('scroll', dismiss, {passive:true,once:true}); window.addEventListener('resize', dismiss, {once:true});
      window.addEventListener('storage', sync); document.addEventListener('visibilitychange', hidden);
      document.addEventListener('focusin', dismiss); window.addEventListener('beforeprint', dismiss, {once:true});
      timeout = setTimeout(dismiss, 6000);
      if (!preview) expiry = setTimeout(dismiss, Math.max(0, END - Date.now()));
    }
    setTimeout(show, 1000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, {once:true}); else boot();
})();
