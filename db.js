const fs = require("fs");
const path = require("path");
const { Pool } = require("pg");

const IS_SERVERLESS = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);

let _pool = null;
let _initPromise = null;

function isDatabaseConfigured() {
    return Boolean(process.env.DATABASE_URL && process.env.DATABASE_URL.trim());
}

function shouldUseSsl(connectionString) {
    if (process.env.DATABASE_SSL === "false" || connectionString.includes("sslmode=disable")) {
        return false;
    }
    if (process.env.DATABASE_SSL === "true" || connectionString.includes("sslmode=require")) {
        return true;
    }
    if (IS_SERVERLESS && !/localhost|127\.0\.0\.1/.test(connectionString)) {
        return true;
    }
    return false;
}

function getPool() {
    if (_pool) return _pool;
    if (!isDatabaseConfigured()) {
        throw new Error("DATABASE_URL environment variable is required.");
    }
    const connectionString = process.env.DATABASE_URL.trim();
    const useSsl = shouldUseSsl(connectionString);
    const hasExplicitSslMode = /[?&]sslmode=/i.test(connectionString);
    const poolConfig = {
        connectionString,
        max: Number(process.env.PG_POOL_MAX) || (IS_SERVERLESS ? 5 : 20),
        idleTimeoutMillis: 15000,
        connectionTimeoutMillis: 25000,
        keepAlive: true,
        keepAliveInitialDelayMillis: 10000
    };
    if (useSsl && (!hasExplicitSslMode || process.env.DATABASE_SSL_REJECT_UNAUTHORIZED === "false")) {
        poolConfig.ssl = { rejectUnauthorized: process.env.DATABASE_SSL_REJECT_UNAUTHORIZED !== "false" };
    }
    _pool = new Pool(poolConfig);
    _pool.on("error", (err) => {
        console.error("Unexpected PostgreSQL pool error:", err.message);
    });
    return _pool;
}

function isTransientConnectionError(err) {
    if (!err) return false;
    const codes = new Set(["ECONNRESET", "EPIPE", "ETIMEDOUT", "57P01", "57P02", "57P03"]);
    if (codes.has(err.code)) return true;
    return /Connection terminated|ECONNRESET|socket hang up|read ETIMEDOUT/i.test(String(err.message || ""));
}

const pool = {
    async query(...args) {
        try {
            return await getPool().query(...args);
        } catch (err) {
            if (isTransientConnectionError(err)) {
                return await getPool().query(...args);
            }
            throw err;
        }
    },
    connect: (...args) => getPool().connect(...args),
    end: () => (_pool ? _pool.end() : Promise.resolve())
};

async function initDatabase() {
    if (_initPromise) return _initPromise;
    _initPromise = (async () => {
        const schemaPath = path.join(__dirname, "schema.sql");
        const schemaSql = fs.readFileSync(schemaPath, "utf8");
        await pool.query(schemaSql);
    })().catch((err) => {
        _initPromise = null;
        throw err;
    });
    return _initPromise;
}

async function createUser({
    username,
    email,
    passwordHash,
    publicKeyJwk = null,
    keyFingerprint = null,
    encryptedKeyBundle = null,
    emailVerified = false
}) {
    const client = await pool.connect();
    try {
        await client.query("BEGIN");
        const result = await client.query(
            `INSERT INTO users (
                 username,
                 email,
                 password_hash,
                 public_key_jwk,
                 key_fingerprint,
                 key_version,
                 encrypted_key_bundle,
                 email_verified,
                 email_verified_at
             )
             VALUES ($1, $2, $3, $4, $5, 1, $6, $7, CASE WHEN $7 THEN NOW() ELSE NULL END)
             RETURNING
                 id,
                 username,
                 email,
                 public_key_jwk AS "publicKeyJwk",
                 key_fingerprint AS "keyFingerprint",
                 key_version AS "keyVersion",
                 encrypted_key_bundle AS "encryptedKeyBundle",
                 recovery_key_bundle AS "recoveryKeyBundle",
                 email_verified AS "emailVerified",
                 token_version AS "tokenVersion",
                 created_at`,
            [username, email, passwordHash, publicKeyJwk, keyFingerprint, encryptedKeyBundle, Boolean(emailVerified)]
        );
        const user = result.rows[0];
        if (publicKeyJwk && keyFingerprint) {
            await client.query(
                `INSERT INTO user_key_history (user_id, key_version, public_key_jwk, key_fingerprint)
                 VALUES ($1, 1, $2, $3)
                 ON CONFLICT (user_id, key_version) DO NOTHING`,
                [user.id, publicKeyJwk, keyFingerprint]
            );
        }
        await client.query("COMMIT");
        return user;
    } catch (err) {
        await client.query("ROLLBACK");
        throw err;
    } finally {
        client.release();
    }
}

async function findUserByEmail(email) {
    const result = await pool.query(
        `SELECT
             id,
             username,
             email,
             password_hash,
             public_key_jwk AS "publicKeyJwk",
             key_fingerprint AS "keyFingerprint",
             key_version AS "keyVersion",
             encrypted_key_bundle AS "encryptedKeyBundle",
             recovery_key_bundle AS "recoveryKeyBundle",
             email_verified AS "emailVerified",
             failed_login_attempts AS "failedLoginAttempts",
             locked_until AS "lockedUntil",
             token_version AS "tokenVersion",
             created_at
         FROM users
         WHERE LOWER(email) = LOWER($1)
         LIMIT 1`,
        [email]
    );
    return result.rows[0] || null;
}

async function findUserByUsername(username) {
    const result = await pool.query(
        `SELECT id, username, email, email_verified AS "emailVerified"
         FROM users
         WHERE LOWER(username) = LOWER($1)
         LIMIT 1`,
        [username]
    );
    return result.rows[0] || null;
}

