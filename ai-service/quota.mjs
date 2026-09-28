/** D1 quota store, shared by every feature within one deployment environment.
 * All callers must share one database. Limits come from server configuration,
 * never from request bodies. A reservation is retained even if inference fails.
 */
const FEATURES = new Set(['ag_extract', 'ag_review', 'copilot', 'roof_review']);
const HEX_KEY = /^[a-f0-9]{64}$/;
const DAY_MS = 86400000;

export function dayWindow(now = Date.now()) {
  if (!Number.isSafeInteger(now) || now < 0) throw new TypeError('Invalid time');
  const start = Math.floor(now / DAY_MS) * DAY_MS;
  return { day: new Date(start).toISOString().slice(0, 10), resetAt: new Date(start + DAY_MS).toISOString() };
}

// The adapter must supply structured provider codes, not inspect arbitrary model text.
export function classifyCloudflareError({ code, status } = {}) {
  if (Number(code) === 3036) return 'quota_exhausted';
  if (Number(code) === 3040 || Number(status) === 429) return 'busy';
  if ([3007, 3008].includes(Number(code)) || Number(status) === 408) return 'timeout';
  if ([401, 403].includes(Number(status))) return 'unavailable';
  return 'failed';
}

function positive(value, max) {
  return Number.isSafeInteger(value) && value > 0 && value <= max;
}

export class QuotaStore {
  constructor(db, config = {}) {
    // first-primary avoids a read replica reporting stale policy or quota state.
    this.db = db.withSession('first-primary');
    this.config = Object.freeze({
      freePlanConfirmed: config.freePlanConfirmed === true,
      dailyUnits: positive(config.dailyUnits, 10000) ? config.dailyUnits : 0,
      dailyRequests: positive(config.dailyRequests, 1000) ? config.dailyRequests : 0,
      clientPerMinute: positive(config.clientPerMinute, 60) ? config.clientPerMinute : 0,
      clientPerDay: positive(config.clientPerDay, 500) ? config.clientPerDay : 0,
      minimumRequestUnits: positive(config.minimumRequestUnits ?? 1, 10000) ? (config.minimumRequestUnits ?? 1) : 0,
      extraction:config.extraction===true,
    });
  }

  configured() {
    return this.config.freePlanConfirmed && Object.entries(this.config).filter(([key])=>key!=='extraction').every(([,value])=>Boolean(value));
  }

  async snapshot(now = Date.now()) {
    const { day, resetAt } = dayWindow(now);
    const [policy, usage, exhausted, features] = await this.db.batch([
      this.db.prepare('SELECT paused, require_login, extract_enabled FROM ai_policy WHERE id = 1'),
      this.db.prepare(`SELECT COUNT(*) AS requests, COALESCE(SUM(reserved_units),0) AS reservedUnits,
        COALESCE(SUM(state='succeeded'),0) AS succeeded, COALESCE(SUM(state='failed'),0) AS failed,
        COALESCE(SUM(state='pending'),0) AS pending FROM ai_requests WHERE day=?`).bind(day),
      this.db.prepare('SELECT provider_exhausted FROM ai_day WHERE day=?').bind(day),
      this.db.prepare(`SELECT feature, COUNT(*) AS requests, COALESCE(SUM(state='succeeded'),0) AS succeeded,
        COALESCE(SUM(state='failed'),0) AS failed, COALESCE(SUM(state='pending'),0) AS pending
        FROM ai_requests WHERE day=? GROUP BY feature ORDER BY feature`).bind(day),
    ]);
    if (!policy.results[0]) throw new Error('Missing quota policy');
    return { day, resetAt, policy: policy.results[0], usage: usage.results[0],
      providerExhausted: exhausted.results[0]?.provider_exhausted === 1,
      features: features.results };
  }

  state(snapshot, verifiedStaff = false) {
    if (!this.configured()) return 'unconfigured';
    if (snapshot.policy.paused) return 'maintenance';
    if (this.config.extraction && !snapshot.policy.extract_enabled) return 'maintenance';
    if (snapshot.policy.require_login && verifiedStaff !== true) return 'login_required';
    if (snapshot.providerExhausted) return 'quota_exhausted';
    if (snapshot.usage.reservedUnits + this.config.minimumRequestUnits > this.config.dailyUnits || snapshot.usage.requests >= this.config.dailyRequests) return 'site_limit';
    return 'ready';
  }

  async publicStatus({ now = Date.now(), verifiedStaff = false } = {}) {
    const snap = await this.snapshot(now);
    const state = this.state(snap, verifiedStaff);
    return { provider: 'cloudflare', state, available: state === 'ready',
      resetAt: ['quota_exhausted', 'site_limit'].includes(state) ? snap.resetAt : null,
      requiresLogin: Boolean(snap.policy.require_login), manualToolsAvailable: true };
  }

  // Internal only: the HTTP integration must authorize before calling this method.
  async adminStats(now = Date.now()) {
    const snap = await this.snapshot(now);
    return { provider: 'cloudflare', scope: 'this_gateway_only', day: snap.day, resetAt: snap.resetAt,
      state: this.state(snap, true), policy: { paused: !!snap.policy.paused, requireLogin: !!snap.policy.require_login,extractEnabled:!!snap.policy.extract_enabled },
      usage: snap.usage, features: snap.features,
      siteBudgetUnits: this.configured() ? this.config.dailyUnits : null,
      unitLabel: 'conservative_reservation_not_actual_neurons', actualAccountRemaining: null,
      otherProviders: [{ provider: 'puter', tracked: false, usage: null }] };
  }

