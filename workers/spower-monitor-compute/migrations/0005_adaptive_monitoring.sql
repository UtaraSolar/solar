ALTER TABLE stations ADD COLUMN operating_since TEXT;
CREATE TABLE monitor_settings(id TEXT PRIMARY KEY CHECK(id='default'),go_live_at TEXT NOT NULL,recent_install_days INTEGER NOT NULL DEFAULT 0 CHECK(recent_install_days BETWEEN 0 AND 90),updated_at TEXT NOT NULL,pilots_initialized INTEGER NOT NULL DEFAULT 0);
INSERT INTO monitor_settings VALUES('default','2026-09-30T09:03:21.889Z',0,strftime('%Y-%m-%dT%H:%M:%fZ','now'),0);
CREATE TABLE monitoring_policies(station_id TEXT PRIMARY KEY REFERENCES stations(id),mode TEXT NOT NULL DEFAULT 'archived' CHECK(mode IN ('archived','active','temporary')),reason TEXT NOT NULL DEFAULT 'legacy',activated_at TEXT,expires_at TEXT,next_poll_at TEXT,interval_minutes INTEGER NOT NULL DEFAULT 5 CHECK(interval_minutes IN (1,5,15,30)),stable_since TEXT,boost_until TEXT,last_outcome TEXT,last_polled_at TEXT,alerts_checked_at TEXT,last_severity TEXT NOT NULL DEFAULT 'Healthy');
INSERT INTO monitoring_policies(station_id) SELECT id FROM stations;
UPDATE stations SET monitoring_enabled=0;
CREATE INDEX monitoring_due ON monitoring_policies(mode,next_poll_at);
