/* Voting service, second version. Guests may vote: one ballot per device and round.
   Vote counts are only given to people who have voted, or after an admin shares the result, so early votes do not steer later ones.
   An idea moves: pending → active → planned → doing → done. "declined" keeps a short answer for its author, "archived" is put away. */
import { firebaseAuthenticator } from './firebase-auth.mjs';
import { readJSON } from './io.mjs';
export const STATUS = ['pending', 'active', 'planned', 'doing', 'done', 'declined', 'archived'];
const PROGRESS = ['planned', 'doing', 'done'], DAY = 864e5, LANGS = ['zh', 'en', 'ms'];
const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i, ideaID = /^[a-z0-9-]{1,40}$/i;
const fail = (code, status = 400) => Object.assign(Error(code), { code, status });
const list = v => String(v || '').split(',').map(x => x.trim()).filter(Boolean);
/** Cleans one text in up to three languages. */
function words(v, max, need) {
  const out = {};
  for (const l of LANGS) { const s = typeof v?.[l] === 'string' ? v[l].replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, '').trim() : ''; if (s.length > max) throw fail('too_long'); if (s) out[l] = s; }
  if (need && !Object.keys(out).length) throw fail('title_missing');
  return out;
}
const idea = r => r && { id: r.id, status: r.status, title: JSON.parse(r.title), note: JSON.parse(r.note), reply: JSON.parse(r.reply), createdAt: r.created_at, updatedAt: r.updated_at, movedAt: r.moved_at };
const state = (r, at) => at < r.opens_at ? 'scheduled' : at < r.closes_at ? 'open' : 'closed';
const rows = async s => (await s.all()).results;
async function source(request, env) {
  const ip = request.headers.get('cf-connecting-ip') || 'local', b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode((env.SALT || 'spower') + '|' + ip));
  return [...new Uint8Array(b)].slice(0, 10).map(x => x.toString(16).padStart(2, '0')).join('');
}
/** Counts a use and refuses above the limit. Offices share one address, so the limits are roomy. */
async function limit(env, bucket, who, max) {
  await env.DB.prepare('INSERT INTO vote_limits VALUES(?,?,1) ON CONFLICT(bucket,source) DO UPDATE SET n=n+1').bind(bucket, who).run();
  if ((await env.DB.prepare('SELECT n FROM vote_limits WHERE bucket=? AND source=?').bind(bucket, who).first()).n > max) throw fail('too_many', 429);
}
async function tally(env, round) {
  const options = await rows(env.DB.prepare('SELECT o.idea,o.place,(SELECT COUNT(*) FROM vote_ballots b WHERE b.round_id=o.round_id AND b.idea=o.idea) votes FROM vote_options o WHERE o.round_id=? ORDER BY o.place').bind(round));
  const people = (await env.DB.prepare('SELECT COUNT(DISTINCT voter) n FROM vote_ballots WHERE round_id=?').bind(round).first()).n;
  return { options, people };
}

async function publicView(env, at, voter, own) {
  const all = new Map((await rows(env.DB.prepare('SELECT * FROM vote_ideas'))).map(r => [r.id, idea(r)]));
  const rounds = await rows(env.DB.prepare('SELECT * FROM vote_rounds WHERE opens_at<=? ORDER BY id DESC LIMIT 6').bind(at));
  const show = async r => {
    const { options, people } = await tally(env, r.id), mine = voter ? (await rows(env.DB.prepare('SELECT idea FROM vote_ballots WHERE round_id=? AND voter=?').bind(r.id, voter))).map(x => x.idea) : [];
    const open = state(r, at) === 'open', counts = open ? mine.length > 0 : !!r.shared;
    return { id: r.id, question: JSON.parse(r.question), maxPicks: r.max_picks, opensAt: new Date(r.opens_at).toISOString(), closesAt: new Date(r.closes_at).toISOString(), state: open ? 'open' : 'closed', shared: !!r.shared, mine, ...(counts ? { people } : {}),
      options: options.filter(o => all.has(o.idea) && !(open && all.get(o.idea).status === 'archived')).map(o => { const i = all.get(o.idea); return { id: i.id, title: i.title, note: i.note, status: i.status, ...(counts ? { votes: o.votes } : {}) }; }) };
  };
  const head = rounds[0] && await show(rounds[0]), past = [];
  for (const r of rounds) if (r.shared && state(r, at) === 'closed') past.push(await show(r));
  const pick = ({ id, title, note, reply, status, movedAt }) => ({ id, title, note, reply, status, movedAt });
  return {
    round: head || null, past,
    progress: [...all.values()].filter(i => PROGRESS.includes(i.status) && (i.status !== 'done' || at - Date.parse(i.movedAt) < 120 * DAY)).sort((a, b) => PROGRESS.indexOf(a.status) - PROGRESS.indexOf(b.status) || b.movedAt.localeCompare(a.movedAt)).slice(0, 30).map(pick),
    own: own.map(id => all.get(id)).filter(Boolean).map(pick),
  };
}