async function findUserByIdentifier(identifier) {
    const result = await pool.query(
        `SELECT
             id,
             username,
             email,
             password_hash,
             public_key_jwk AS "publicKeyJwk",
             key_fingerprint AS "keyFingerprint",
             key_version AS "keyVersion",
             encrypted_key_bundle AS "encryptedKeyBundle",
             recovery_key_bundle AS "recoveryKeyBundle",
             email_verified AS "emailVerified",
             failed_login_attempts AS "failedLoginAttempts",
             locked_until AS "lockedUntil",
             token_version AS "tokenVersion",
             created_at
         FROM users
         WHERE LOWER(username) = LOWER($1) OR LOWER(email) = LOWER($1)
         LIMIT 1`,
        [identifier]
    );
    return result.rows[0] || null;
}

async function findUserById(userId) {
    const result = await pool.query(
        `SELECT
             id,
             username,
             email,
             password_hash,
             public_key_jwk AS "publicKeyJwk",
             key_fingerprint AS "keyFingerprint",
             key_version AS "keyVersion",
             encrypted_key_bundle AS "encryptedKeyBundle",
             recovery_key_bundle AS "recoveryKeyBundle",
             email_verified AS "emailVerified",
             token_version AS "tokenVersion",
             created_at
         FROM users
         WHERE id = $1
         LIMIT 1`,
        [userId]
    );
    return result.rows[0] || null;
}

async function setUserPublicKey(userId, publicKeyJwk, keyFingerprint, { rotate = false } = {}) {
    const client = await pool.connect();
    try {
        await client.query("BEGIN");
        const curRes = await client.query(
            `SELECT public_key_jwk AS "publicKeyJwk", key_fingerprint AS "keyFingerprint", key_version AS "keyVersion"
             FROM users WHERE id = $1 FOR UPDATE`,
            [userId]
        );
        const cur = curRes.rows[0];
        if (!cur) {
            await client.query("ROLLBACK");
            return null;
        }

        let nextVersion = cur.keyVersion || 1;
        if (cur.keyFingerprint && cur.keyFingerprint === keyFingerprint) {
            await client.query(
                `INSERT INTO user_key_history (user_id, key_version, public_key_jwk, key_fingerprint)
                 VALUES ($1, $2, $3, $4)
                 ON CONFLICT (user_id, key_version) DO NOTHING`,
                [userId, nextVersion, publicKeyJwk, keyFingerprint]
            );
            await client.query("COMMIT");
            return {
                id: userId,
                publicKeyJwk: cur.publicKeyJwk,
                keyFingerprint: cur.keyFingerprint,
                keyVersion: nextVersion
            };
        }

        if (cur.publicKeyJwk && !rotate) {
            // Preserve existing identity key unless rotation is explicitly requested
            await client.query("COMMIT");
            return {
                id: userId,
                publicKeyJwk: cur.publicKeyJwk,
                keyFingerprint: cur.keyFingerprint,
                keyVersion: nextVersion,
                conflictPreserved: true
            };
        }

        if (cur.publicKeyJwk && rotate) {
            nextVersion = (cur.keyVersion || 1) + 1;
        }

        const updated = await client.query(
            `UPDATE users
             SET public_key_jwk = $2, key_fingerprint = $3, key_version = $4
             WHERE id = $1
             RETURNING id, username, public_key_jwk AS "publicKeyJwk", key_fingerprint AS "keyFingerprint", key_version AS "keyVersion"`,
            [userId, publicKeyJwk, keyFingerprint, nextVersion]
        );
        await client.query(
            `INSERT INTO user_key_history (user_id, key_version, public_key_jwk, key_fingerprint)
             VALUES ($1, $2, $3, $4)
             ON CONFLICT (user_id, key_version)
             DO UPDATE SET public_key_jwk = EXCLUDED.public_key_jwk, key_fingerprint = EXCLUDED.key_fingerprint`,
            [userId, nextVersion, publicKeyJwk, keyFingerprint]
        );
        await client.query("COMMIT");
        return updated.rows[0] || null;
    } catch (err) {
        await client.query("ROLLBACK");
        throw err;
    } finally {
        client.release();
    }
}

async function setUserEncryptedKeyBundle(userId, encryptedKeyBundle) {
    await pool.query(
        `UPDATE users
         SET encrypted_key_bundle = $2
         WHERE id = $1`,
        [userId, encryptedKeyBundle]
    );
}

async function setUserRecoveryKeyBundle(userId, recoveryKeyBundle) {
    await pool.query(
        `UPDATE users
         SET recovery_key_bundle = $2
         WHERE id = $1`,
        [userId, recoveryKeyBundle]
    );
}

async function getUserKeyHistory(userId) {
    const result = await pool.query(
        `SELECT key_version AS "keyVersion", public_key_jwk AS "publicKeyJwk", key_fingerprint AS "keyFingerprint", created_at AS "createdAt"
         FROM user_key_history
         WHERE user_id = $1
         ORDER BY key_version ASC`,
        [userId]
    );
    return result.rows;
}

async function getUserPublicKey(userId) {
    const result = await pool.query(
        `SELECT id, username, public_key_jwk AS "publicKeyJwk", key_fingerprint AS "keyFingerprint", key_version AS "keyVersion"
         FROM users
         WHERE id = $1
         LIMIT 1`,
        [userId]
    );
    return result.rows[0] || null;
}

async function findUsersByIds(userIds) {
    if (!Array.isArray(userIds) || userIds.length === 0) {
        return [];
    }
    const result = await pool.query(
        `SELECT id, username
         FROM users
         WHERE id = ANY($1::int[]) AND email_verified = TRUE`,
        [userIds]
    );
    return result.rows;
}

async function listOtherUsers(currentUserId) {
    const result = await pool.query(
        `SELECT id, username, public_key_jwk AS "publicKeyJwk", key_fingerprint AS "keyFingerprint", key_version AS "keyVersion", created_at
         FROM users
         WHERE id <> $1 AND email_verified = TRUE
         ORDER BY LOWER(username) ASC`,
        [currentUserId]
    );
    return result.rows;
}

