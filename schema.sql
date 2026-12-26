-- Vynk PostgreSQL Schema (Phases 2, 3, 4, 5, 6, 7, 8 & 9)

CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(32) NOT NULL,
    email VARCHAR(255) NOT NULL,
    password_hash TEXT NOT NULL,
    public_key_jwk TEXT,
    key_fingerprint VARCHAR(64),
    key_version INTEGER NOT NULL DEFAULT 1,
    encrypted_key_bundle TEXT,
    recovery_key_bundle TEXT,
    email_verified BOOLEAN NOT NULL DEFAULT FALSE,
    email_verified_at TIMESTAMPTZ,
    failed_login_attempts INTEGER NOT NULL DEFAULT 0,
    locked_until TIMESTAMPTZ,
    token_version INTEGER NOT NULL DEFAULT 1,
    password_changed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE users
    ADD COLUMN IF NOT EXISTS public_key_jwk TEXT;

ALTER TABLE users
    ADD COLUMN IF NOT EXISTS key_fingerprint VARCHAR(64);

ALTER TABLE users
    ADD COLUMN IF NOT EXISTS key_version INTEGER NOT NULL DEFAULT 1;

ALTER TABLE users
    ADD COLUMN IF NOT EXISTS encrypted_key_bundle TEXT;

ALTER TABLE users
    ADD COLUMN IF NOT EXISTS recovery_key_bundle TEXT;

ALTER TABLE users
    ADD COLUMN IF NOT EXISTS email_verified_at TIMESTAMPTZ;

ALTER TABLE users
    ADD COLUMN IF NOT EXISTS email_verified BOOLEAN;

UPDATE users
   SET email_verified = TRUE,
       email_verified_at = COALESCE(email_verified_at, NOW())
 WHERE email_verified IS NULL;

ALTER TABLE users
    ALTER COLUMN email_verified SET DEFAULT FALSE;

ALTER TABLE users
    ALTER COLUMN email_verified SET NOT NULL;

ALTER TABLE users
    ADD COLUMN IF NOT EXISTS failed_login_attempts INTEGER NOT NULL DEFAULT 0;

ALTER TABLE users
    ADD COLUMN IF NOT EXISTS locked_until TIMESTAMPTZ;

ALTER TABLE users
    ADD COLUMN IF NOT EXISTS token_version INTEGER NOT NULL DEFAULT 1;

ALTER TABLE users
    ADD COLUMN IF NOT EXISTS password_changed_at TIMESTAMPTZ;

CREATE UNIQUE INDEX IF NOT EXISTS idx_users_username_lower ON users (LOWER(username));
CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email_lower ON users (LOWER(email));

CREATE TABLE IF NOT EXISTS user_key_history (
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    key_version INTEGER NOT NULL,
    public_key_jwk TEXT NOT NULL,
    key_fingerprint VARCHAR(64) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (user_id, key_version)
);

INSERT INTO user_key_history (user_id, key_version, public_key_jwk, key_fingerprint)
SELECT id, COALESCE(key_version, 1), public_key_jwk, key_fingerprint
  FROM users
 WHERE public_key_jwk IS NOT NULL
   AND key_fingerprint IS NOT NULL
ON CONFLICT (user_id, key_version) DO NOTHING;

