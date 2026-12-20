-- Additive migration. Legacy mode remains for backward-compatible direct transport.
ALTER TABLE monitoring_policies ADD COLUMN tier TEXT NOT NULL DEFAULT 'daily' CHECK(tier IN ('daily','active'));
UPDATE monitoring_policies SET tier='active' WHERE mode<>'archived';
ALTER TABLE monitoring_policies ADD COLUMN daily_checked_at TEXT;
ALTER TABLE monitoring_policies ADD COLUMN promoted_until TEXT;
ALTER TABLE monitoring_policies ADD COLUMN battery_priority INTEGER NOT NULL DEFAULT 0;
ALTER TABLE stations ADD COLUMN discovery_run TEXT;
CREATE TABLE bridge_nonces(nonce TEXT PRIMARY KEY,expires_at INTEGER NOT NULL);
CREATE TABLE bridge_state(id TEXT PRIMARY KEY,heartbeat_at TEXT,last_success_at TEXT,last_error TEXT);
CREATE TABLE fleet_jobs(id TEXT PRIMARY KEY,kind TEXT NOT NULL CHECK(kind IN ('discovery','daily','active','alerts')),station_id TEXT REFERENCES stations(id),scan_date TEXT NOT NULL,status TEXT NOT NULL CHECK(status IN ('pending','leased','checked','failed')),lease_id TEXT,lease_until INTEGER,finished_at TEXT,error_code TEXT,result_health TEXT,result_available INTEGER,UNIQUE(kind,station_id,scan_date));
CREATE INDEX fleet_jobs_due ON fleet_jobs(status,kind,scan_date);
CREATE TABLE fleet_scans(scan_date TEXT PRIMARY KEY,started_at TEXT NOT NULL,finished_at TEXT,total INTEGER NOT NULL DEFAULT 0);
CREATE TABLE provider_daily_energy(station_id TEXT NOT NULL REFERENCES stations(id),date TEXT NOT NULL,generation_value REAL,consumption_value REAL,charge_value REAL,discharge_value REAL,complete INTEGER NOT NULL CHECK(complete IN (0,1)),received_at TEXT NOT NULL,PRIMARY KEY(station_id,date));
ALTER TABLE station_observations ADD COLUMN daily_energy_at TEXT;