async function findOrCreateDirectConversation(userIdA, userIdB) {
    const client = await pool.connect();
    try {
        await client.query("BEGIN");

        const existing = await client.query(
            `SELECT c.id
             FROM conversations c
             JOIN conversation_participants p1 ON p1.conversation_id = c.id AND p1.user_id = $1
             JOIN conversation_participants p2 ON p2.conversation_id = c.id AND p2.user_id = $2
             WHERE c.is_group = FALSE
             LIMIT 1`,
            [userIdA, userIdB]
        );

        if (existing.rows[0]) {
            await client.query("COMMIT");
            return existing.rows[0].id;
        }

        const created = await client.query(
            `INSERT INTO conversations (is_group, created_by)
             VALUES (FALSE, $1)
             RETURNING id`,
            [userIdA]
        );
        const conversationId = created.rows[0].id;

        await client.query(
            `INSERT INTO conversation_participants (conversation_id, user_id, role)
             VALUES ($1, $2, 'member'), ($1, $3, 'member')`,
            [conversationId, userIdA, userIdB]
        );

        await client.query("COMMIT");
        return conversationId;
    } catch (err) {
        await client.query("ROLLBACK");
        throw err;
    } finally {
        client.release();
    }
}

async function createGroupConversation({ name, creatorId, memberIds }) {
    const client = await pool.connect();
    try {
        await client.query("BEGIN");

        const created = await client.query(
            `INSERT INTO conversations (is_group, name, created_by)
             VALUES (TRUE, $1, $2)
             RETURNING id, name, is_group AS "isGroup", created_by AS "createdBy", created_at AS "createdAt"`,
            [name, creatorId]
        );
        const conversation = created.rows[0];

        await client.query(
            `INSERT INTO conversation_participants (conversation_id, user_id, role)
             VALUES ($1, $2, 'admin')`,
            [conversation.id, creatorId]
        );

        const uniqueOtherIds = Array.from(new Set(memberIds.map(Number)))
            .filter(id => Number.isInteger(id) && id > 0 && id !== Number(creatorId));

        for (const memberId of uniqueOtherIds) {
            await client.query(
                `INSERT INTO conversation_participants (conversation_id, user_id, role)
                 VALUES ($1, $2, 'member')
                 ON CONFLICT (conversation_id, user_id) DO NOTHING`,
                [conversation.id, memberId]
            );
        }

        await client.query("COMMIT");
        return conversation;
    } catch (err) {
        await client.query("ROLLBACK");
        throw err;
    } finally {
        client.release();
    }
}

async function getUserConversations(userId) {
    const result = await pool.query(
        `SELECT
             c.id AS "conversationId",
             c.is_group AS "isGroup",
             c.name AS "groupName",
             c.created_by AS "createdBy",
             self_part.role AS "myRole",
             self_part.is_archived AS "isArchived",
             other_user.id AS "partnerId",
             other_user.username AS "partnerName",
             other_user.public_key_jwk AS "partnerPublicKeyJwk",
             other_user.key_fingerprint AS "partnerKeyFingerprint",
             other_user.key_version AS "partnerKeyVersion",
             COALESCE(
                 (
                     SELECT MAX(cp_other.last_read_message_id)
                     FROM conversation_participants cp_other
                     WHERE cp_other.conversation_id = c.id
                       AND cp_other.user_id <> $1
                 ),
                 0
             ) AS "otherMaxReadId",
             (
                 SELECT json_agg(
                     json_build_object(
                         'id', u.id,
                         'username', u.username,
                         'role', cp.role,
                         'publicKeyJwk', u.public_key_jwk,
                         'keyFingerprint', u.key_fingerprint,
                         'keyVersion', u.key_version
                     )
                     ORDER BY CASE WHEN cp.role = 'admin' THEN 0 ELSE 1 END, LOWER(u.username)
                 )
                 FROM conversation_participants cp
                 JOIN users u ON u.id = cp.user_id
                 WHERE cp.conversation_id = c.id
             ) AS "members",
             last_msg.body AS "lastMessage",
             last_msg.is_encrypted AS "lastIsEncrypted",
             last_msg.encrypted_payload AS "lastEncryptedPayload",
             last_msg.message_type AS "lastMessageType",
             last_msg.file_name AS "lastFileName",
             last_msg.is_deleted AS "lastIsDeleted",
             last_msg.sender_username AS "lastSenderName",
             last_msg.created_at AS "lastMessageAt"
         FROM conversations c
         JOIN conversation_participants self_part
           ON self_part.conversation_id = c.id AND self_part.user_id = $1
         LEFT JOIN LATERAL (
             SELECT u.id, u.username, u.public_key_jwk, u.key_fingerprint, u.key_version
             FROM conversation_participants cp
             JOIN users u ON u.id = cp.user_id
             WHERE c.is_group = FALSE
               AND cp.conversation_id = c.id
               AND cp.user_id <> $1
             LIMIT 1
         ) other_user ON TRUE
         LEFT JOIN LATERAL (
             SELECT m.body, m.is_encrypted, m.encrypted_payload, m.message_type, m.file_name, m.is_deleted, m.created_at, su.username AS sender_username
             FROM messages m
             JOIN users su ON su.id = m.sender_id
             WHERE m.conversation_id = c.id
               AND NOT EXISTS (
                   SELECT 1 FROM message_hidden_for mh
                   WHERE mh.message_id = m.id AND mh.user_id = $1
               )
             ORDER BY m.created_at DESC, m.id DESC
             LIMIT 1
         ) last_msg ON TRUE
         ORDER BY COALESCE(last_msg.created_at, c.created_at) DESC, c.id DESC`,
        [userId]
    );
    return result.rows;
}

async function getConversationById(conversationId) {
    const result = await pool.query(
        `SELECT id, is_group AS "isGroup", name, created_by AS "createdBy", created_at AS "createdAt"
         FROM conversations
         WHERE id = $1
         LIMIT 1`,
        [conversationId]
    );
    return result.rows[0] || null;
}

async function getConversationMembers(conversationId) {
    const result = await pool.query(
        `SELECT u.id, u.username, u.public_key_jwk AS "publicKeyJwk", u.key_fingerprint AS "keyFingerprint", u.key_version AS "keyVersion", cp.role, cp.joined_at AS "joinedAt"
         FROM conversation_participants cp
         JOIN users u ON u.id = cp.user_id
         WHERE cp.conversation_id = $1
         ORDER BY CASE WHEN cp.role = 'admin' THEN 0 ELSE 1 END, LOWER(u.username) ASC`,
        [conversationId]
    );
    return result.rows;
}

