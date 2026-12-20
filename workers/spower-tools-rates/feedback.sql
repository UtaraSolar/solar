CREATE TABLE IF NOT EXISTS feedback (
 id TEXT PRIMARY KEY, created_at TEXT NOT NULL, tool TEXT NOT NULL,
 category TEXT NOT NULL, message TEXT NOT NULL, name TEXT NOT NULL DEFAULT '',
 contact TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT 'new',
 throttle_hash TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS feedback_date ON feedback(created_at DESC, id DESC);
CREATE INDEX IF NOT EXISTS feedback_throttle ON feedback(throttle_hash, created_at);
