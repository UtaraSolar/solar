/* The test site's copy. The account already has ten databases, so this one keeps its data in its own object storage,
   through the same small set of calls the service uses on D1. The first request copies the seed given at deployment. */
import { DurableObject } from 'cloudflare:workers';
import { handle } from './worker.mjs';
import { firebaseAuthenticator } from './firebase-auth.mjs';
export class Store extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); const sql = ctx.storage.sql;
    sql.exec(`CREATE TABLE IF NOT EXISTS announcement_state(id INTEGER PRIMARY KEY CHECK(id=1),published_version INTEGER NOT NULL,draft_revision INTEGER NOT NULL,base_version INTEGER NOT NULL,published_json TEXT NOT NULL,draft_json TEXT NOT NULL,updated_at TEXT NOT NULL)`);
    sql.exec(`CREATE TABLE IF NOT EXISTS announcement_history(version INTEGER PRIMARY KEY,config TEXT NOT NULL,created_at TEXT NOT NULL,actor_uid TEXT NOT NULL,action TEXT NOT NULL)`);
    sql.exec(`CREATE TABLE IF NOT EXISTS calendar_checks(year INTEGER PRIMARY KEY,source_url TEXT NOT NULL,source_hash TEXT,checked_at TEXT NOT NULL,status TEXT NOT NULL)`);
    if (!sql.exec('SELECT id FROM announcement_state').toArray().length) { const s = JSON.parse(env.SEED); sql.exec('INSERT INTO announcement_state VALUES(1,?,1,?,?,?,?)', s.version, s.version, JSON.stringify(s.config), JSON.stringify(s.config), new Date().toISOString()); }
    const stmt = (q, args = []) => ({ bind: (...a) => stmt(q, a), exec: () => { const c = sql.exec(q, ...args), rows = c.toArray(); return { rows, n: rows.length ? 0 : sql.exec('SELECT changes() AS n').one().n }; },
      async first() { return this.exec().rows[0] ?? null; }, async all() { return { results: this.exec().rows }; }, async run() { return { meta: { changes: this.exec().n } }; } });
    this.db = { prepare: q => stmt(q), batch: async list => ctx.storage.transactionSync(() => list.map(s => ({ meta: { changes: s.exec().n } }))) };
  }
  fetch(request) { return handle(request, { ...this.env, DB: this.db }, firebaseAuthenticator({ projectId: this.env.FIREBASE_PROJECT, webApiKey: this.env.FIREBASE_WEB_API_KEY })); }
}
export default { fetch: (request, env) => env.STORE.get(env.STORE.idFromName('announcements')).fetch(request) };