CREATE TABLE IF NOT EXISTS verification_codes (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    email VARCHAR(255) NOT NULL,
    purpose VARCHAR(32) NOT NULL,
    code_hash VARCHAR(64) NOT NULL,
    attempts INTEGER NOT NULL DEFAULT 0,
    max_attempts INTEGER NOT NULL DEFAULT 5,
    expires_at TIMESTAMPTZ NOT NULL,
    consumed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_verification_codes_lookup
    ON verification_codes (LOWER(email), purpose, created_at DESC);

CREATE TABLE IF NOT EXISTS revoked_tokens (
    jti VARCHAR(64) PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    expires_at TIMESTAMPTZ NOT NULL,
    revoked_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_revoked_tokens_expires
    ON revoked_tokens (expires_at);

CREATE TABLE IF NOT EXISTS conversations (
    id SERIAL PRIMARY KEY,
    is_group BOOLEAN NOT NULL DEFAULT FALSE,
    name VARCHAR(100),
    created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE conversations
    ADD COLUMN IF NOT EXISTS created_by INTEGER REFERENCES users(id) ON DELETE SET NULL;

CREATE TABLE IF NOT EXISTS conversation_participants (
    conversation_id INTEGER NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role VARCHAR(20) NOT NULL DEFAULT 'member',
    is_archived BOOLEAN NOT NULL DEFAULT FALSE,
    last_read_message_id INTEGER NOT NULL DEFAULT 0,
    joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (conversation_id, user_id)
);

ALTER TABLE conversation_participants
    ADD COLUMN IF NOT EXISTS role VARCHAR(20) NOT NULL DEFAULT 'member';

ALTER TABLE conversation_participants
    ADD COLUMN IF NOT EXISTS is_archived BOOLEAN NOT NULL DEFAULT FALSE;

ALTER TABLE conversation_participants
    ADD COLUMN IF NOT EXISTS last_read_message_id INTEGER NOT NULL DEFAULT 0;

CREATE TABLE IF NOT EXISTS conversation_keys (
    conversation_id INTEGER NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    key_version INTEGER NOT NULL DEFAULT 1,
    sender_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    sender_public_key_jwk TEXT,
    encrypted_key TEXT NOT NULL,
    iv VARCHAR(64) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (conversation_id, user_id, key_version)
);

ALTER TABLE conversation_keys
    ADD COLUMN IF NOT EXISTS key_version INTEGER NOT NULL DEFAULT 1;

ALTER TABLE conversation_keys
    ADD COLUMN IF NOT EXISTS sender_public_key_jwk TEXT;

DO $$
BEGIN
    IF EXISTS (
        SELECT 1
        FROM information_schema.key_column_usage
        WHERE table_schema = 'public'
          AND table_name = 'conversation_keys'
          AND constraint_name = 'conversation_keys_pkey'
        GROUP BY constraint_name
        HAVING COUNT(*) = 2
    ) THEN
        ALTER TABLE conversation_keys DROP CONSTRAINT conversation_keys_pkey;
        ALTER TABLE conversation_keys ADD PRIMARY KEY (conversation_id, user_id, key_version);
    END IF;
END $$;

CREATE TABLE IF NOT EXISTS messages (
    id SERIAL PRIMARY KEY,
    conversation_id INTEGER NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    sender_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    body TEXT NOT NULL DEFAULT '',
    is_encrypted BOOLEAN NOT NULL DEFAULT FALSE,
    encrypted_payload TEXT,
    message_type VARCHAR(20) NOT NULL DEFAULT 'text',
    file_url TEXT,
    file_name VARCHAR(255),
    file_mime VARCHAR(120),
    file_size INTEGER,
    edited_at TIMESTAMPTZ,
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE messages
    ADD COLUMN IF NOT EXISTS is_encrypted BOOLEAN NOT NULL DEFAULT FALSE;

ALTER TABLE messages
    ADD COLUMN IF NOT EXISTS encrypted_payload TEXT;

ALTER TABLE messages
    ADD COLUMN IF NOT EXISTS message_type VARCHAR(20) NOT NULL DEFAULT 'text';

ALTER TABLE messages
    ADD COLUMN IF NOT EXISTS file_url TEXT;

ALTER TABLE messages
    ADD COLUMN IF NOT EXISTS file_name VARCHAR(255);

ALTER TABLE messages
    ADD COLUMN IF NOT EXISTS file_mime VARCHAR(120);

ALTER TABLE messages
    ADD COLUMN IF NOT EXISTS file_size INTEGER;

ALTER TABLE messages
    ADD COLUMN IF NOT EXISTS edited_at TIMESTAMPTZ;

ALTER TABLE messages
    ADD COLUMN IF NOT EXISTS is_deleted BOOLEAN NOT NULL DEFAULT FALSE;

CREATE TABLE IF NOT EXISTS message_reactions (
    message_id INTEGER NOT NULL REFERENCES messages(id) ON DELETE CASCADE,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    emoji VARCHAR(16) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (message_id, user_id)
);

CREATE TABLE IF NOT EXISTS message_hidden_for (
    message_id INTEGER NOT NULL REFERENCES messages(id) ON DELETE CASCADE,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    hidden_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (message_id, user_id)
);

CREATE TABLE IF NOT EXISTS statuses (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    content TEXT NOT NULL DEFAULT '',
    background_color VARCHAR(20) NOT NULL DEFAULT '#7661e8',
    media_url TEXT,
    media_type VARCHAR(20) NOT NULL DEFAULT 'text',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    expires_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '24 hours')
);

CREATE TABLE IF NOT EXISTS status_views (
    status_id INTEGER NOT NULL REFERENCES statuses(id) ON DELETE CASCADE,
    viewer_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    viewed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (status_id, viewer_id)
);

CREATE TABLE IF NOT EXISTS call_logs (
    id SERIAL PRIMARY KEY,
    conversation_id INTEGER NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    caller_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    callee_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    call_type VARCHAR(16) NOT NULL DEFAULT 'audio',
    status VARCHAR(20) NOT NULL DEFAULT 'missed',
    seen_by_callee BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_call_logs_callee_unseen
    ON call_logs (callee_id, seen_by_callee, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_messages_conversation_created
    ON messages (conversation_id, created_at, id);

CREATE INDEX IF NOT EXISTS idx_conv_participants_user_conv
    ON conversation_participants (user_id, conversation_id);

CREATE INDEX IF NOT EXISTS idx_messages_hidden_user_msg
    ON message_hidden_for (user_id, message_id);

CREATE INDEX IF NOT EXISTS idx_messages_file_url
    ON messages (file_url)
    WHERE file_url IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_statuses_media_url
    ON statuses (media_url)
    WHERE media_url IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_statuses_expires_at
    ON statuses (expires_at);

CREATE TABLE IF NOT EXISTS uploaded_files (
    file_url TEXT PRIMARY KEY,
    content_type VARCHAR(120) NOT NULL,
    data BYTEA NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