async function addConversationMember(conversationId, userId) {
    await pool.query(
        `INSERT INTO conversation_participants (conversation_id, user_id, role)
         VALUES ($1, $2, 'member')
         ON CONFLICT (conversation_id, user_id) DO NOTHING`,
        [conversationId, userId]
    );
}

async function removeConversationMember(conversationId, userId) {
    await pool.query(
        `DELETE FROM conversation_participants
         WHERE conversation_id = $1 AND user_id = $2`,
        [conversationId, userId]
    );
}

async function setConversationArchived(conversationId, userId, isArchived) {
    const result = await pool.query(
        `UPDATE conversation_participants
         SET is_archived = $3
         WHERE conversation_id = $1 AND user_id = $2
         RETURNING is_archived AS "isArchived"`,
        [conversationId, userId, Boolean(isArchived)]
    );
    return result.rows[0] || null;
}

async function markConversationRead(conversationId, userId) {
    const latestRes = await pool.query(
        `SELECT COALESCE(MAX(id), 0) AS "maxId"
         FROM messages
         WHERE conversation_id = $1`,
        [conversationId]
    );
    const maxId = latestRes.rows[0]?.maxId || 0;

    await pool.query(
        `UPDATE conversation_participants
         SET last_read_message_id = GREATEST(last_read_message_id, $3)
         WHERE conversation_id = $1 AND user_id = $2`,
        [conversationId, userId, maxId]
    );

    return maxId;
}

async function upsertConversationKeys(conversationId, senderId, entries, { keyVersion = 1, senderPublicKeyJwk = null, onlyIfMissing = false } = {}) {
    const client = await pool.connect();
    try {
        await client.query("BEGIN");
        const senderRes = await client.query(`SELECT public_key_jwk FROM users WHERE id = $1 LIMIT 1`, [senderId]);
        const resolvedSenderJwk = senderPublicKeyJwk || senderRes.rows[0]?.public_key_jwk || null;

        if (onlyIfMissing) {
            const existing = await client.query(
                `SELECT 1 FROM conversation_keys WHERE conversation_id = $1 AND key_version = $2 LIMIT 1`,
                [conversationId, keyVersion]
            );
            if (existing.rowCount > 0) {
                await client.query("COMMIT");
                return { created: false, keyVersion };
            }
        }

        for (const entry of entries) {
            await client.query(
                `INSERT INTO conversation_keys (conversation_id, user_id, key_version, sender_id, sender_public_key_jwk, encrypted_key, iv)
                 VALUES ($1, $2, $3, $4, $5, $6, $7)
                 ON CONFLICT (conversation_id, user_id, key_version)
                 DO UPDATE SET sender_id = EXCLUDED.sender_id,
                               sender_public_key_jwk = EXCLUDED.sender_public_key_jwk,
                               encrypted_key = EXCLUDED.encrypted_key,
                               iv = EXCLUDED.iv,
                               created_at = NOW()`,
                [conversationId, entry.userId, keyVersion, senderId, resolvedSenderJwk, entry.encryptedKey, entry.iv]
            );
        }
        await client.query("COMMIT");
        return { created: true, keyVersion };
    } catch (err) {
        await client.query("ROLLBACK");
        throw err;
    } finally {
        client.release();
    }
}

async function getConversationKeyForUser(conversationId, userId, keyVersion = null) {
    const versionClause = keyVersion ? `AND ck.key_version = $3` : "";
    const params = keyVersion ? [conversationId, userId, Number(keyVersion)] : [conversationId, userId];
    const result = await pool.query(
        `SELECT
             ck.conversation_id AS "conversationId",
             ck.user_id AS "userId",
             ck.key_version AS "keyVersion",
             ck.sender_id AS "senderId",
             COALESCE(ck.sender_public_key_jwk, u.public_key_jwk) AS "senderPublicKeyJwk",
             ck.encrypted_key AS "encryptedKey",
             ck.iv
         FROM conversation_keys ck
         LEFT JOIN users u ON u.id = ck.sender_id
         WHERE ck.conversation_id = $1 AND ck.user_id = $2 ${versionClause}
         ORDER BY ck.key_version DESC
         LIMIT 1`,
        params
    );
    return result.rows[0] || null;
}

async function getConversationKeyVersionsForUser(conversationId, userId) {
    const result = await pool.query(
        `SELECT
             ck.conversation_id AS "conversationId",
             ck.user_id AS "userId",
             ck.key_version AS "keyVersion",
             ck.sender_id AS "senderId",
             COALESCE(ck.sender_public_key_jwk, u.public_key_jwk) AS "senderPublicKeyJwk",
             ck.encrypted_key AS "encryptedKey",
             ck.iv
         FROM conversation_keys ck
         LEFT JOIN users u ON u.id = ck.sender_id
         WHERE ck.conversation_id = $1 AND ck.user_id = $2
         ORDER BY ck.key_version DESC`,
        [conversationId, userId]
    );
    return result.rows;
}

async function getConversationMemberKeyHistories(conversationId) {
    const result = await pool.query(
        `SELECT kh.user_id AS "userId", kh.key_version AS "keyVersion", kh.public_key_jwk AS "publicKeyJwk", kh.key_fingerprint AS "keyFingerprint"
         FROM conversation_participants cp
         JOIN user_key_history kh ON kh.user_id = cp.user_id
         WHERE cp.conversation_id = $1
         ORDER BY kh.user_id ASC, kh.key_version ASC`,
        [conversationId]
    );
    return result.rows;
}

async function isUserInConversation(conversationId, userId) {
    const result = await pool.query(
        `SELECT 1
         FROM conversation_participants
         WHERE conversation_id = $1 AND user_id = $2
         LIMIT 1`,
        [conversationId, userId]
    );
    return result.rowCount > 0;
}

async function getConversationParticipantIds(conversationId) {
    const result = await pool.query(
        `SELECT user_id
         FROM conversation_participants
         WHERE conversation_id = $1`,
        [conversationId]
    );
    return result.rows.map(row => row.user_id);
}

