/* Announcement service, second version. Same database and tables as the first one.
   Each notice is saved, published and withdrawn by itself; one row still holds the whole published set, so every change is one step
   in announcement_history and the previous set can be put back. Drafts live in draft_json, marked v2. */
import { firebaseAuthenticator } from './firebase-auth.mjs';
import { readJSON } from './io.mjs';
import { emptyConfig, levelOf, publicV1, publicView, readNotice, statusOf, tools } from './domain.mjs';
import { calendar, calendarSources } from './calendar.mjs';
const origins = env => String(env.ADMIN_ORIGINS || '').split(',').map(x => x.trim()).filter(Boolean);
const fail = (code, status = 400) => Object.assign(Error(code), { code, status });
const load = env => env.DB.prepare('SELECT * FROM announcement_state WHERE id=1').first();
const drafts = s => { const d = JSON.parse(s.draft_json); return d.v2 ? d.announcements : []; };

/** Applies one change to the newest published set. If someone else published in between, it is applied again to theirs. */
async function commit(env, actor, time, action, change) {
  for (let i = 0; i < 4; i++) {
    const s = await load(env), c = { ...emptyConfig(), ...JSON.parse(s.published_json) }, v = s.published_version, note = change(c) || '', json = JSON.stringify(c);
    const r = await env.DB.batch([
      env.DB.prepare('INSERT INTO announcement_history(version,config,created_at,actor_uid,action) SELECT published_version+1,?,?,?,? FROM announcement_state WHERE id=1 AND published_version=?').bind(json, time, actor, (action + '|' + note).slice(0, 160), v),
      env.DB.prepare('UPDATE announcement_state SET published_json=?,published_version=published_version+1,updated_at=? WHERE id=1 AND published_version=?').bind(json, time, v)]);
    if (r[1].meta.changes === 1) return v + 1;
  }
  throw fail('busy', 409);
}
async function keepDraft(env, time, change) {
  for (let i = 0; i < 4; i++) {
    const s = await load(env), list = change(drafts(s));
    const r = await env.DB.prepare('UPDATE announcement_state SET draft_json=?,draft_revision=draft_revision+1,updated_at=? WHERE id=1 AND draft_revision=?').bind(JSON.stringify({ v2: true, announcements: list }), time, s.draft_revision).run();
    if (r.meta.changes === 1) return;
  }
  throw fail('busy', 409);
}
const others = (list, id) => list.filter(n => n.id !== id);
const stamp = n => n?.updatedAt || (n ? 'r' + n.revision : null);