export async function handle(request, env, authenticate, now = Date.now) {
  const origin = request.headers.get('origin'), allowed = list(env.ORIGINS).includes(origin), route = new URL(request.url).pathname;
  const headers = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', Vary: 'Origin', ...(allowed ? { 'Access-Control-Allow-Origin': origin } : {}) };
  const reply = (d, status = 200) => Response.json(d, { status, headers });
  try {
    if (!allowed) return reply({ error: 'origin_denied' }, 403);
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...headers, 'Access-Control-Allow-Headers': 'Authorization, Content-Type, X-Voter, X-Ideas', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Max-Age': '86400' } });
    const at = now(), time = new Date(at).toISOString(), post = request.method === 'POST';
    // Pages opened before the change: they see a closed poll and are told to reload when they try to act.
    if (route === '/' && !post) return reply({ ideas: [], round: 0, closesAt: new Date(at - 1000).toISOString(), serverTime: at });
    if (['/vote', '/idea', '/admin'].includes(route)) return reply({ error: 'page_updated' }, 410);
    if (route === '/v2/public' && !post) {
      const v = request.headers.get('x-voter') || '', own = list(request.headers.get('x-ideas')).filter(x => uuid.test(x)).slice(0, 20);
      return reply({ serverTime: at, ...await publicView(env, at, uuid.test(v) ? v : '', own) });
    }
    let d = {};
    if (post) try { d = await readJSON(request.body, 32768); } catch { throw fail('invalid_body'); }
    if (route === '/v2/vote' && post) {
      if (!uuid.test(d.voter || '') || !Array.isArray(d.picks)) throw fail('invalid_body');
      const r = await env.DB.prepare('SELECT * FROM vote_rounds ORDER BY id DESC LIMIT 1').first();
      if (!r || r.id !== d.round) throw fail('round_changed', 409);
      if (state(r, at) !== 'open') throw fail('closed', 409);
      const picks = [...new Set(d.picks)], known = new Set((await rows(env.DB.prepare("SELECT o.idea FROM vote_options o JOIN vote_ideas i ON i.id=o.idea WHERE o.round_id=? AND i.status<>'archived'").bind(r.id))).map(x => x.idea));
      if (!picks.length || picks.length > r.max_picks) throw fail('pick_count');
      if (!picks.every(x => known.has(x))) throw fail('option_gone', 409);
      const before = await env.DB.prepare('SELECT 1 y FROM vote_ballots WHERE round_id=? AND voter=? LIMIT 1').bind(r.id, d.voter).first();
      if (!before) await limit(env, 'vote:' + r.id, await source(request, env), 60);
      const open = 'EXISTS(SELECT 1 FROM vote_rounds WHERE id=? AND closes_at>?)';
      await env.DB.batch([env.DB.prepare(`DELETE FROM vote_ballots WHERE round_id=? AND voter=? AND ${open}`).bind(r.id, d.voter, r.id, at),
        ...picks.map(p => env.DB.prepare(`INSERT INTO vote_ballots SELECT ?,?,?,? WHERE ${open}`).bind(r.id, d.voter, p, time, r.id, at))]);
      return reply({ saved: true, serverTime: at, ...await publicView(env, at, d.voter, []) });
    }
    if (route === '/v2/idea' && post) {
      if (!uuid.test(d.id || '')) throw fail('invalid_body');
      const title = words(d.title, 90, true), note = words(d.note, 200);
      const old = await env.DB.prepare('SELECT title FROM vote_ideas WHERE id=?').bind(d.id).first();
      if (old) { if (old.title === JSON.stringify(title)) return reply({ saved: true }); throw fail('duplicate', 409); }
      await limit(env, 'idea:' + time.slice(0, 10), await source(request, env), 12);
      if ((await env.DB.prepare("SELECT COUNT(*) n FROM vote_ideas WHERE status='pending'").first()).n >= 300) throw fail('too_many', 429);
      await env.DB.prepare("INSERT INTO vote_ideas VALUES(?,'pending',?,?,'{}',?,?,?)").bind(d.id, JSON.stringify(title), JSON.stringify(note), time, time, time).run();
      return reply({ saved: true });
    }
    if (!route.startsWith('/v2/admin/')) return reply({ error: 'not_found' }, 404);
    const user = await authenticate(request); if (!user) return reply({ error: 'sign_in_required' }, 401); if (!user.superAdmin) return reply({ error: 'admin_required' }, 403);
    return reply(await admin(env, route.slice(10), d, post, at, time, user.uid));
  } catch (e) { if (e?.code) return reply({ error: e.code }, e.status); return reply({ error: 'service_unavailable' }, 503); }
}