async function getConversationMemberRole(conversationId, userId) {
    const result = await pool.query(
        `SELECT role
         FROM conversation_participants
         WHERE conversation_id = $1 AND user_id = $2
         LIMIT 1`,
        [conversationId, userId]
    );
    return result.rows[0]?.role || null;
}

async function getPeerUserIdsForUser(userId) {
    const result = await pool.query(
        `SELECT DISTINCT cp2.user_id
         FROM conversation_participants cp1
         JOIN conversation_participants cp2
           ON cp2.conversation_id = cp1.conversation_id
         WHERE cp1.user_id = $1 AND cp2.user_id <> $1`,
        [userId]
    );
    return result.rows.map(row => row.user_id);
}

async function canUserAccessUpload(fileUrl, userId) {
    const result = await pool.query(
        `SELECT (
            EXISTS (
                SELECT 1
                FROM messages m
                JOIN conversation_participants cp
                  ON cp.conversation_id = m.conversation_id AND cp.user_id = $2
                WHERE m.file_url = $1
                  AND m.is_deleted = FALSE
                  AND NOT EXISTS (
                      SELECT 1 FROM message_hidden_for mh
                      WHERE mh.message_id = m.id AND mh.user_id = $2
                  )
            )
            OR EXISTS (
                SELECT 1
                FROM statuses s
                WHERE s.media_url = $1
                  AND s.expires_at > NOW()
            )
        ) AS allowed`,
        [fileUrl, userId]
    );
    return Boolean(result.rows[0]?.allowed);
}

async function getConversationMessages(conversationId, userId = null, limit = 100) {
    const hasUser = Number.isInteger(Number(userId)) && Number(userId) > 0;
    const params = hasUser ? [conversationId, Number(userId), limit] : [conversationId, limit];
    const hiddenClause = hasUser
        ? `AND NOT EXISTS (
               SELECT 1 FROM message_hidden_for mh
               WHERE mh.message_id = m.id AND mh.user_id = $2
           )`
        : "";
    const limitParam = hasUser ? "$3" : "$2";

    const result = await pool.query(
        `SELECT * FROM (
             SELECT
                 m.id,
                 m.conversation_id AS "conversationId",
                 m.sender_id AS "senderId",
                 u.username AS "senderUsername",
                 m.body AS "text",
                 m.is_encrypted AS "isEncrypted",
                 m.encrypted_payload AS "encryptedPayload",
                 m.message_type AS "messageType",
                 m.file_url AS "fileUrl",
                 m.file_name AS "fileName",
                 m.file_mime AS "fileMime",
                 m.file_size AS "fileSize",
                 m.edited_at AS "editedAt",
                 m.is_deleted AS "isDeleted",
                 m.created_at AS "createdAt",
                 COALESCE(
                     (
                         SELECT json_agg(
                             json_build_object(
                                 'emoji', r.emoji,
                                 'count', r.cnt,
                                 'userIds', r.user_ids
                             )
                             ORDER BY r.cnt DESC, r.emoji ASC
                         )
                         FROM (
                             SELECT emoji, COUNT(*)::int AS cnt, json_agg(user_id ORDER BY created_at ASC) AS user_ids
                             FROM message_reactions
                             WHERE message_id = m.id
                             GROUP BY emoji
                         ) r
                     ),
                     '[]'::json
                 ) AS "reactions"
             FROM messages m
             JOIN users u ON u.id = m.sender_id
             WHERE m.conversation_id = $1
               ${hiddenClause}
             ORDER BY m.created_at DESC, m.id DESC
             LIMIT ${limitParam}
         ) latest
         ORDER BY latest."createdAt" ASC, latest.id ASC`,
        params
    );
    return result.rows;
}

async function getMessageById(messageId) {
    const result = await pool.query(
        `SELECT
             m.id,
             m.conversation_id AS "conversationId",
             m.sender_id AS "senderId",
             u.username AS "senderUsername",
             m.body AS "text",
             m.is_encrypted AS "isEncrypted",
             m.encrypted_payload AS "encryptedPayload",
             m.message_type AS "messageType",
             m.file_url AS "fileUrl",
             m.file_name AS "fileName",
             m.file_mime AS "fileMime",
             m.file_size AS "fileSize",
             m.edited_at AS "editedAt",
             m.is_deleted AS "isDeleted",
             m.created_at AS "createdAt"
         FROM messages m
         JOIN users u ON u.id = m.sender_id
         WHERE m.id = $1
         LIMIT 1`,
        [messageId]
    );
    return result.rows[0] || null;
}

async function saveMessage({
    conversationId,
    senderId,
    body = "",
    isEncrypted = false,
    encryptedPayload = null,
    messageType = "text",
    fileUrl = null,
    fileName = null,
    fileMime = null,
    fileSize = null
}) {
    const result = await pool.query(
        `INSERT INTO messages (
             conversation_id, sender_id, body, is_encrypted, encrypted_payload,
             message_type, file_url, file_name, file_mime, file_size
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
         RETURNING
             id,
             conversation_id AS "conversationId",
             sender_id AS "senderId",
             body AS "text",
             is_encrypted AS "isEncrypted",
             encrypted_payload AS "encryptedPayload",
             message_type AS "messageType",
             file_url AS "fileUrl",
             file_name AS "fileName",
             file_mime AS "fileMime",
             file_size AS "fileSize",
             edited_at AS "editedAt",
             is_deleted AS "isDeleted",
             created_at AS "createdAt"`,
        [conversationId, senderId, body, Boolean(isEncrypted), encryptedPayload, messageType, fileUrl, fileName, fileMime, fileSize]
    );
    return { ...result.rows[0], reactions: [] };
}

async function editMessage(messageId, { body = "", isEncrypted = false, encryptedPayload = null }) {
    const result = await pool.query(
        `UPDATE messages
         SET body = $2,
             is_encrypted = $3,
             encrypted_payload = $4,
             edited_at = NOW()
         WHERE id = $1 AND is_deleted = FALSE
         RETURNING
             id,
             conversation_id AS "conversationId",
             body AS "text",
             is_encrypted AS "isEncrypted",
             encrypted_payload AS "encryptedPayload",
             edited_at AS "editedAt"`,
        [messageId, body, Boolean(isEncrypted), encryptedPayload]
    );
    return result.rows[0] || null;
}

