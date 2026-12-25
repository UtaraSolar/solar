import test from 'node:test'; import assert from 'node:assert/strict'; import { randomUUID as id } from 'node:crypto';
import { handle } from '../worker.mjs'; import { d1 } from './d1.mjs';
const O = 'https://spower-tools.pages.dev', T0 = Date.parse('2026-12-24T12:00:00Z'), GTA = '5c7c6895-2eed-4e2d-96d7-9dc5938ec8a6', CALC = '6d0b9758-73a8-4b21-a816-301f6f134b2c';
function desk() {
  const env = { ORIGINS: O, DB: d1() }, w = { at: T0, user: { uid: 'a', superAdmin: true } };
  w.go = async (path, body, { origin = O, voter, ideas, ip = '1.1.1.1' } = {}) => { const r = await handle(new Request('https://x' + path, { method: body ? 'POST' : 'GET', headers: { ...(origin ? { origin } : {}), 'cf-connecting-ip': ip, ...(voter ? { 'x-voter': voter } : {}), ...(ideas ? { 'x-ideas': ideas } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) }), env, async () => w.user, () => w.at); return { status: r.status, headers: r.headers, ...(await r.json().catch(() => ({}))) }; };
  w.state = () => w.go('/v2/admin/state'); w.open = (o = {}) => w.go('/v2/admin/round-open', { after: 1, question: { zh: '下一个先做什么？' }, options: [GTA, CALC], maxPicks: 1, closesAt: '2026-12-31T15:59:00Z', ...o });
  return w;
}
test('old ideas, the finished round and its two votes are carried over, and the result is not shared by itself', async () => {
  const w = desk(), s = await w.state(); assert.equal(s.ideas.length, 4); assert.equal(s.rounds.length, 1); assert.equal(s.rounds[0].people, 2); assert.equal(s.rounds[0].state, 'closed'); assert.equal(s.rounds[0].options.find(o => o.idea === GTA).votes, 2);
  const p = await w.go('/v2/public'); assert.equal(p.round.state, 'closed'); assert.equal(p.round.people, undefined); assert.ok(p.round.options.every(o => o.votes === undefined)); assert.deepEqual(p.past, []);
});
test('counts stay hidden until this device has voted; changing a vote replaces it', async () => {
  const w = desk(), v = id(); assert.equal((await w.open()).id, 2);
  let p = await w.go('/v2/public', null, { voter: v }); assert.equal(p.round.state, 'open'); assert.equal(p.round.people, undefined); assert.ok(p.round.options.every(o => !('votes' in o)));
  p = await w.go('/v2/vote', { voter: v, round: 2, picks: [GTA] }); assert.equal(p.round.people, 1); assert.deepEqual(p.round.mine, [GTA]);
  p = await w.go('/v2/vote', { voter: v, round: 2, picks: [CALC] }); assert.equal(p.round.people, 1); assert.equal(p.round.options.find(o => o.id === GTA).votes, 0); assert.equal(p.round.options.find(o => o.id === CALC).votes, 1);
  assert.equal((await w.go('/v2/public', null, { voter: id() })).round.people, undefined);
});
test('number of picks, unknown options, other rounds and closed rounds are refused', async () => {
  const w = desk(), v = id(), vote = (picks, round = 2) => w.go('/v2/vote', { voter: v, round, picks }); await w.open();
  assert.equal((await vote([GTA, CALC])).error, 'pick_count'); assert.equal((await vote([])).error, 'pick_count'); assert.equal((await vote(['whatsapp'])).error, 'option_gone'); assert.equal((await vote([GTA], 1)).error, 'round_changed');
  w.at = Date.parse('2027-01-01T00:00:00Z'); assert.equal((await vote([GTA])).error, 'closed'); assert.equal((await w.state()).rounds[0].people, 0);
});
test('several picks are one person', async () => {
  const w = desk(), third = id(); await w.go('/v2/admin/idea', { idea: { id: third, status: 'active', title: { zh: '第三个' } } }); await w.open({ maxPicks: 2, options: [GTA, CALC, third] });
  const p = await w.go('/v2/vote', { voter: id(), round: 2, picks: [GTA, third, GTA] }); assert.equal(p.round.people, 1); assert.equal(p.round.options.reduce((n, o) => n + o.votes, 0), 2);
});
test('an idea from a guest waits for review, its author can follow it, others cannot see it', async () => {
  const w = desk(), i = id(); assert.ok((await w.go('/v2/idea', { id: i, title: { ms: 'Salin sebut harga' }, note: {} })).saved); assert.ok((await w.go('/v2/idea', { id: i, title: { ms: 'Salin sebut harga' }, note: {} })).saved);
  assert.equal((await w.go('/v2/public', null, { ideas: i })).own[0].status, 'pending'); const p = await w.go('/v2/public'); assert.equal(p.own.length, 0); assert.ok(!JSON.stringify(p).includes('Salin'));
  const s = (await w.state()).ideas.find(x => x.id === i); await w.go('/v2/admin/idea', { base: s.updatedAt, idea: { ...s, status: 'declined', reply: { ms: 'Sudah ada' } } }); assert.equal((await w.go('/v2/public', null, { ideas: i })).own[0].reply.ms, 'Sudah ada');
  assert.equal((await w.go('/v2/idea', { id: id(), title: { zh: ' ' } })).error, 'title_missing'); assert.equal((await w.go('/v2/idea', { id: id(), title: { zh: '长'.repeat(91) } })).error, 'too_long');
});
test('planned, in progress and released ideas are shown to everyone, released ones for 120 days', async () => {
  const w = desk(); const move = async (x, status) => { const s = (await w.state()).ideas.find(i => i.id === x); w.at += 1000; return w.go('/v2/admin/idea', { base: s.updatedAt, idea: { ...s, status } }); };
  await move(GTA, 'planned'); await move(CALC, 'doing'); await move('compare', 'done'); assert.deepEqual((await w.go('/v2/public')).progress.map(i => i.status), ['planned', 'doing', 'done']); w.at += 121 * 864e5; assert.equal((await w.go('/v2/public')).progress.length, 2);
});
test('an option in a running vote cannot be moved on, but can be taken off, and then takes no votes', async () => {
  const w = desk(); await w.open(); const s = (await w.state()).ideas.find(i => i.id === GTA); assert.equal((await w.go('/v2/admin/idea', { base: s.updatedAt, idea: { ...s, status: 'done' } })).error, 'in_vote');
  w.at += 1000; assert.ok((await w.go('/v2/admin/idea', { base: s.updatedAt, idea: { ...s, status: 'archived' } })).saved); assert.equal((await w.go('/v2/vote', { voter: id(), round: 2, picks: [GTA] })).error, 'option_gone'); assert.equal((await w.go('/v2/public')).round.options.length, 1);
});
test('two admins: old copies are refused, and only one new round opens', async () => {
  const w = desk(), s = (await w.state()).ideas.find(i => i.id === GTA); w.at += 1000; assert.ok((await w.go('/v2/admin/idea', { base: s.updatedAt, idea: { ...s, title: { zh: 'A' } } })).saved); assert.equal((await w.go('/v2/admin/idea', { base: s.updatedAt, idea: { ...s, title: { zh: 'B' } } })).error, 'changed');
  const both = await Promise.all([w.open(), w.open()]); assert.equal(both.filter(x => x.opened).length, 1); assert.equal((await w.state()).rounds.length, 2);
});
test('closing early, sharing the result, taking it back, and extending', async () => {
  const w = desk(); await w.open(); await w.go('/v2/vote', { voter: id(), round: 2, picks: [CALC] }); const r = async () => (await w.state()).rounds[0]; const act = async (p, x = {}) => { const c = await r(); w.at += 1000; return w.go('/v2/admin/' + p, { id: 2, base: c.stamp, ...x }); };
  assert.equal((await act('round-share', { shared: true })).error, 'still_open'); assert.ok((await act('round-close')).saved); assert.ok((await act('round-share', { shared: true })).saved);
  let p = await w.go('/v2/public'); assert.equal(p.round.people, 1); assert.equal(p.past[0].id, 2); await act('round-share', { shared: false }); p = await w.go('/v2/public'); assert.equal(p.round.people, undefined); assert.equal(p.past.length, 0);
  assert.ok((await act('round-edit', { question: { zh: 'x' }, closesAt: '2027-01-10T00:00:00Z' })).saved); assert.equal((await w.go('/v2/public')).round.state, 'open'); assert.equal((await r()).people, 1);
});
test('a round needs enough reviewed options and a sensible end', async () => {
  const w = desk(); assert.equal((await w.open({ options: [GTA] })).error, 'option_count'); assert.equal((await w.open({ options: [GTA, 'compare'] })).error, 'option_gone'); assert.equal((await w.open({ closesAt: '2026-12-24T11:00:00Z' })).error, 'dates_wrong'); assert.equal((await w.open({ after: 0 })).error, 'changed'); assert.equal((await w.open({ maxPicks: 2 })).error, 'option_count'); await w.open(); assert.equal((await w.open({ after: 2 })).error, 'still_open');
});
test('only administrators reach the console, only our pages may ask, and old pages are told to reload', async () => {
  const w = desk(); w.user = null; assert.equal((await w.state()).status, 401); w.user = { uid: 'b' }; assert.equal((await w.state()).status, 403); assert.equal((await w.open()).status, 403);
  assert.equal((await w.go('/v2/public', null, { origin: 'https://evil.example' })).status, 403); assert.equal((await w.go('/v2/public', null, { origin: null })).status, 403); assert.equal((await w.go('/vote', { voter: id() })).error, 'page_updated'); assert.deepEqual((await w.go('/')).ideas, []);
});
test('one address cannot flood ideas or votes, an office can still vote', async () => {
  const w = desk(); await w.open(); let r; for (let n = 0; n < 60; n++) r = await w.go('/v2/vote', { voter: id(), round: 2, picks: [GTA] }); assert.ok(r.saved); assert.equal((await w.go('/v2/vote', { voter: id(), round: 2, picks: [GTA] })).error, 'too_many'); assert.ok((await w.go('/v2/vote', { voter: id(), round: 2, picks: [GTA] }, { ip: '2.2.2.2' })).saved);
  for (let n = 0; n < 12; n++) r = await w.go('/v2/idea', { id: id(), title: { zh: 'i' + n } }); assert.ok(r.saved); assert.equal((await w.go('/v2/idea', { id: id(), title: { zh: 'more' } })).error, 'too_many');
});
test('ideas that took part in a vote are never deleted', async () => {
  const w = desk(), find = async x => (await w.state()).ideas.find(i => i.id === x); let s = await find(GTA); w.at += 1000; await w.go('/v2/admin/idea', { base: s.updatedAt, idea: { ...s, status: 'archived' } }); s = await find(GTA); assert.equal((await w.go('/v2/admin/idea-delete', { id: GTA, base: s.updatedAt })).error, 'has_history'); s = await find('compare'); assert.ok((await w.go('/v2/admin/idea-delete', { id: 'compare', base: s.updatedAt })).deleted);
});