async function admin(env, route, d, post, at, time, actor) {
  const log = (action, note) => env.DB.prepare('INSERT INTO vote_log(at,actor,action,note) VALUES(?,?,?,?)').bind(time, actor, action, String(note).slice(0, 160));
  const latest = () => env.DB.prepare('SELECT * FROM vote_rounds ORDER BY id DESC LIMIT 1').first();
  if (route === 'state' && !post) {
    const rounds = [];
    for (const r of await rows(env.DB.prepare('SELECT * FROM vote_rounds ORDER BY id DESC LIMIT 20'))) rounds.push({ id: r.id, question: JSON.parse(r.question), maxPicks: r.max_picks, opensAt: new Date(r.opens_at).toISOString(), closesAt: new Date(r.closes_at).toISOString(), state: state(r, at), shared: !!r.shared, stamp: r.updated_at, ...await tally(env, r.id) });
    return { serverTime: at, rounds, ideas: (await rows(env.DB.prepare('SELECT * FROM vote_ideas ORDER BY created_at DESC'))).map(idea), log: await rows(env.DB.prepare('SELECT at,action,note FROM vote_log ORDER BY id DESC LIMIT 40')) };
  }
  if (!post) throw fail('not_found', 404);
  if (route === 'idea') {
    const i = d.idea || {}; if (!ideaID.test(i.id || '') || !STATUS.includes(i.status)) throw fail('invalid_body');
    const title = words(i.title, 90, true), note = words(i.note, 200), answer = words(i.reply, 200), old = await env.DB.prepare('SELECT * FROM vote_ideas WHERE id=?').bind(i.id).first();
    if ((old?.updated_at ?? null) !== (d.base ?? null)) throw fail('changed', 409);
    const moved = !old || old.status !== i.status ? time : old.moved_at, r = await latest();
    // An option people are voting on cannot be turned into another state halfway, except being taken off.
    if (old && old.status === 'active' && !['active', 'archived'].includes(i.status) && r && state(r, at) !== 'closed' && await env.DB.prepare('SELECT 1 y FROM vote_options WHERE round_id=? AND idea=?').bind(r.id, i.id).first()) throw fail('in_vote', 409);
    const write = old ? env.DB.prepare('UPDATE vote_ideas SET status=?,title=?,note=?,reply=?,updated_at=?,moved_at=? WHERE id=? AND updated_at=?').bind(i.status, JSON.stringify(title), JSON.stringify(note), JSON.stringify(answer), time, moved, i.id, old.updated_at)
      : env.DB.prepare('INSERT INTO vote_ideas VALUES(?,?,?,?,?,?,?,?)').bind(i.id, i.status, JSON.stringify(title), JSON.stringify(note), JSON.stringify(answer), time, time, time);
    if (!(await write.run()).meta.changes) throw fail('changed', 409);
    await log(old ? old.status === i.status ? 'edit' : 'move:' + i.status : 'add', title.zh || title.en || title.ms).run();
    return { saved: true, stamp: time };
  }
  if (route === 'idea-delete') {
    const old = await env.DB.prepare('SELECT * FROM vote_ideas WHERE id=?').bind(String(d.id)).first(); if (!old) throw fail('not_found', 404);
    if (old.updated_at !== d.base) throw fail('changed', 409);
    if (!['archived', 'declined', 'pending'].includes(old.status)) throw fail('still_used', 409);
    if (await env.DB.prepare('SELECT 1 y FROM vote_options WHERE idea=? LIMIT 1').bind(old.id).first()) throw fail('has_history', 409);
    const t = JSON.parse(old.title); await env.DB.batch([env.DB.prepare('DELETE FROM vote_ideas WHERE id=? AND updated_at=?').bind(old.id, old.updated_at), log('delete', t.zh || t.en || t.ms)]);
    return { deleted: true };
  }
  const closes = v => { const n = Date.parse(v); if (!Number.isFinite(n) || n <= at + 6e4 || n > at + 366 * DAY) throw fail('dates_wrong'); return n; };
  if (route === 'round-open') {
    const r = await latest(); if ((r?.id ?? 0) !== d.after) throw fail('changed', 409); if (r && state(r, at) !== 'closed') throw fail('still_open', 409);
    const question = words(d.question, 90), end = closes(d.closesAt), picks = Number(d.maxPicks), options = [...new Set(Array.isArray(d.options) ? d.options : [])];
    if (![1, 2, 3].includes(picks)) throw fail('invalid_body'); if (options.length < 2 || options.length > 12 || options.length <= picks) throw fail('option_count');
    const active = new Set((await rows(env.DB.prepare("SELECT id FROM vote_ideas WHERE status='active'"))).map(x => x.id)); if (!options.every(x => active.has(x))) throw fail('option_gone', 409);
    const id = (r?.id ?? 0) + 1;
    // The round number is the key, so two admins pressing together cannot open two rounds.
    try { await env.DB.batch([env.DB.prepare('INSERT INTO vote_rounds VALUES(?,?,?,?,?,0,?)').bind(id, JSON.stringify(question), picks, at, end, time), ...options.map((o, n) => env.DB.prepare('INSERT INTO vote_options VALUES(?,?,?)').bind(id, o, n)), log('round-open', id)]); }
    catch { throw fail('changed', 409); }
    return { opened: true, id };
  }
  if (['round-edit', 'round-close', 'round-share'].includes(route)) {
    const r = await env.DB.prepare('SELECT * FROM vote_rounds WHERE id=?').bind(Number(d.id)).first(), last = await latest(); if (!r) throw fail('not_found', 404); if (r.updated_at !== d.base) throw fail('changed', 409);
    let q;
    if (route === 'round-share') { if (state(r, at) !== 'closed') throw fail('still_open', 409); q = env.DB.prepare('UPDATE vote_rounds SET shared=?,updated_at=? WHERE id=? AND updated_at=?').bind(d.shared ? 1 : 0, time, r.id, r.updated_at); }
    else {
      if (r.id !== last.id) throw fail('not_latest', 409);
      if (route === 'round-close') { if (state(r, at) === 'closed') throw fail('closed', 409); q = env.DB.prepare('UPDATE vote_rounds SET closes_at=?,updated_at=? WHERE id=? AND updated_at=?').bind(at, time, r.id, r.updated_at); }
      else q = env.DB.prepare('UPDATE vote_rounds SET question=?,closes_at=?,shared=0,updated_at=? WHERE id=? AND updated_at=?').bind(JSON.stringify(words(d.question, 90)), closes(d.closesAt), time, r.id, r.updated_at);
    }
    if (!(await q.run()).meta.changes) throw fail('changed', 409);
    await log(route === 'round-share' ? d.shared ? 'round-share' : 'round-hide' : route, r.id).run();
    return { saved: true };
  }
  throw fail('not_found', 404);
}
export default { fetch: (request, env) => handle(request, env, firebaseAuthenticator({ projectId: env.FIREBASE_PROJECT, webApiKey: env.FIREBASE_WEB_API_KEY })) };