async function softDeleteMessage(messageId) {
    const client = await pool.connect();
    try {
        await client.query("BEGIN");
        await client.query(`DELETE FROM message_reactions WHERE message_id = $1`, [messageId]);
        const result = await client.query(
            `UPDATE messages
             SET is_deleted = TRUE,
                 body = '',
                 is_encrypted = FALSE,
                 encrypted_payload = NULL,
                 file_url = NULL,
                 file_name = NULL,
                 file_mime = NULL,
                 file_size = NULL
             WHERE id = $1
             RETURNING id, conversation_id AS "conversationId", is_deleted AS "isDeleted"`,
            [messageId]
        );
        await client.query("COMMIT");
        return result.rows[0] || null;
    } catch (err) {
        await client.query("ROLLBACK");
        throw err;
    } finally {
        client.release();
    }
}

async function hideMessageForUser(messageId, userId) {
    await pool.query(
        `INSERT INTO message_hidden_for (message_id, user_id)
         VALUES ($1, $2)
         ON CONFLICT (message_id, user_id) DO NOTHING`,
        [messageId, userId]
    );
}

async function getMessageReactions(messageId) {
    const result = await pool.query(
        `SELECT emoji, COUNT(*)::int AS count, json_agg(user_id ORDER BY created_at ASC) AS "userIds"
         FROM message_reactions
         WHERE message_id = $1
         GROUP BY emoji
         ORDER BY COUNT(*) DESC, emoji ASC`,
        [messageId]
    );
    return result.rows;
}

async function toggleReaction(messageId, userId, emoji) {
    const existing = await pool.query(
        `SELECT emoji
         FROM message_reactions
         WHERE message_id = $1 AND user_id = $2
         LIMIT 1`,
        [messageId, userId]
    );

    if (existing.rows[0] && existing.rows[0].emoji === emoji) {
        await pool.query(
            `DELETE FROM message_reactions
             WHERE message_id = $1 AND user_id = $2`,
            [messageId, userId]
        );
    } else {
        await pool.query(
            `INSERT INTO message_reactions (message_id, user_id, emoji)
             VALUES ($1, $2, $3)
             ON CONFLICT (message_id, user_id)
             DO UPDATE SET emoji = EXCLUDED.emoji, created_at = NOW()`,
            [messageId, userId, emoji]
        );
    }

    return getMessageReactions(messageId);
}

async function searchConversationMessages(conversationId, queryText, userId = null, limit = 50) {
    const pattern = `%${queryText}%`;
    const hasUser = Number.isInteger(Number(userId)) && Number(userId) > 0;
    const params = hasUser ? [conversationId, pattern, Number(userId), limit] : [conversationId, pattern, limit];
    const hiddenClause = hasUser
        ? `AND NOT EXISTS (
               SELECT 1 FROM message_hidden_for mh
               WHERE mh.message_id = m.id AND mh.user_id = $3
           )`
        : "";
    const limitParam = hasUser ? "$4" : "$3";

    const result = await pool.query(
        `SELECT
             m.id,
             m.conversation_id AS "conversationId",
             m.sender_id AS "senderId",
             u.username AS "senderUsername",
             m.body AS "text",
             m.message_type AS "messageType",
             m.file_name AS "fileName",
             m.created_at AS "createdAt"
         FROM messages m
         JOIN users u ON u.id = m.sender_id
         WHERE m.conversation_id = $1
           AND m.is_deleted = FALSE
           AND m.is_encrypted = FALSE
           ${hiddenClause}
           AND (m.body ILIKE $2 OR COALESCE(m.file_name, '') ILIKE $2)
         ORDER BY m.created_at DESC, m.id DESC
         LIMIT ${limitParam}`,
        params
    );
    return result.rows;
}

async function createStatus({ userId, content = "", backgroundColor = "#7661e8", mediaUrl = null, mediaType = "text" }) {
    const result = await pool.query(
        `INSERT INTO statuses (user_id, content, background_color, media_url, media_type)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING
             id,
             user_id AS "userId",
             content,
             background_color AS "backgroundColor",
             media_url AS "mediaUrl",
             media_type AS "mediaType",
             created_at AS "createdAt",
             expires_at AS "expiresAt"`,
        [userId, content, backgroundColor, mediaUrl, mediaType]
    );
    return result.rows[0];
}

async function getActiveStatuses(viewerId) {
    const result = await pool.query(
        `SELECT
             s.id,
             s.user_id AS "userId",
             u.username,
             s.content,
             s.background_color AS "backgroundColor",
             s.media_url AS "mediaUrl",
             s.media_type AS "mediaType",
             s.created_at AS "createdAt",
             s.expires_at AS "expiresAt",
             EXISTS (
                 SELECT 1 FROM status_views sv
                 WHERE sv.status_id = s.id AND sv.viewer_id = $1
             ) AS "viewedByMe",
             (
                 SELECT COUNT(*)::int
                 FROM status_views sv
                 WHERE sv.status_id = s.id AND sv.viewer_id <> s.user_id
             ) AS "viewCount"
         FROM statuses s
         JOIN users u ON u.id = s.user_id
         WHERE s.expires_at > NOW()
         ORDER BY s.created_at DESC, s.id DESC`,
        [viewerId]
    );
    return result.rows;
}

async function getStatusById(statusId) {
    const result = await pool.query(
        `SELECT id, user_id AS "userId", media_url AS "mediaUrl"
         FROM statuses
         WHERE id = $1
         LIMIT 1`,
        [statusId]
    );
    return result.rows[0] || null;
}

async function recordStatusView(statusId, viewerId) {
    await pool.query(
        `INSERT INTO status_views (status_id, viewer_id)
         VALUES ($1, $2)
         ON CONFLICT (status_id, viewer_id) DO NOTHING`,
        [statusId, viewerId]
    );
    const countRes = await pool.query(
        `SELECT COUNT(*)::int AS "viewCount"
         FROM status_views sv
         JOIN statuses s ON s.id = sv.status_id
         WHERE sv.status_id = $1 AND sv.viewer_id <> s.user_id`,
        [statusId]
    );
    return countRes.rows[0]?.viewCount || 0;
}

