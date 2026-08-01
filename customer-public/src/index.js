const ORIGIN = 'https://utarasolar.github.io/solar/';
const ALLOWED = new Set(['spower-customer-advisor.html', 'spower-logo.svg']);

export default {
  async fetch(request) {
    const url = new URL(request.url);
    const path = url.pathname === '/' ? 'spower-customer-advisor.html' : url.pathname.slice(1);

    // Public site has an intentionally tiny surface: calculator + logo only.
    if (path.startsWith('api/') || !ALLOWED.has(path)) {
      return new Response('Not found', { status: 404 });
    }

    const source = new URL(path, ORIGIN);
    source.search = url.search;
    const upstream = await fetch(source, { cf: { cacheTtl: 300, cacheEverything: true } });
    const headers = new Headers(upstream.headers);
    headers.set('X-Content-Type-Options', 'nosniff');
    headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
    headers.set('Cache-Control', 'public, max-age=300');
    return new Response(upstream.body, { status: upstream.status, headers });
  }
};
