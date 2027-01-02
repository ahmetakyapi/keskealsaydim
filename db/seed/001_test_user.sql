-- Test user seed (upsert)
-- Kullanım:
--   psql "$DATABASE_URL" -v ON_ERROR_STOP=1 \
--     -v email="${TEST_USER_EMAIL:?}" -v password="${TEST_USER_PASSWORD:?}" \
--     -f db/seed/001_test_user.sql

CREATE EXTENSION IF NOT EXISTS pgcrypto;

INSERT INTO users (
  id,
  email,
  password_hash,
  name,
  experience_level,
  email_verified,
  is_active,
  preferred_currency,
  theme
)
VALUES (
  gen_random_uuid(),
  :'email',
  crypt(:'password', gen_salt('bf', 12)),
  'Ahmet Test',
  'BEGINNER',
  false,
  true,
  'TRY',
  'dark'
)
ON CONFLICT (email)
DO UPDATE SET
  password_hash = EXCLUDED.password_hash,
  name = EXCLUDED.name,
  experience_level = EXCLUDED.experience_level,
  is_active = true,
  updated_at = NOW();
