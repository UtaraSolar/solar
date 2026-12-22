(() => {
  if (window.betaSeason) return;
  const root = document.documentElement;
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const sessionKey = 'spower-brand-opening-v5';
  let alreadySeen = false;
  try { sessionStorage.removeItem('festival-replay'); alreadySeen = sessionStorage.getItem(sessionKey) === '1' && new URLSearchParams(location.search).get('previewSeason') !== 'original'; } catch {}
  const returning = performance.getEntriesByType('navigation')[0]?.type === 'back_forward';
  if (new URLSearchParams(location.search).get('embed')==='1' || alreadySeen || returning || location.hash || preference.matches || document.hidden) return;

  let stage, skip, parser, siblings, exitTimer, handoffTimer, handoffStarted = false, finished = false;
  const blocked = new Set();
  const events = new AbortController();
  const reducedDuringIntro = () => { if (preference.matches) finish(); };
  const watchdog = setTimeout(finish, 5400);
  root.classList.add('brand-opening-active');

  function unlock() {
    siblings?.disconnect();
    for (const node of blocked) node.inert = false;
    blocked.clear();
  }

  function focusPage() {
    if (!stage?.contains(document.activeElement)) return;
    const heading = Array.from(document.querySelectorAll('main h1')).find(node => node.checkVisibility ? node.checkVisibility() : node.offsetWidth > 0);
    if (!heading) return;
    if (!heading.hasAttribute('tabindex')) heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }

  function finish() {
    if (finished) return;
    finished = true;
    clearTimeout(watchdog);
    clearTimeout(handoffTimer);
    clearTimeout(exitTimer);
    parser?.disconnect();
    events.abort();
    unlock();
    focusPage();
    root.classList.remove('brand-opening-active');
    stage?.remove();
    try { sessionStorage.setItem(sessionKey, '1'); } catch {}
  }

  function arrive() {
    if (finished || handoffStarted) return;
    handoffStarted = true;
    unlock();
    focusPage();
    stage.setAttribute('aria-hidden', 'true');
    stage.inert = true;
    stage.classList.add('opening-leaving');
    if (!preference.matches) animateWorkspace();
    exitTimer = setTimeout(finish, 700);
  }

  function animateWorkspace() {
    const candidates = [...document.querySelectorAll('main .hero, main [data-opening-arrive], main .grid .card')];
    const nodes = candidates.filter(node => !candidates.some(parent => parent !== node && parent.contains(node)));
    if (!nodes.length || !Element.prototype.animate) return;
    const pending = new Set(nodes);
    let observer;
    function stop() {
      observer?.disconnect();
      preference.removeEventListener('change', stop);
      window.removeEventListener('pagehide', stop);
    }
    function enter(node, delay) {
      if (!pending.delete(node)) return;
      observer?.unobserve(node);
      node.animate([
        { opacity: 0.48, translate: '0 12px' }, { opacity: 1, translate: '0 0' }
      ], { duration: 520, delay, easing: 'cubic-bezier(.16,.84,.28,1)', fill: 'backwards' });
      if (!pending.size) stop();
    }
    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(entries => {
        let order = 0;
        for (const item of entries) if (item.isIntersecting) enter(item.target, Math.min(order++ * 45, 135));
      });
      preference.addEventListener('change', stop);
      window.addEventListener('pagehide', stop, { once: true });
    }
    let visible = 0;
    for (const node of nodes) {
      const box = node.getBoundingClientRect();
      if (box.height && box.top < innerHeight && box.bottom > 0) enter(node, 135 + Math.min(visible++ * 55, 220));
      else if (observer) observer.observe(node);
    }
  }

  function block(node) {
    if (!(node instanceof HTMLElement) || node === stage || node.inert || /^(SCRIPT|STYLE|LINK)$/.test(node.tagName)) return;
    blocked.add(node);
    node.inert = true;
  }

  function startWhenParsed() {
    const candidate = document.querySelector('.brand-opening');
    const button = candidate?.querySelector('.opening-skip');
    if (!button || finished) return;
    parser.disconnect();
    stage = candidate;
    skip = button;
    const lang = document.documentElement.lang.slice(0, 2);
    const word = (zh, en, ms) => lang === 'ms' ? ms : lang === 'en' ? en : zh;
    stage.setAttribute('aria-label', word('SPOWER 工具中心开场', 'SPOWER Tools Centre intro', 'Pembukaan Pusat Alat SPOWER'));
    skip.textContent = word('跳过', 'Skip', 'Langkau');
    const caption = stage.querySelector('.opening-caption');
    if (caption) caption.textContent = word('销售工具中心', 'SALES TOOLS', 'ALAT JUALAN');
    const mark = stage.querySelector('.opening-mark');
    const logo = mark?.querySelector('img');
    if (logo) {
      const fallback = document.createElement('strong');
      fallback.className = 'opening-wordmark';
      fallback.textContent = 'SPOWER';
      mark.insertBefore(fallback, logo);
      function showLogo() { if (logo.naturalWidth) mark.classList.add('opening-image-ready'); }
      logo.addEventListener('load', showLogo, { signal: events.signal });
      showLogo();
    }
    Array.from(document.body.children).forEach(block);
    siblings = new MutationObserver(changes => {
      for (const change of changes) change.addedNodes.forEach(block);
    });
    siblings.observe(document.body, { childList: true });
    skip.addEventListener('click', finish, { signal: events.signal });
    stage.classList.add('opening-running');
    const story = window.SpowerOpening?.play(stage, { theme: 'original' });
    handoffTimer = setTimeout(arrive, story ? story.end : 1810);
  }

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') { finish(); return; }
    if (event.key === 'Tab' && !handoffStarted && skip) {
      event.preventDefault();
      skip.focus({ preventScroll: true });
    }
  }, { signal: events.signal });
  window.addEventListener('pagehide', finish, { signal: events.signal });
  window.addEventListener('hashchange', finish, { signal: events.signal });
  preference.addEventListener('change', reducedDuringIntro, { signal: events.signal });
  document.addEventListener('visibilitychange', () => { if (document.hidden) finish(); }, { signal: events.signal });
  parser = new MutationObserver(startWhenParsed);
  parser.observe(root, { childList: true, subtree: true });
  startWhenParsed();
})();
