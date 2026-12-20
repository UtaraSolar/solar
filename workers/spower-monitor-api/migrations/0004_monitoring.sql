CREATE TABLE request_budget(id TEXT PRIMARY KEY, month_key TEXT NOT NULL,day_key TEXT NOT NULL,minute_key TEXT NOT NULL,month_count INTEGER NOT NULL,day_count INTEGER NOT NULL,minute_count INTEGER NOT NULL);
INSERT INTO request_budget SELECT 'deye',strftime('%Y-%m','now'),strftime('%Y-%m-%d','now'),strftime('%Y-%m-%dT%H:%M','now'),COUNT(CASE WHEN requested_at>=date('now','start of month') THEN 1 END),COUNT(CASE WHEN requested_at>=date('now') THEN 1 END),0 FROM api_usage;
CREATE TABLE station_observations(station_id TEXT PRIMARY KEY REFERENCES stations(id), stale_since TEXT, low_soc_since TEXT, devices_at TEXT);
CREATE TABLE ai_jobs(id TEXT PRIMARY KEY, anomaly_id TEXT NOT NULL REFERENCES anomalies(id), fingerprint TEXT NOT NULL, status TEXT NOT NULL, attempted_at TEXT NOT NULL, UNIQUE(anomaly_id,fingerprint));
ALTER TABLE diagnostics ADD COLUMN result_json TEXT;
ALTER TABLE sync_lock ADD COLUMN owner TEXT;
