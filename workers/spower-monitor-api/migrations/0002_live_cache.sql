CREATE TABLE station_records (station_id TEXT PRIMARY KEY REFERENCES stations(id), record_json TEXT NOT NULL, updated_at TEXT NOT NULL);
CREATE TABLE sync_lock (id TEXT PRIMARY KEY, locked_until INTEGER NOT NULL);
CREATE TABLE integration_cache (id TEXT PRIMARY KEY, last_discovery_at TEXT, last_monitor_at TEXT, last_error TEXT);