export async function handle(request, env, authenticate, now = Date.now) {
  const u = new URL(request.url), origin = request.headers.get('origin'), admin = /^\/v\d\/admin\//.test(u.pathname), allowed = origins(env).includes(origin);
  const headers = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', Vary: 'Origin', ...(admin ? allowed ? { 'Access-Control-Allow-Origin': origin } : {} : { 'Access-Control-Allow-Origin': '*' }) };
  const reply = (d, status = 200) => Response.json(d, { status, headers });
  try {
    if (admin && !allowed) return reply({ error: 'origin_denied' }, 403);
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...headers, 'Access-Control-Allow-Headers': 'Authorization, Content-Type', 'Access-Control-Allow-Methods': admin ? 'GET, POST, OPTIONS' : 'GET, OPTIONS' } });
    const at = now(), time = new Date(at).toISOString();
    if (!admin) {
      if (request.method !== 'GET' || !['/v1/public', '/v2/public'].includes(u.pathname)) return reply({ error: 'not_found' }, 404);
      const tool = u.searchParams.get('tool') || 'centre'; if (!tools.includes(tool)) return reply({ error: 'invalid_tool' }, 400);
      const s = await env.DB.prepare('SELECT published_version,published_json FROM announcement_state WHERE id=1').first(); if (!s) return reply({ error: 'not_initialized' }, 503);
      const c = JSON.parse(s.published_json), head = { version: s.published_version, serverTime: time };
      return reply(u.pathname === '/v1/public' ? { schemaVersion: 1, ...head, notices: publicV1(c, tool, at) } : { schemaVersion: 2, ...head, ...publicView(c, at) });
    }
    const user = await authenticate(request); if (!user) return reply({ error: 'sign_in_required' }, 401); if (!user.superAdmin) return reply({ error: 'admin_required' }, 403);
    // The first console saved every notice at once and dropped Malay. It must not write here again.
    if (!u.pathname.startsWith('/v2/')) return reply({ error: 'console_updated' }, 410);
    const route = u.pathname.slice('/v2/admin/'.length);
    if (route === 'state' && request.method === 'GET') {
      const s = await load(env), c = { ...emptyConfig(), ...JSON.parse(s.published_json) };
      const history = await env.DB.prepare('SELECT version,created_at,action FROM announcement_history ORDER BY version DESC LIMIT 30').all(), checks = await env.DB.prepare('SELECT * FROM calendar_checks ORDER BY year').all();
      return reply({ version: s.published_version, serverTime: time, notices: c.announcements.filter(n => !n.removed).map(n => ({ ...n, level: levelOf(n), status: statusOf(n, at), stamp: stamp(n) })), drafts: drafts(s),
        holidays: { enabled: c.holidayEnabled, disabled: c.disabledHolidays, confirmed: c.confirmedHolidays }, calendar, checks: checks.results, history: history.results });
    }
    if (request.method !== 'POST') return reply({ error: 'not_found' }, 404);
    let d; try { d = await readJSON(request.body, 65536); } catch { return reply({ error: 'invalid_body' }, 400); }
    if (route === 'draft') { const n = { ...readNotice(d.notice, { draft: true }), base: d.base ?? null, updatedAt: time }; await keepDraft(env, time, list => { const rest = others(list, n.id); if (rest.length >= 50) throw fail('too_many'); return [n, ...rest]; }); return reply({ saved: true, updatedAt: time }); }
    if (route === 'draft-delete') { await keepDraft(env, time, list => others(list, d.id)); return reply({ deleted: true }); }
    if (route === 'publish') {
      const n = readNotice(d.notice); if (Date.parse(n.endAt) <= at) throw fail('dates_wrong'); let revision;
      const version = await commit(env, user.uid, time, 'publish', c => {
        const old = c.announcements.find(x => x.id === n.id);
        if (stamp(old) !== (d.base ?? null)) throw fail('changed', 409);
        if (!old && c.announcements.length >= 200) { c.announcements = c.announcements.filter(x => !x.removed); if (c.announcements.length >= 200) throw fail('too_many'); }
        // Small corrections keep the revision, so people who already read it are not asked again.
        const again = !old || d.remind === true || !['live', 'scheduled'].includes(statusOf(old, at)) || old.removed;
        revision = old ? old.revision + (again ? 1 : 0) : 1;
        c.announcements = [{ ...n, revision, enabled: true, createdAt: old?.createdAt || time, updatedAt: time }, ...others(c.announcements, n.id)];
        return n.title.zh;
      });
      await keepDraft(env, time, list => others(list, n.id));
      return reply({ published: true, version, revision, stamp: time });
    }
    if (route === 'withdraw' || route === 'remove') {
      const version = await commit(env, user.uid, time, route, c => {
        const n = c.announcements.find(x => x.id === d.id && !x.removed); if (!n) throw fail('not_found', 404);
        if (stamp(n) !== (d.base ?? null)) throw fail('changed', 409);
        if (route === 'remove' && ['live', 'scheduled'].includes(statusOf(n, at))) throw fail('still_showing', 409);
        n.updatedAt = time; if (route === 'withdraw') n.enabled = false; else n.removed = true; return n.title.zh;
      });
      return reply({ done: true, version });
    }
    if (route === 'holidays') {
      const known = new Set(calendar.filter(h => !h.provisional).map(h => h.id)), ids = v => [...new Set((Array.isArray(v) ? v : []).filter(x => known.has(x)))];
      if (typeof d.enabled !== 'boolean') throw fail('invalid_body');
      return reply({ saved: true, version: await commit(env, user.uid, time, 'holidays', c => { c.holidayEnabled = d.enabled; c.disabledHolidays = ids(d.disabled); c.confirmedHolidays = ids(d.confirmed); }) });
    }
    if (route === 'check-calendar') return reply({ checks: await checkCalendarSources(env) });
    return reply({ error: 'not_found' }, 404);
  } catch (e) {
    if (e.code) return reply({ error: e.code }, e.status);
    if (/^(invalid_|title_|body_|targets_|dates_|label_)/.test(e.message)) return reply({ error: e.message }, 400);
    return reply({ error: e.supportCode ? 'identity_unavailable' : 'service_unavailable' }, 503);
  }
}
export async function checkCalendarSources(env) {
  return Promise.all(calendarSources.map(async s => {
    let status = 'unavailable', digest = null, reason = null;
    try {
      const r = await fetch(s.url, { signal: AbortSignal.timeout(15000), redirect: 'error' }); if (!r.ok) throw Error('source_http_' + r.status);
      const reader = r.body.getReader(), chunks = []; let n = 0;
      for (;;) { const part = await reader.read(); if (part.done) break; n += part.value.length; if (n > 2e6) { await reader.cancel(); throw Error('source_size'); } chunks.push(part.value); }
      const bytes = new Uint8Array(n); let i = 0; for (const b of chunks) { bytes.set(b, i); i += b.length; }
      digest = [...new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))].map(x => x.toString(16).padStart(2, '0')).join('');
      status = s.sha256 !== digest ? 'review_required' : 'checked';
    } catch (e) {
      const m = String(e?.message || '') + ' ' + String(e?.cause?.message || '');
      reason = /certificate|cert_|tls|ssl/i.test(m) ? 'tls_error' : /timeout|abort/i.test(m) ? 'timeout' : m.match(/source_(http_\d+|size)/)?.[0] || 'connection_error';
      console.warn(JSON.stringify({ event: 'calendar_check_failed', year: s.year, reason }));
    }
    const checked_at = new Date().toISOString();
    await env.DB.prepare('INSERT INTO calendar_checks(year,source_url,source_hash,checked_at,status) VALUES(?,?,?,?,?) ON CONFLICT(year) DO UPDATE SET source_hash=excluded.source_hash,checked_at=excluded.checked_at,status=excluded.status').bind(s.year, s.url, digest, checked_at, status).run();
    return { year: s.year, status, checked_at, reason };
  }));
}
export default {
  fetch: (request, env) => handle(request, env, firebaseAuthenticator({ projectId: env.FIREBASE_PROJECT, webApiKey: env.FIREBASE_WEB_API_KEY })),
  scheduled: (event, env) => checkCalendarSources(env)
};
