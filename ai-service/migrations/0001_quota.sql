-- Server-only metadata. Never store prompts, documents, replies, IPs or customer identities.
CREATE TABLE ai_policy (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  paused INTEGER NOT NULL DEFAULT 0 CHECK (paused IN (0, 1)),
  require_login INTEGER NOT NULL DEFAULT 0 CHECK (require_login IN (0, 1))
);
INSERT INTO ai_policy (id) VALUES (1);

CREATE TABLE ai_day (
  day TEXT PRIMARY KEY,
  provider_exhausted INTEGER NOT NULL DEFAULT 0 CHECK (provider_exhausted IN (0, 1))
);

CREATE TABLE ai_requests (
  day TEXT NOT NULL,
  request_key TEXT NOT NULL CHECK (length(request_key) = 64),
  client_key TEXT NOT NULL CHECK (length(client_key) = 64),
  feature TEXT NOT NULL CHECK (feature IN ('ag_extract', 'ag_review', 'copilot', 'roof_review')),
  reserved_units INTEGER NOT NULL CHECK (reserved_units > 0),
  created_at INTEGER NOT NULL,
  completed_at INTEGER,
  state TEXT NOT NULL DEFAULT 'pending' CHECK (state IN ('pending', 'succeeded', 'failed')),
  reason TEXT CHECK (reason IN ('quota_exhausted', 'busy', 'timeout', 'unavailable', 'failed')),
  PRIMARY KEY (day, request_key)
);
CREATE INDEX ai_requests_client_window ON ai_requests (day, client_key, created_at);

-- Only boolean policy changes and the verified administrator's opaque UID are audited.
CREATE TABLE ai_policy_audit (
  id INTEGER PRIMARY KEY,
  actor TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  paused INTEGER NOT NULL,
  require_login INTEGER NOT NULL
);
