CREATE TABLE IF NOT EXISTS site_maintenance (
 id INTEGER PRIMARY KEY CHECK(id=1),
 scope TEXT NOT NULL CHECK(scope IN ('off','all','agreement')),
 message TEXT NOT NULL DEFAULT '',
 revision INTEGER NOT NULL DEFAULT 0,
 updated_at INTEGER NOT NULL,
 updated_by TEXT NOT NULL
);
-- No default row: migration must not silently reset an existing maintenance state.
CREATE TABLE IF NOT EXISTS maintenance_audit (
 revision INTEGER PRIMARY KEY, scope TEXT NOT NULL, updated_at INTEGER NOT NULL, updated_by TEXT NOT NULL
);