async function deleteStatus(statusId) {
    await pool.query(`DELETE FROM statuses WHERE id = $1`, [statusId]);
}

async function cleanupExpiredStatuses() {
    const result = await pool.query(
        `DELETE FROM statuses
         WHERE expires_at <= NOW()
         RETURNING media_url AS "mediaUrl"`
    );
    return result.rows.map(r => r.mediaUrl).filter(Boolean);
}

async function saveUploadedBlob(fileUrl, contentType, buffer) {
    await pool.query(
        `INSERT INTO uploaded_files (file_url, content_type, data)
         VALUES ($1, $2, $3)
         ON CONFLICT (file_url)
         DO UPDATE SET content_type = EXCLUDED.content_type, data = EXCLUDED.data`,
        [fileUrl, contentType, buffer]
    );
}

async function getUploadedBlob(fileUrl) {
    const result = await pool.query(
        `SELECT content_type AS "contentType", data
         FROM uploaded_files
         WHERE file_url = $1
         LIMIT 1`,
        [fileUrl]
    );
    return result.rows[0] || null;
}

async function deleteUploadedBlob(fileUrl) {
    await pool.query(`DELETE FROM uploaded_files WHERE file_url = $1`, [fileUrl]);
}

async function createCallLog({ conversationId, callerId, calleeId, callType = "audio", status = "missed", seenByCallee = false }) {
    const result = await pool.query(
        `INSERT INTO call_logs (conversation_id, caller_id, callee_id, call_type, status, seen_by_callee)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING
             id,
             conversation_id AS "conversationId",
             caller_id AS "callerId",
             callee_id AS "calleeId",
             call_type AS "callType",
             status,
             seen_by_callee AS "seenByCallee",
             created_at AS "createdAt"`,
        [conversationId, callerId, calleeId, callType, status, Boolean(seenByCallee)]
    );
    return result.rows[0];
}

async function getUnseenMissedCalls(userId) {
    const result = await pool.query(
        `SELECT
             cl.id,
             cl.conversation_id AS "conversationId",
             cl.caller_id AS "callerId",
             u.username AS "callerUsername",
             cl.call_type AS "callType",
             cl.status,
             cl.created_at AS "createdAt"
         FROM call_logs cl
         JOIN users u ON u.id = cl.caller_id
         WHERE cl.callee_id = $1
           AND cl.seen_by_callee = FALSE
           AND cl.status IN ('missed', 'declined')
         ORDER BY cl.created_at DESC, cl.id DESC`,
        [userId]
    );
    return result.rows;
}

async function markMissedCallsSeen(userId) {
    await pool.query(
        `UPDATE call_logs
         SET seen_by_callee = TRUE
         WHERE callee_id = $1 AND seen_by_callee = FALSE`,
        [userId]
    );
}

async function recordFailedLogin(userId, maxAttempts = 5, lockMinutes = 15) {
    const result = await pool.query(
        `UPDATE users
         SET failed_login_attempts = failed_login_attempts + 1,
             locked_until = CASE
                 WHEN failed_login_attempts + 1 >= $2 THEN NOW() + ($3 * INTERVAL '1 minute')
                 ELSE locked_until
             END
         WHERE id = $1
         RETURNING failed_login_attempts AS "failedAttempts", locked_until AS "lockedUntil"`,
        [userId, maxAttempts, lockMinutes]
    );
    return result.rows[0] || null;
}

async function clearFailedLogins(userId) {
    await pool.query(
        `UPDATE users
         SET failed_login_attempts = 0, locked_until = NULL
         WHERE id = $1`,
        [userId]
    );
}

async function getLatestVerificationCode(email, purpose) {
    const result = await pool.query(
        `SELECT id, user_id AS "userId", email, purpose, code_hash AS "codeHash", attempts, max_attempts AS "maxAttempts", expires_at AS "expiresAt", consumed_at AS "consumedAt", created_at AS "createdAt"
         FROM verification_codes
         WHERE LOWER(email) = LOWER($1) AND purpose = $2
         ORDER BY created_at DESC, id DESC
         LIMIT 1`,
        [email, purpose]
    );
    return result.rows[0] || null;
}

async function createVerificationCode({ userId, email, purpose, codeHash, ttlMinutes = 10, maxAttempts = 5 }) {
    const client = await pool.connect();
    try {
        await client.query("BEGIN");
        await client.query(
            `UPDATE verification_codes
             SET consumed_at = NOW()
             WHERE LOWER(email) = LOWER($1) AND purpose = $2 AND consumed_at IS NULL`,
            [email, purpose]
        );
        const result = await client.query(
            `INSERT INTO verification_codes (user_id, email, purpose, code_hash, max_attempts, expires_at)
             VALUES ($1, $2, $3, $4, $5, NOW() + ($6 * INTERVAL '1 minute'))
             RETURNING id, expires_at AS "expiresAt", created_at AS "createdAt"`,
            [userId || null, email.toLowerCase(), purpose, codeHash, maxAttempts, ttlMinutes]
        );
        await client.query("COMMIT");
        return result.rows[0];
    } catch (err) {
        await client.query("ROLLBACK");
        throw err;
    } finally {
        client.release();
    }
}

async function incrementVerificationAttempt(codeId) {
    const result = await pool.query(
        `UPDATE verification_codes
         SET attempts = attempts + 1,
             consumed_at = CASE WHEN attempts + 1 >= max_attempts THEN NOW() ELSE consumed_at END
         WHERE id = $1
         RETURNING attempts, max_attempts AS "maxAttempts", consumed_at AS "consumedAt"`,
        [codeId]
    );
    return result.rows[0] || null;
}

async function consumeVerificationCode(codeId) {
    await pool.query(
        `UPDATE verification_codes SET consumed_at = NOW() WHERE id = $1`,
        [codeId]
    );
}

