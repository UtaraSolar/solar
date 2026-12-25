/* The test site's copy. The account already has ten databases, so this one keeps its data in its own object storage,
   through the same small set of calls the service uses on D1. The first request copies the seed given at deployment. */
import { DurableObject } from 'cloudflare:workers';
import { handle } from './worker.mjs';
import { carryOver, schema } from './schema.mjs';
import { firebaseAuthenticator } from './firebase-auth.mjs';
export class Store extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); const sql = ctx.storage.sql; schema.forEach(s => sql.exec(s));
    if (!sql.exec('SELECT id FROM vote_ideas LIMIT 1').toArray().length) for (const [q, ...a] of carryOver(JSON.parse(env.SEED))) sql.exec(q, ...a);
    const stmt = (q, args = []) => ({ bind: (...a) => stmt(q, a), exec: () => { const c = sql.exec(q, ...args), rows = c.toArray(); return { rows, n: rows.length ? 0 : sql.exec('SELECT changes() AS n').one().n }; },
      async first() { return this.exec().rows[0] ?? null; }, async all() { return { results: this.exec().rows }; }, async run() { return { meta: { changes: this.exec().n } }; } });
    this.db = { prepare: q => stmt(q), batch: async list => ctx.storage.transactionSync(() => list.map(s => ({ meta: { changes: s.exec().n } }))) };
  }
  fetch(request) { return handle(request, { ...this.env, DB: this.db }, firebaseAuthenticator({ projectId: this.env.FIREBASE_PROJECT, webApiKey: this.env.FIREBASE_WEB_API_KEY })); }
}
export default { fetch: (request, env) => env.STORE.get(env.STORE.idFromName('voting')).fetch(request) };
