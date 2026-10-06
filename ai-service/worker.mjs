import { QuotaStore, dayWindow, classifyCloudflareError } from './quota.mjs';
import { createQuotaControl } from './control-api.mjs';
import { firebaseAuthenticator } from './firebase-auth.mjs';
import { readJSON, reply } from './io.mjs';
import { handleVisits, RETENTION } from './visits.mjs';
import { handleMaintenance } from './maintenance.mjs';
import { MODEL, RESERVED_UNITS, MAX_OUTPUT_TOKENS, RESPONSE_FORMAT, reviewInput, reviewPrompt, reviewOutput, providerError } from './review.mjs';
import { EXTRACT_UNITS, EXTRACT_TOKENS, EXTRACT_FORMAT, extractInput, extractPrompt, extractOutput } from './extract.mjs';

export function quotaConfig(env) {
  return { freePlanConfirmed: env.FREE_PLAN_CONFIRMED === 'true' && env.AI_ENABLED === 'true',
    dailyUnits: Number(env.DAILY_UNITS), dailyRequests: Number(env.DAILY_REQUESTS), minimumRequestUnits: RESERVED_UNITS,
    clientPerMinute: Number(env.CLIENT_PER_MINUTE), clientPerDay: Number(env.CLIENT_PER_DAY) };
}

async function digest(secret, value) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const signed = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(value));
  return Array.from(new Uint8Array(signed), byte => byte.toString(16).padStart(2, '0')).join('');
}

// Dependency injection is confined to tests. The deployed entrypoint uses live auth.
export function createGateway({ authenticate, now = Date.now } = {}) {
  return async function handle(request, env) {
    const origin = request.headers.get('origin');
    const allowed = String(env.ALLOWED_ORIGINS || '').split(',').includes(origin);
    const respond = response => {
      if (allowed) { response.headers.set('Access-Control-Allow-Origin', origin); response.headers.set('Vary', 'Origin'); }
      return response;
    };
    if (request.method === 'OPTIONS') return allowed ? new Response(null, { status: 204, headers: {
      'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Methods': 'GET,POST,PUT,OPTIONS',
      'Access-Control-Allow-Headers': 'Authorization,Content-Type,Idempotency-Key', 'Vary': 'Origin', 'Cache-Control': 'no-store',
    } }) : reply({ error: 'forbidden_origin' }, 403);
    try {
      const path = new URL(request.url).pathname;
      const auth = authenticate || firebaseAuthenticator({ projectId: env.FIREBASE_PROJECT, webApiKey: env.FIREBASE_WEB_API_KEY });
      if(path==='/api/site/maintenance'||path==='/api/site/admin/maintenance')
        return respond(await handleMaintenance(request,{env,allowed,authenticate:auth,now}));
      if (path === '/api/site/visit' || path === '/api/site/admin/visits')
        return respond(await handleVisits(request,{env,allowed,authenticate:auth,now}));
      const extraction=path==='/api/ai/extract';
      if (path !== '/api/ai/review' && !extraction) {
        if (request.method === 'PUT' && !allowed) return reply({ error: 'forbidden_origin' }, 403);
        return respond(await createQuotaControl({ db: env.DB, config: quotaConfig(env), authenticate: auth,
          allowedOrigin: allowed ? origin : null, now })(request));
      }
      if (request.method !== 'POST') return respond(reply({ error: 'method_not_allowed' }, 405));
      if (!allowed) return reply({ error: 'forbidden_origin' }, 403);
      if (!env.CLIENT_HASH_SECRET || env.CLIENT_HASH_SECRET.length < 32 || !env.AI) return respond(reply({ state: 'unconfigured' }, 503));
      const ip = request.headers.get('CF-Connecting-IP');
      if (!ip || ip.length > 64) return respond(reply({ state: 'unavailable' }, 503));
      const id = request.headers.get('Idempotency-Key');
      if (!id || !/^[a-f0-9-]{36}$/i.test(id)) return respond(reply({ error: 'request_id_required' }, 400));
      let body, equipment;
      try {
        if (request.headers.get('content-type')?.split(';')[0] !== 'application/json') throw new TypeError();
        body = await readJSON(request.body, extraction?16000:4096);
        if (!body || body.consent !== true || !['zh','en'].includes(body.language) ||
          Object.keys(body).sort().join(',') !== (extraction?'consent,language,text':'consent,equipment,language')) throw new TypeError();
        equipment = extraction?extractInput(body.text):reviewInput(body.equipment);
      } catch { return respond(reply({ error: 'invalid_input_or_consent' }, 400)); }
      const identity = await auth(request);
      if (request.headers.has('authorization') && !identity) return respond(reply({ state: 'login_required' }, 401));
      const timestamp = now(), day = dayWindow(timestamp).day;
      // Always throttle the trusted edge IP, even when authenticated; rotating
      // accounts or invented browser IDs cannot reset the client's daily limit.
      const clientKey = await digest(env.CLIENT_HASH_SECRET, day + ':' + ip);
      const requestKey = await digest(env.CLIENT_HASH_SECRET, day + ':' + clientKey + ':' + id);
      const store = new QuotaStore(env.DB, {...quotaConfig(env),extraction,minimumRequestUnits:extraction?EXTRACT_UNITS:RESERVED_UNITS});
      const reservation = await store.reserve({ requestKey, clientKey, feature: extraction?'ag_extract':'ag_review', units: extraction?EXTRACT_UNITS:RESERVED_UNITS,
        verifiedStaff: identity?.active === true, now: timestamp });
      if (!reservation.allowed) return respond(reply({ ...reservation, manualToolsAvailable: true }, reservation.state === 'login_required' ? 401 : 429));
      let timer;
      try {
        const result = await Promise.race([
          env.AI.run(MODEL, { messages: extraction?extractPrompt(equipment):reviewPrompt(equipment, body.language), max_tokens: extraction?EXTRACT_TOKENS:MAX_OUTPUT_TOKENS, temperature: 0.1, response_format: extraction?EXTRACT_FORMAT:RESPONSE_FORMAT }),
          new Promise((_, reject) => { timer = setTimeout(() => reject({ code: 3007, status: 408 }), 25000); }),
        ]);
        const reviewed = extraction?extractOutput(result,equipment):reviewOutput(result, equipment);
        await store.finish({ ...reservation, success: true, now: now() });
        return respond(reply({ ...reviewed, provider: 'cloudflare' }));
      } catch (error) {
        // Never log or return provider exception text, which may contain input.
        const safeError = providerError(error);
        await store.finish({ ...reservation, success: false, error: safeError, now: now() });
        const outputReasons=['Output too long','Invalid output','Unsupported extraction','Inferred inverter type','Unevidenced value','Explicit capacity required','Explicit quantity required'];
        const outputReason=extraction?outputReasons.indexOf(error?.message):-1;
        return respond(reply({ state: classifyCloudflareError(safeError), manualToolsAvailable: true,
          ...(outputReason>=0?{supportCode:'extract_output_'+outputReason}:{}) }, 503));
      } finally { clearTimeout(timer); }
    } catch { return respond(reply({ state: 'unavailable', manualToolsAvailable: true }, 503)); }
  };
}

export default {
  fetch: createGateway(),
  async scheduled(_event, env, ctx) {
    ctx.waitUntil(new QuotaStore(env.DB, quotaConfig(env)).prune());
    ctx.waitUntil(env.DB.prepare('DELETE FROM site_visits WHERE created_at<?').bind(Date.now()-RETENTION).run());
  },
};
