import { QuotaStore } from './quota.mjs';
import { EXTRACT_UNITS } from './extract.mjs';

function json(value, status = 200) {
  return Response.json(value, { status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });
}

async function smallJSON(request) {
  if (request.headers.get('content-type')?.split(';')[0] !== 'application/json') throw new TypeError('JSON required');
  const reader = request.body?.getReader();
  if (!reader) throw new TypeError('Missing body');
  const parts = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 2048) { await reader.cancel(); throw new TypeError('Body too large'); }
      parts.push(value);
    }
  } finally { reader.releaseLock(); }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const part of parts) { bytes.set(part, offset); offset += part.byteLength; }
  return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
}

/** authenticate MUST verify the token and live role
 * server-side; it must never trust claims sent in the request body or UI flags.
 * Missing verification fails closed for admin routes. No inference route here.
 */
export function createQuotaControl({ db, config, authenticate = async () => null, allowedOrigin, now = Date.now }) {
  return async function handle(request) {
    const path = new URL(request.url).pathname;
    if (!['/api/ai/status', '/api/ai/admin/usage', '/api/ai/admin/policy'].includes(path)) return json({ error: 'not_found' }, 404);
    if ((path.endsWith('/policy') && request.method !== 'PUT') || (!path.endsWith('/policy') && request.method !== 'GET')) return json({ error: 'method_not_allowed' }, 405);
    try {
      const identity = await authenticate(request);
      const verifiedStaff = identity?.active === true;
      const store = new QuotaStore(db, config);
      if (path === '/api/ai/status') {
        const extraction=new URL(request.url).searchParams.get('feature')==='ag_extract';
        const statusStore=extraction?new QuotaStore(db,{...config,extraction:true,minimumRequestUnits:EXTRACT_UNITS}):store;
        return json(await statusStore.publicStatus({ now: now(), verifiedStaff }));
      }
      if (!verifiedStaff || identity.superAdmin !== true) return json({ error: 'forbidden' }, 403);
      if (path === '/api/ai/admin/usage') return json(await store.adminStats(now()));
      if (!allowedOrigin || request.headers.get('origin') !== allowedOrigin) return json({ error: 'forbidden_origin' }, 403);
      let policy;
      try {
        policy = await smallJSON(request);
        if (!policy || Array.isArray(policy) || !['paused,requireLogin','extractEnabled,paused,requireLogin'].includes(Object.keys(policy).sort().join(',')) ||
          typeof policy.paused !== 'boolean' || typeof policy.requireLogin !== 'boolean'||(policy.extractEnabled!==undefined&&typeof policy.extractEnabled!=='boolean')) throw new TypeError('Invalid policy');
      } catch { return json({ error: 'invalid_policy' }, 400); }
      await store.setPolicy(policy, identity.uid, now());
      return json(await store.adminStats(now()));
    } catch (error) {
      // No exception text: auth/provider errors can embed tokens or source material.
      const supportCode=/^(identity|role)_(transport|payload|http_[1-5][0-9]{2})$/.test(error?.supportCode||'') ? error.supportCode : 'control_unavailable';
      return json({ error: 'unavailable', supportCode, manualToolsAvailable: true }, 503);
    }
  };
}
