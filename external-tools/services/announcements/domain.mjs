import { holidayNotices } from './calendar.mjs';
export const tools = ['centre', 'roi', 'credit', 'energy', 'factory', 'ag', 'quotation'];
export const levels = ['normal', 'important', 'must'];
export const LANGS = ['zh', 'en', 'ms'];
const LIMIT = { title: 90, body: 2000, label: 60 }, PAST = 90 * 864e5;
const clean = (v, n) => { if (v === undefined || v === null) return ''; if (typeof v !== 'string' || v.length > n || /[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(v)) throw Error('invalid_text'); return v.trim(); };
const words = (v, n) => { const out = {}; for (const l of LANGS) { const s = clean(v?.[l], n); if (s) out[l] = s; } return out; };
const instant = v => typeof v === 'string' && Number.isFinite(Date.parse(v)) ? new Date(v).toISOString() : null;
export const emptyConfig = () => ({ holidayEnabled: true, disabledHolidays: [], confirmedHolidays: [], announcements: [] });
export const levelOf = n => n.level || (n.kind === 'important' ? 'important' : 'normal');

/** Turns what the console sends into the stored shape. A draft may be half finished; a published notice may not. */
export function readNotice(n, { draft = false } = {}) {
  if (!n || typeof n.id !== 'string' || !/^[-a-z0-9]{1,60}$/.test(n.id)) throw Error('invalid_id');
  const level = levels.includes(n.level) ? n.level : 'normal', festive = n.kind === 'festival' && level === 'normal';
  const targets = tools.filter(t => Array.isArray(n.targets) && n.targets.includes(t));
  const startAt = instant(n.startAt), endAt = instant(n.endAt), title = words(n.title, LIMIT.title), body = words(n.body, LIMIT.body);
  let link = null;
  if (n.link?.url) {
    let u; try { u = new URL(n.link.url); } catch { throw Error('invalid_link'); }
    if (u.protocol !== 'https:' || u.username || u.password || u.href.length > 1000) throw Error('invalid_link');
    link = { url: u.href, label: words(n.link.label, LIMIT.label) };
  }
  if (!draft) {
    if (!title.zh) throw Error('title_missing');
    if (!body.zh) throw Error('body_missing');
    if (!targets.length) throw Error('targets_missing');
    if (!startAt || !endAt || endAt <= startAt) throw Error('dates_wrong');
    if (link && !link.label.zh) throw Error('label_missing');
  }
  return { id: n.id, kind: level !== 'normal' ? 'important' : festive ? 'festival' : 'normal', level, title, body, targets, startAt, endAt, ...(link ? { link } : {}) };
}
export function statusOf(n, now) { return !n.enabled ? 'withdrawn' : Date.parse(n.endAt) <= now ? 'ended' : Date.parse(n.startAt) > now ? 'scheduled' : 'live'; }

const rank = { must: 3, important: 2, normal: 1 };
const order = (a, b) => rank[levelOf(b)] - rank[levelOf(a)] || b.startAt.localeCompare(a.startAt);
const show = n => ({ id: n.id, revision: n.revision, kind: n.kind, level: levelOf(n), title: n.title, body: n.body, targets: n.targets, startAt: n.startAt, endAt: n.endAt, ...(n.link ? { link: n.link } : {}), ...(n.automatic ? { automatic: true, source: n.source } : {}) });
/** Everything a reader may see: what is showing now, and what ended in the last 90 days. Withdrawn, removed and scheduled ones never leave the service. */
export function publicView(c, now) {
  const all = { ...emptyConfig(), ...c }, open = all.announcements.filter(n => !n.removed);
  return { notices: [...open.filter(n => statusOf(n, now) === 'live'), ...holidayNotices(all, now).map(n => ({ ...n, targets: tools }))].sort(order).map(show),
    past: open.filter(n => statusOf(n, now) === 'ended' && now - Date.parse(n.endAt) < PAST).sort((a, b) => b.endAt.localeCompare(a.endAt)).slice(0, 20).map(show) };
}
/** The first version of the reader needs Chinese and English, and orders by number. Pages that still use it keep working. */
export function publicV1(c, tool, now) {
  const both = v => ({ ...v, en: v.en || v.zh });
  return publicView(c, now).notices.filter(n => n.targets.includes(tool)).map(({ targets, level, ...n }) => ({ ...n, priority: { must: 100, important: 90, normal: n.automatic ? c.holidayPriority ?? 80 : 50 }[level], title: both(n.title), body: both(n.body), ...(n.link ? { link: { url: n.link.url, label: both(n.link.label) } } : {}) }));
}
