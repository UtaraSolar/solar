// A small stand-in for D1 on node:sqlite, with the first version's real shape of data.
import { DatabaseSync } from 'node:sqlite'; import { carryOver, schema } from '../schema.mjs';
export const seed = { ideas: [
  { id: 'whatsapp', title: '一键复制 WhatsApp 分期方案', help: '', created_at: '2026-11-26 09:51:08', status: 'archived' },
  { id: 'compare', title: '快速比较两份报价', help: '', created_at: '2026-11-26 09:51:08', status: 'archived' },
  { id: '5c7c6895-2eed-4e2d-96d7-9dc5938ec8a6', title: 'GTA 6', help: '享受生活', created_at: '2026-11-26 10:16:41', status: 'active' },
  { id: '6d0b9758-73a8-4b21-a816-301f6f134b2c', title: '新的计算系统', help: '减轻计算错误概率和负担', created_at: '2026-11-26 11:46:19', status: 'active' }],
  rounds: [{ id: 1, deadline: 1796832000000 }], ballots: [{ round: 1, voter: 'old-1', idea: '5c7c6895-2eed-4e2d-96d7-9dc5938ec8a6' }, { round: 1, voter: 'old-2', idea: '5c7c6895-2eed-4e2d-96d7-9dc5938ec8a6' }] };
export function d1(old = seed) {
  const db = new DatabaseSync(':memory:'); schema.forEach(s => db.exec(s)); for (const pass of [1, 2]) for (const [q, ...a] of carryOver(old)) db.prepare(q).run(...a);
  const stmt = (sql, args = []) => ({ bind: (...a) => stmt(sql, a), first: async () => db.prepare(sql).get(...args) ?? null, all: async () => ({ results: db.prepare(sql).all(...args) }), run: async () => ({ meta: { changes: Number(db.prepare(sql).run(...args).changes) } }) });
  return { prepare: sql => stmt(sql), async batch(list) { db.exec('BEGIN'); try { const out = []; for (const s of list) out.push(await s.run()); db.exec('COMMIT'); return out; } catch (e) { db.exec('ROLLBACK'); throw e; } } };
}
