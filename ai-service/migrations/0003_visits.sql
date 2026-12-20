-- Page metadata only: no customer fields, tokens, raw IP, URLs or referrer queries.
CREATE TABLE site_visits (
 event_key TEXT PRIMARY KEY,
 visitor_key TEXT NOT NULL,
 client_key TEXT NOT NULL,
 staff_uid TEXT,
 staff_name TEXT,
 page TEXT NOT NULL,
 device TEXT NOT NULL CHECK(device IN ('mobile','desktop')),
 created_at INTEGER NOT NULL
);
CREATE INDEX site_visits_time ON site_visits(created_at);
CREATE INDEX site_visits_client ON site_visits(client_key,created_at);
