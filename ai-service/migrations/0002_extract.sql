-- New text extraction starts disabled; existing review policy is preserved.
ALTER TABLE ai_policy ADD COLUMN extract_enabled INTEGER NOT NULL DEFAULT 0 CHECK(extract_enabled IN (0,1));
ALTER TABLE ai_policy_audit ADD COLUMN extract_enabled INTEGER NOT NULL DEFAULT 0 CHECK(extract_enabled IN (0,1));
