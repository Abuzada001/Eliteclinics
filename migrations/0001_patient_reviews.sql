CREATE TABLE IF NOT EXISTS patient_reviews (
  id TEXT PRIMARY KEY NOT NULL,
  patient_name TEXT CHECK (patient_name IS NULL OR length(patient_name) <= 100),
  name_public INTEGER NOT NULL DEFAULT 0 CHECK (name_public IN (0, 1)),
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  treatment TEXT CHECK (treatment IS NULL OR length(treatment) <= 100),
  review_text TEXT NOT NULL CHECK (length(review_text) BETWEEN 20 AND 2000),
  public_consent INTEGER NOT NULL CHECK (public_consent = 1),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  submitted_at TEXT NOT NULL,
  moderated_at TEXT,
  moderated_by TEXT,
  notification_status TEXT NOT NULL DEFAULT 'pending'
    CHECK (notification_status IN ('pending', 'sent', 'failed')),
  notification_sent_at TEXT,
  notification_error TEXT
) STRICT;

CREATE INDEX IF NOT EXISTS idx_patient_reviews_public
  ON patient_reviews (status, public_consent, submitted_at DESC);

CREATE INDEX IF NOT EXISTS idx_patient_reviews_moderation
  ON patient_reviews (status, submitted_at DESC);

CREATE TABLE IF NOT EXISTS review_admin_sessions (
  token_hash TEXT PRIMARY KEY NOT NULL,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
) STRICT;

CREATE INDEX IF NOT EXISTS idx_review_admin_sessions_expiry
  ON review_admin_sessions (expires_at);

CREATE TABLE IF NOT EXISTS review_rate_limits (
  bucket TEXT NOT NULL,
  key_hash TEXT NOT NULL,
  window_started_at INTEGER NOT NULL,
  request_count INTEGER NOT NULL CHECK (request_count > 0),
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (bucket, key_hash)
) STRICT;
