CREATE TABLE fleet_jobs_v2 (
 id TEXT PRIMARY KEY, kind TEXT NOT NULL CHECK(kind IN ('discovery','daily','active','alerts')),
 station_id TEXT REFERENCES stations(id), scan_date TEXT NOT NULL,
 status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','leased','checked','failed')),
 lease_id TEXT, lease_until INTEGER, finished_at TEXT, error_code TEXT,
 result_health TEXT, result_available INTEGER
);
INSERT INTO fleet_jobs_v2 SELECT * FROM fleet_jobs;
DROP TABLE fleet_jobs;
ALTER TABLE fleet_jobs_v2 RENAME TO fleet_jobs;
CREATE UNIQUE INDEX fleet_daily_once ON fleet_jobs(station_id,scan_date) WHERE kind='daily';
CREATE INDEX fleet_jobs_queue ON fleet_jobs(status,scan_date,kind);