  async reserve({ requestKey, clientKey, feature, units, verifiedStaff = false, now = Date.now() }) {
    if (!HEX_KEY.test(requestKey) || !HEX_KEY.test(clientKey) || !FEATURES.has(feature) || !positive(units, 10000)) {
      throw new TypeError('Invalid reservation metadata');
    }
    const { day, resetAt } = dayWindow(now);
    if (!this.configured()) return { allowed: false, state: 'unconfigured' };
    const c = this.config;
    // One conditional INSERT is the atomic check-and-reserve boundary. A prior
    // SELECT followed by an unconditional INSERT would overspend under concurrency.
    const result = await this.db.prepare(`INSERT INTO ai_requests
      (day, request_key, client_key, feature, reserved_units, created_at)
      SELECT ?,?,?,?,?,? FROM ai_policy p WHERE p.id=1 AND p.paused=0
      AND (?<>'ag_extract' OR p.extract_enabled=1)
      AND (p.require_login=0 OR ?=1)
      AND NOT EXISTS (SELECT 1 FROM ai_day WHERE day=? AND provider_exhausted=1)
      AND (SELECT COALESCE(SUM(reserved_units),0) FROM ai_requests WHERE day=?) + ? <= ?
      AND (SELECT COUNT(*) FROM ai_requests WHERE day=?) < ?
      AND (SELECT COUNT(*) FROM ai_requests WHERE day=? AND client_key=?) < ?
      AND (SELECT COUNT(*) FROM ai_requests WHERE day=? AND client_key=? AND created_at>?) < ?
      ON CONFLICT(day,request_key) DO NOTHING RETURNING request_key`).bind(
      day, requestKey, clientKey, feature, units, now, feature, verifiedStaff === true ? 1 : 0,
      day, day, units, c.dailyUnits, day, c.dailyRequests, day, clientKey, c.clientPerDay,
      day, clientKey, now - 60000, c.clientPerMinute).all();
    if (result.results.length) return { allowed: true, day, requestKey };
    // No denied request may invoke the provider, including replay of a completed request.
    const prior = await this.db.prepare('SELECT 1 AS found FROM ai_requests WHERE day=? AND request_key=?').bind(day, requestKey).first();
    if (prior) return { allowed: false, state: 'duplicate' };
    const snap = await this.snapshot(now);
    const state = this.state(snap, verifiedStaff);
    if (state !== 'ready') return { allowed: false, state, resetAt: ['quota_exhausted','site_limit'].includes(state) ? resetAt : null };
    if (snap.usage.reservedUnits + units > c.dailyUnits) return { allowed: false, state: 'site_limit', resetAt };
    const counts = await this.db.prepare(`SELECT COUNT(*) AS total, COALESCE(SUM(created_at>?),0) AS recent
      FROM ai_requests WHERE day=? AND client_key=?`).bind(now - 60000, day, clientKey).first();
    return { allowed: false, state: 'rate_limited', resetAt: counts.total >= c.clientPerDay ? resetAt : null,
      retryAfterSeconds: counts.total >= c.clientPerDay ? Math.ceil((Date.parse(resetAt)-now)/1000) : 60 };
  }

  async finish({ day, requestKey, success, error, now = Date.now() }) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !HEX_KEY.test(requestKey) || typeof success !== 'boolean') throw new TypeError('Invalid completion');
    const observedDay = dayWindow(now).day;
    const state = success ? 'succeeded' : 'failed';
    const reason = success ? null : classifyCloudflareError(error);
    const results = await this.db.batch([
      this.db.prepare(`UPDATE ai_requests SET state=?, reason=?, completed_at=?
        WHERE day=? AND request_key=? AND state='pending' RETURNING request_key`).bind(state, reason, now, day, requestKey),
      this.db.prepare(`INSERT INTO ai_day (day,provider_exhausted)
        SELECT ?,1 WHERE changes()=1 AND EXISTS (SELECT 1 FROM ai_requests WHERE day=? AND request_key=? AND reason='quota_exhausted')
        ON CONFLICT(day) DO UPDATE SET provider_exhausted=1`).bind(day, day, requestKey),
      // If an exhaustion response arrives after midnight, protect the observed
      // day too. Its original request stays in the original day's statistics.
      this.db.prepare(`INSERT INTO ai_day (day,provider_exhausted)
        SELECT ?,1 WHERE changes()=1 AND ?<>?
        ON CONFLICT(day) DO UPDATE SET provider_exhausted=1`).bind(observedDay, observedDay, day),
    ]);
    return results[0].results.length === 1;
  }

  // Must be called only behind verified Super Admin authorization. No budget/plan override.
  async setPolicy({ paused, requireLogin,extractEnabled }, actor, now = Date.now()) {
    if (typeof paused !== 'boolean' || typeof requireLogin !== 'boolean' ||
        (extractEnabled!==undefined&&typeof extractEnabled!=='boolean')||typeof actor !== 'string' || !/^[A-Za-z0-9_-]{1,128}$/.test(actor)) throw new TypeError('Invalid policy');
    dayWindow(now);
    await this.db.batch([
      this.db.prepare('UPDATE ai_policy SET paused=?,require_login=?,extract_enabled=COALESCE(?,extract_enabled) WHERE id=1').bind(+paused, +requireLogin,extractEnabled===undefined?null:+extractEnabled),
      this.db.prepare('INSERT INTO ai_policy_audit (actor,created_at,paused,require_login,extract_enabled) SELECT ?,?,paused,require_login,extract_enabled FROM ai_policy WHERE id=1').bind(actor,now),
    ]);
  }

  async prune(now = Date.now()) {
    const cutoff = dayWindow(now - 31 * DAY_MS).day;
    // Never remove current-day reservations; pending/unknown requests keep their budget.
    await this.db.batch([
      this.db.prepare('DELETE FROM ai_requests WHERE day<?').bind(cutoff),
      this.db.prepare('DELETE FROM ai_day WHERE day<?').bind(cutoff),
    ]);
  }
}