async function markUserEmailVerified(userId) {
    const result = await pool.query(
        `UPDATE users
         SET email_verified = TRUE,
             email_verified_at = COALESCE(email_verified_at, NOW()),
             failed_login_attempts = 0,
             locked_until = NULL
         WHERE id = $1
         RETURNING
             id, username, email,
             public_key_jwk AS "publicKeyJwk",
             key_fingerprint AS "keyFingerprint",
             key_version AS "keyVersion",
             encrypted_key_bundle AS "encryptedKeyBundle",
             recovery_key_bundle AS "recoveryKeyBundle",
             email_verified AS "emailVerified",
             token_version AS "tokenVersion"`,
        [userId]
    );
    return result.rows[0] || null;
}

async function updateUserPassword({ userId, passwordHash, encryptedKeyBundle = undefined, resetKeyIfProvided = null }) {
    const client = await pool.connect();
    try {
        await client.query("BEGIN");
        const setParts = [
            "password_hash = $2",
            "token_version = token_version + 1",
            "failed_login_attempts = 0",
            "locked_until = NULL",
            "password_changed_at = NOW()",
            "email_verified = TRUE",
            "email_verified_at = COALESCE(email_verified_at, NOW())"
        ];
        const params = [userId, passwordHash];
        if (encryptedKeyBundle !== undefined) {
            params.push(encryptedKeyBundle);
            setParts.push(`encrypted_key_bundle = $${params.length}`);
        }
        if (resetKeyIfProvided && resetKeyIfProvided.publicKeyJwk && resetKeyIfProvided.keyFingerprint) {
            const cur = await client.query(`SELECT key_version FROM users WHERE id = $1 FOR UPDATE`, [userId]);
            const nextVer = (cur.rows[0]?.key_version || 1) + 1;
            params.push(resetKeyIfProvided.publicKeyJwk, resetKeyIfProvided.keyFingerprint, nextVer);
            setParts.push(`public_key_jwk = $${params.length - 2}`, `key_fingerprint = $${params.length - 1}`, `key_version = $${params.length}`);
            await client.query(
                `INSERT INTO user_key_history (user_id, key_version, public_key_jwk, key_fingerprint)
                 VALUES ($1, $2, $3, $4)
                 ON CONFLICT (user_id, key_version) DO NOTHING`,
                [userId, nextVer, resetKeyIfProvided.publicKeyJwk, resetKeyIfProvided.keyFingerprint]
            );
        }

        const result = await client.query(
            `UPDATE users
             SET ${setParts.join(", ")}
             WHERE id = $1
             RETURNING
                 id, username, email,
                 public_key_jwk AS "publicKeyJwk",
                 key_fingerprint AS "keyFingerprint",
                 key_version AS "keyVersion",
                 encrypted_key_bundle AS "encryptedKeyBundle",
                 recovery_key_bundle AS "recoveryKeyBundle",
                 email_verified AS "emailVerified",
                 token_version AS "tokenVersion"`,
            params
        );
        await client.query("COMMIT");
        return result.rows[0] || null;
    } catch (err) {
        await client.query("ROLLBACK");
        throw err;
    } finally {
        client.release();
    }
}

async function incrementTokenVersion(userId) {
    const result = await pool.query(
        `UPDATE users
         SET token_version = token_version + 1
         WHERE id = $1
         RETURNING token_version AS "tokenVersion"`,
        [userId]
    );
    return result.rows[0]?.tokenVersion || null;
}

async function revokeTokenJti(jti, userId, expiresAt) {
    if (!jti) return;
    await pool.query(
        `INSERT INTO revoked_tokens (jti, user_id, expires_at)
         VALUES ($1, $2, $3)
         ON CONFLICT (jti) DO NOTHING`,
        [jti, userId || null, expiresAt || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)]
    );
}

async function isTokenJtiRevoked(jti) {
    if (!jti) return false;
    const result = await pool.query(
        `SELECT 1 FROM revoked_tokens WHERE jti = $1 AND expires_at > NOW() LIMIT 1`,
        [jti]
    );
    return result.rowCount > 0;
}

async function cleanupExpiredAuthArtifacts() {
    await pool.query(`DELETE FROM revoked_tokens WHERE expires_at <= NOW()`);
    await pool.query(`DELETE FROM verification_codes WHERE expires_at < NOW() - INTERVAL '1 day'`);
}

module.exports = {
    pool,
    isDatabaseConfigured,
    initDatabase,
    createUser,
    findUserByEmail,
    findUserByUsername,
    findUserByIdentifier,
    findUserById,
    setUserPublicKey,
    setUserEncryptedKeyBundle,
    setUserRecoveryKeyBundle,
    getUserKeyHistory,
    getUserPublicKey,
    findUsersByIds,
    listOtherUsers,
    findOrCreateDirectConversation,
    createGroupConversation,
    getUserConversations,
    getConversationById,
    getConversationMembers,
    addConversationMember,
    removeConversationMember,
    setConversationArchived,
    markConversationRead,
    upsertConversationKeys,
    getConversationKeyForUser,
    getConversationKeyVersionsForUser,
    getConversationMemberKeyHistories,
    isUserInConversation,
    getConversationParticipantIds,
    getConversationMemberRole,
    getPeerUserIdsForUser,
    canUserAccessUpload,
    getConversationMessages,
    getMessageById,
    saveMessage,
    editMessage,
    softDeleteMessage,
    hideMessageForUser,
    getMessageReactions,
    toggleReaction,
    searchConversationMessages,
    createStatus,
    getActiveStatuses,
    getStatusById,
    recordStatusView,
    deleteStatus,
    cleanupExpiredStatuses,
    saveUploadedBlob,
    getUploadedBlob,
    deleteUploadedBlob,
    createCallLog,
    getUnseenMissedCalls,
    markMissedCallsSeen,
    recordFailedLogin,
    clearFailedLogins,
    getLatestVerificationCode,
    createVerificationCode,
    incrementVerificationAttempt,
    consumeVerificationCode,
    markUserEmailVerified,
    updateUserPassword,
    incrementTokenVersion,
    revokeTokenJti,
    isTokenJtiRevoked,
    cleanupExpiredAuthArtifacts
};
