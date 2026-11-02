-- Additive only. Old clients and old worker versions continue using their existing columns.
ALTER TABLE site_visits ADD COLUMN tool_version TEXT;
ALTER TABLE site_visits ADD COLUMN error_code TEXT;
