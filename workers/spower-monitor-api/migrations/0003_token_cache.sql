CREATE TABLE provider_token_cache (provider TEXT PRIMARY KEY, encrypted_token TEXT NOT NULL, expires_at INTEGER NOT NULL);
