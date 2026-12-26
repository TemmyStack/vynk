require("dotenv").config();

const fs = require("fs");
const os = require("os");
const path = require("path");
const crypto = require("crypto");
const zlib = require("zlib");
const http = require("http");
const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const multer = require("multer");
const { Server } = require("socket.io");
const db = require("./db");
const { generateAiAssist } = require("./ai");
const mailer = require("./mailer");

const PORT = Number(process.env.PORT) || 3000;
const IS_SERVERLESS = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
const JWT_SECRET = process.env.JWT_SECRET || "";
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "7d";
const MAX_USERNAME_LENGTH = 32;
const MAX_GROUP_NAME_LENGTH = 60;
const MAX_MESSAGE_LENGTH = 2000;
const MAX_STATUS_LENGTH = 500;
const MAX_UPLOAD_BYTES = IS_SERVERLESS ? 4 * 1024 * 1024 : 15 * 1024 * 1024;
const MAX_UPLOAD_MB = Math.round(MAX_UPLOAD_BYTES / (1024 * 1024));
const UPLOADS_DIR = IS_SERVERLESS
    ? path.join(os.tmpdir(), "vynk-uploads")
    : path.join(__dirname, "uploads");
const ALLOWED_REACTIONS = new Set(["👍", "❤️", "😂", "😮", "😢", "🙏"]);

function getMissingConfigVars() {
    const missing = [];
    if (!db.isDatabaseConfigured()) {
        missing.push("DATABASE_URL");
    }
    if (!JWT_SECRET || JWT_SECRET.length < 16) {
        missing.push("JWT_SECRET");
    } else if (
        (process.env.NODE_ENV === "production" || IS_SERVERLESS) &&
        /change[_-]?this|change[_-]?me/i.test(JWT_SECRET)
    ) {
        missing.push("JWT_SECRET (placeholder rejected in production)");
    }
    return missing;
}

if (!IS_SERVERLESS) {
    if (!JWT_SECRET || JWT_SECRET.length < 16) {
        throw new Error("JWT_SECRET environment variable must be set and at least 16 characters.");
    }
    if (
        process.env.NODE_ENV === "production" &&
        /change[_-]?this|change[_-]?me/i.test(JWT_SECRET)
    ) {
        throw new Error("JWT_SECRET must not use an example placeholder value in production.");
    }
}

try {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
} catch (err) {
    console.warn("Could not prepare uploads directory:", err.message);
}

const CONFIGURED_CORS_ORIGINS = (process.env.CORS_ORIGIN || "")
    .split(",")
    .map(origin => origin.trim())
    .filter(Boolean);

function isOriginAllowed(origin, hostHeader = "") {
    if (!origin) return true;
    if (CONFIGURED_CORS_ORIGINS.length > 0) {
        return CONFIGURED_CORS_ORIGINS.includes(origin);
    }
    try {
        const parsed = new URL(origin);
        if (hostHeader && parsed.host === hostHeader) {
            return true;
        }
        if (process.env.NODE_ENV !== "production") {
            return parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1";
        }
    } catch {
        return false;
    }
    return false;
}

const ALLOWED_MIME_EXTENSIONS = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/gif": ".gif",
    "image/webp": ".webp",
    "video/mp4": ".mp4",
    "video/webm": ".webm",
    "video/quicktime": ".mov",
    "audio/webm": ".webm",
    "audio/ogg": ".ogg",
    "audio/mpeg": ".mp3",
    "audio/mp4": ".m4a",
    "audio/wav": ".wav",
    "audio/x-wav": ".wav",
    "application/pdf": ".pdf",
    "text/plain": ".txt",
    "application/msword": ".doc",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document": ".docx",
    "application/vnd.ms-excel": ".xls",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": ".xlsx",
    "application/zip": ".zip",
    "application/x-zip-compressed": ".zip"
};

function getBaseMime(mimeType) {
    return typeof mimeType === "string" ? mimeType.split(";")[0].trim().toLowerCase() : "";
}

function classifyMessageType(baseMime, kindHint) {
    if (kindHint === "voice" && (baseMime.startsWith("audio/") || baseMime === "video/webm")) {
        return "audio";
    }
    if (baseMime.startsWith("image/")) return "image";
    if (baseMime.startsWith("video/")) return "video";
    if (baseMime.startsWith("audio/")) return "audio";
    return "file";
}

function sanitizeOriginalFilename(name) {
    if (typeof name !== "string" || !name.trim()) {
        return "attachment";
    }
    const base = path.basename(name.trim()).replace(/[^\w.\- ()]/g, "_");
    return base.slice(0, 180) || "attachment";
}

function deleteUploadedFileByUrl(fileUrl) {
    if (typeof fileUrl !== "string" || !fileUrl.startsWith("/uploads/")) {
        return;
    }
    const encodedName = fileUrl.slice("/uploads/".length);
    let decodedName = encodedName;
    try {
        decodedName = decodeURIComponent(encodedName);
    } catch {
        return;
    }
    const filename = path.basename(decodedName);
    const fullPath = path.resolve(UPLOADS_DIR, filename);
    if (fullPath.startsWith(UPLOADS_DIR + path.sep)) {
        fs.unlink(fullPath, () => {});
    }
    db.deleteUploadedBlob(fileUrl).catch(() => {});
}

function verifyUploadedFileSignature(filePath, baseMime) {
    try {
        const fd = fs.openSync(filePath, "r");
        const buf = Buffer.alloc(64);
        let bytesRead = 0;
        try {
            bytesRead = fs.readSync(fd, buf, 0, buf.length, 0);
        } finally {
            fs.closeSync(fd);
        }
        const head = buf.subarray(0, bytesRead);

        if (baseMime === "text/plain") {
            return !head.includes(0);
        }
        if (bytesRead < 3) return false;

        if (baseMime === "image/png") {
            return head.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]));
        }
        if (baseMime === "image/jpeg") {
            return head[0] === 0xFF && head[1] === 0xD8 && head[2] === 0xFF;
        }
        if (baseMime === "image/gif") {
            const sig = head.subarray(0, 6).toString("ascii");
            return sig === "GIF87a" || sig === "GIF89a";
        }
        if (baseMime === "image/webp") {
            return bytesRead >= 12 && head.subarray(0, 4).toString("ascii") === "RIFF" && head.subarray(8, 12).toString("ascii") === "WEBP";
        }
        if (baseMime === "application/pdf") {
            return head.subarray(0, 5).toString("ascii") === "%PDF-";
        }
        if (
            baseMime === "application/zip" ||
            baseMime === "application/x-zip-compressed" ||
            baseMime === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
            baseMime === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        ) {
            return head[0] === 0x50 && head[1] === 0x4B && (head[2] === 0x03 || head[2] === 0x05);
        }
        if (baseMime === "application/msword" || baseMime === "application/vnd.ms-excel") {
            const isOle = head.subarray(0, 4).equals(Buffer.from([0xD0, 0xCF, 0x11, 0xE0]));
            const isZip = head[0] === 0x50 && head[1] === 0x4B;
            return isOle || isZip;
        }
        if (baseMime === "video/webm" || baseMime === "audio/webm") {
            return head.subarray(0, 4).equals(Buffer.from([0x1A, 0x45, 0xDF, 0xA3]));
        }
        if (baseMime === "video/mp4" || baseMime === "audio/mp4" || baseMime === "video/quicktime") {
            return bytesRead >= 8 && head.subarray(4, 8).toString("ascii") === "ftyp";
        }
        if (baseMime === "audio/ogg") {
            return bytesRead >= 4 && head.subarray(0, 4).toString("ascii") === "OggS";
        }
        if (baseMime === "audio/wav" || baseMime === "audio/x-wav") {
            return bytesRead >= 12 && head.subarray(0, 4).toString("ascii") === "RIFF" && head.subarray(8, 12).toString("ascii") === "WAVE";
        }
        if (baseMime === "audio/mpeg") {
            return head.subarray(0, 3).toString("ascii") === "ID3" || (head[0] === 0xFF && (head[1] & 0xE0) === 0xE0);
        }
        return false;
    } catch {
        return false;
    }
}

const storage = multer.diskStorage({
    destination(req, file, cb) {
        cb(null, UPLOADS_DIR);
    },
    filename(req, file, cb) {
        const baseMime = getBaseMime(file.mimetype);
        const ext = ALLOWED_MIME_EXTENSIONS[baseMime] || path.extname(file.originalname || "").toLowerCase() || "";
        const randomName = `${Date.now()}-${crypto.randomBytes(12).toString("hex")}${ext}`;
        cb(null, randomName);
    }
});

const upload = multer({
    storage,
    limits: { fileSize: MAX_UPLOAD_BYTES },
    fileFilter(req, file, cb) {
        const baseMime = getBaseMime(file.mimetype);
        if (!ALLOWED_MIME_EXTENSIONS[baseMime]) {
            const err = new Error("Unsupported file type. Allowed: images, videos, audio/voice notes, PDF, Office docs, TXT, and ZIP.");
            err.status = 400;
            return cb(err);
        }
        cb(null, true);
    }
});

const app = express();
app.disable("x-powered-by");
app.set("trust proxy", Number(process.env.TRUST_PROXY) || 1);
const server = http.createServer(app);

const io = new Server(server, {
    allowRequest(req, callback) {
        const origin = req.headers.origin;
        const hostHeader = req.headers.host || "";
        const allowed = isOriginAllowed(origin, hostHeader);
        callback(allowed ? null : "Origin not allowed by CORS.", allowed);
    },
    cors: {
        origin(origin, callback) {
            if (!origin) return callback(null, true);
            if (CONFIGURED_CORS_ORIGINS.length > 0) {
                return callback(null, CONFIGURED_CORS_ORIGINS.includes(origin));
            }
            if (process.env.NODE_ENV !== "production") {
                try {
                    const parsed = new URL(origin);
                    if (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1") {
                        return callback(null, true);
                    }
                } catch {
                    return callback(null, false);
                }
            }
            return callback(null, false);
        },
        methods: ["GET", "POST"]
    }
});

// Security headers & lightweight gzip compression for text/JSON assets
app.use((req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "SAMEORIGIN");
    res.setHeader("Referrer-Policy", "same-origin");
    res.setHeader("Cross-Origin-Resource-Policy", "same-origin");
    res.setHeader("Permissions-Policy", "geolocation=(), payment=()");
    res.setHeader(
        "Content-Security-Policy",
        "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: blob:; media-src 'self' blob:; connect-src 'self' ws: wss:; object-src 'none'; base-uri 'self'; frame-ancestors 'self'"
    );
    const proto = String(req.headers["x-forwarded-proto"] || "").split(",")[0].trim();
    if (req.secure || proto === "https") {
        res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
    }
    next();
});

app.use((req, res, next) => {
    const acceptEncoding = String(req.headers["accept-encoding"] || "");
    if (!acceptEncoding.includes("gzip") || req.path.startsWith("/uploads/")) {
        return next();
    }

    const origJson = res.json.bind(res);
    res.json = (body) => {
        const jsonBuf = Buffer.from(JSON.stringify(body));
        if (jsonBuf.length < 512) {
            return origJson(body);
        }
        zlib.gzip(jsonBuf, (err, compressed) => {
            if (err || res.headersSent) {
                return origJson(body);
            }
            res.setHeader("Content-Type", "application/json; charset=utf-8");
            res.setHeader("Content-Encoding", "gzip");
            res.setHeader("Vary", "Accept-Encoding");
            res.send(compressed);
        });
    };
    next();
});

// Simple sliding-window rate limiter for auth & AI endpoints
function createRateLimiter({ windowMs, maxRequests }) {
    const buckets = new Map();
    let ops = 0;

    return (req, res, next) => {
        const key = req.ip || "local";
        const now = Date.now();

        ops += 1;
        if (ops % 200 === 0 || buckets.size > 5000) {
            for (const [entryKey, timestamps] of buckets.entries()) {
                const active = timestamps.filter(ts => now - ts < windowMs);
                if (active.length === 0) {
                    buckets.delete(entryKey);
                } else if (active.length !== timestamps.length) {
                    buckets.set(entryKey, active);
                }
            }
        }

        const recent = (buckets.get(key) || []).filter(ts => now - ts < windowMs);
        if (recent.length >= maxRequests) {
            buckets.set(key, recent);
            return res.status(429).json({ error: "Too many requests. Please slow down and try again shortly." });
        }
        recent.push(now);
        buckets.set(key, recent);
        next();
    };
}

const authAndAiLimiter = createRateLimiter({ windowMs: 15 * 60 * 1000, maxRequests: 120 });
const authVerifyLimiter = createRateLimiter({ windowMs: 15 * 60 * 1000, maxRequests: 15 });
const uploadLimiter = createRateLimiter({ windowMs: 15 * 60 * 1000, maxRequests: 45 });

// Middleware
app.use((req, res, next) => {
    const reqOrigin = req.headers.origin;
    const reqHost = req.headers.host || "";
    return cors({
        origin(origin, callback) {
            if (isOriginAllowed(origin || reqOrigin, reqHost)) {
                return callback(null, true);
            }
            const err = new Error("CORS origin denied.");
            err.status = 403;
            return callback(err);
        }
    })(req, res, next);
});
app.use(express.json({ limit: "256kb" }));
app.use("/api/auth", authAndAiLimiter);
app.use("/api/ai", authAndAiLimiter);

// Serve only frontend files (keep server.js, db.js, .env, package.json private)
app.use("/assets", express.static(path.join(__dirname, "assets")));

app.get("/favicon.ico", (req, res) => {
    res.status(204).end();
});

app.get("/socket.io/socket.io.js", (req, res) => {
    if (IS_SERVERLESS) {
        res.setHeader("Content-Type", "application/javascript; charset=utf-8");
        return res.send("// Socket.IO persistent server disabled in serverless HTTP runtime.");
    }
    const clientDist = path.join(__dirname, "node_modules", "socket.io", "client-dist", "socket.io.min.js");
    if (fs.existsSync(clientDist)) {
        return res.sendFile(clientDist);
    }
    res.status(404).end();
});

async function ensureServerConfiguredAndDbReady(req, res, next) {
    const missing = getMissingConfigVars();
    if (missing.length > 0) {
        return res.status(503).json({
            error: `Deployment configuration incomplete. Set environment variables: ${missing.join(", ")}.`
        });
    }
    try {
        await db.initDatabase();
        next();
    } catch (err) {
        console.error("Database initialization error:", err.message);
        return res.status(503).json({
            error: "Database unavailable. Verify DATABASE_URL and PostgreSQL connectivity."
        });
    }
}

app.use("/api", (req, res, next) => {
    if (req.path === "/health") {
        return next();
    }
    return ensureServerConfiguredAndDbReady(req, res, next);
});

app.get("/uploads/:filename", ensureServerConfiguredAndDbReady, requireAuthOrMediaCookie, async (req, res) => {
    try {
        const rawParam = String(req.params.filename || "");
        const safeName = path.basename(rawParam);
        if (!safeName || safeName !== rawParam || safeName.includes("..")) {
            return res.status(400).json({ error: "Invalid file path." });
        }

        const fileUrl = `/uploads/${encodeURIComponent(safeName)}`;
        const allowed = await db.canUserAccessUpload(fileUrl, req.user.id);
        if (!allowed) {
            return res.status(403).json({ error: "You do not have access to this file." });
        }

        const fullPath = path.resolve(UPLOADS_DIR, safeName);
        if (!fullPath.startsWith(UPLOADS_DIR + path.sep)) {
            return res.status(400).json({ error: "Invalid file path." });
        }

        res.setHeader("X-Content-Type-Options", "nosniff");
        res.setHeader("Cache-Control", "private, max-age=3600");
        const ext = path.extname(safeName).toLowerCase();
        const inlineMediaExts = new Set([".jpg", ".jpeg", ".png", ".gif", ".webp", ".mp4", ".webm", ".mov", ".ogg", ".mp3", ".m4a", ".wav"]);
        if (!inlineMediaExts.has(ext)) {
            res.setHeader("Content-Disposition", "attachment");
        }

        if (fs.existsSync(fullPath)) {
            return res.sendFile(fullPath);
        }

        const blob = await db.getUploadedBlob(fileUrl);
        if (!blob) {
            return res.status(404).json({ error: "File not found." });
        }
        res.setHeader("Content-Type", blob.contentType || "application/octet-stream");
        return res.send(blob.data);
    } catch (err) {
        console.error("Serve upload error:", err);
        res.status(500).json({ error: "Failed to serve uploaded file." });
    }
});

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "index.html"));
});

app.get("/style.css", (req, res) => {
    res.sendFile(path.join(__dirname, "style.css"));
});

app.get("/script.js", (req, res) => {
    res.sendFile(path.join(__dirname, "script.js"));
});

// Track connected sockets by user ID
const onlineUsers = new Map();
// Track active 1-to-1 calls by user ID: Map<number, { peerId: number, conversationId: number }>
const activeCalls = new Map();

function getOnlineUserIds() {
    return Array.from(onlineUsers.keys());
}

function isUserOnline(userId) {
    return onlineUsers.has(Number(userId));
}

function broadcastPresence() {
    io.emit("presence_update", {
        onlineUserIds: getOnlineUserIds()
    });
}

function emitToParticipants(participantIds, eventName, payload) {
    participantIds.forEach(participantId => {
        io.to(`user:${participantId}`).emit(eventName, payload);
    });
}

function signToken(user) {
    return jwt.sign(
        {
            jti: crypto.randomUUID(),
            userId: user.id,
            username: user.username,
            tokenVersion: Number(user.tokenVersion) || 1
        },
        JWT_SECRET,
        { expiresIn: JWT_EXPIRES_IN }
    );
}

function formatAuthUserPayload(user) {
    return {
        id: user.id,
        username: user.username,
        email: user.email,
        emailVerified: Boolean(user.emailVerified),
        publicKeyJwk: user.publicKeyJwk || null,
        keyFingerprint: user.keyFingerprint || null,
        keyVersion: Number(user.keyVersion) || 1,
        encryptedKeyBundle: user.encryptedKeyBundle || null,
        recoveryKeyBundle: user.recoveryKeyBundle || null
    };
}

function hashVerificationCode(email, purpose, code) {
    return crypto
        .createHmac("sha256", JWT_SECRET)
        .update(`${purpose}:${String(email || "").trim().toLowerCase()}:${String(code || "").trim()}`)
        .digest("hex");
}

function timingSafeHexEquals(hexA, hexB) {
    if (typeof hexA !== "string" || typeof hexB !== "string") return false;
    const bufA = Buffer.from(hexA, "hex");
    const bufB = Buffer.from(hexB, "hex");
    if (bufA.length === 0 || bufA.length !== bufB.length) return false;
    return crypto.timingSafeEqual(bufA, bufB);
}

function generateSixDigitCode() {
    return String(crypto.randomInt(100000, 1000000));
}

function validateKeyBundle(rawBundle) {
    if (!rawBundle) return null;
    const str = typeof rawBundle === "string" ? rawBundle : JSON.stringify(rawBundle);
    if (!str || str.length > 24000) return null;
    try {
        const parsed = JSON.parse(str);
        if (!parsed || typeof parsed !== "object") return null;
        if (typeof parsed.salt !== "string" || typeof parsed.iv !== "string" || typeof parsed.ciphertext !== "string") {
            return null;
        }
        return JSON.stringify({
            v: Number(parsed.v) || 1,
            alg: typeof parsed.alg === "string" ? parsed.alg.slice(0, 48) : "PBKDF2-SHA256-AES-GCM-256",
            iter: Number(parsed.iter) || 250000,
            salt: parsed.salt,
            iv: parsed.iv,
            ciphertext: parsed.ciphertext
        });
    } catch {
        return null;
    }
}

function formatMessageTime(dateValue) {
    return new Date(dateValue).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit"
    });
}

function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isValidEcP256Jwk(jwk) {
    return Boolean(
        jwk &&
        typeof jwk === "object" &&
        jwk.kty === "EC" &&
        jwk.crv === "P-256" &&
        typeof jwk.x === "string" &&
        typeof jwk.y === "string" &&
        !jwk.d
    );
}

function computeKeyFingerprint(jwk) {
    const canonical = JSON.stringify({ crv: jwk.crv, kty: jwk.kty, x: jwk.x, y: jwk.y });
    return crypto.createHash("sha256").update(canonical).digest("hex").slice(0, 32).toUpperCase();
}

function validateEncryptedPayload(payload) {
    if (!payload || typeof payload !== "object") return null;
    if (typeof payload.iv !== "string" || typeof payload.ciphertext !== "string") return null;
    if (!payload.iv || !payload.ciphertext || payload.ciphertext.length > 32768) return null;
    const normalized = {
        v: Number(payload.v) === 2 ? 2 : 1,
        alg: typeof payload.alg === "string" ? payload.alg.slice(0, 40) : "ECDH-P256-AES-GCM-256",
        iv: payload.iv,
        ciphertext: payload.ciphertext
    };
    if (Number.isInteger(Number(payload.senderKeyVersion)) && Number(payload.senderKeyVersion) > 0) {
        normalized.senderKeyVersion = Number(payload.senderKeyVersion);
    }
    if (Number.isInteger(Number(payload.recipientKeyVersion)) && Number(payload.recipientKeyVersion) > 0) {
        normalized.recipientKeyVersion = Number(payload.recipientKeyVersion);
    }
    if (Number.isInteger(Number(payload.groupKeyVersion)) && Number(payload.groupKeyVersion) > 0) {
        normalized.groupKeyVersion = Number(payload.groupKeyVersion);
    }
    if (typeof payload.senderKeyFingerprint === "string" && payload.senderKeyFingerprint.length <= 64) {
        normalized.senderKeyFingerprint = payload.senderKeyFingerprint;
    }
    if (typeof payload.recipientKeyFingerprint === "string" && payload.recipientKeyFingerprint.length <= 64) {
        normalized.recipientKeyFingerprint = payload.recipientKeyFingerprint;
    }
    return JSON.stringify(normalized);
}

function formatMessagePayload(row, senderUsername) {
    return {
        id: row.id,
        conversationId: row.conversationId,
        senderId: row.senderId,
        senderUsername: row.senderUsername || senderUsername,
        text: row.isDeleted || row.isEncrypted ? "" : (row.text || ""),
        isEncrypted: Boolean(!row.isDeleted && row.isEncrypted),
        encryptedPayload: row.isDeleted || !row.isEncrypted ? null : (row.encryptedPayload || null),
        messageType: row.isDeleted ? "text" : (row.messageType || "text"),
        fileUrl: row.isDeleted ? null : (row.fileUrl || null),
        fileName: row.isDeleted ? null : (row.fileName || null),
        fileMime: row.isDeleted ? null : (row.fileMime || null),
        fileSize: row.isDeleted ? null : (row.fileSize || null),
        editedAt: row.editedAt || null,
        isDeleted: Boolean(row.isDeleted),
        reactions: Array.isArray(row.reactions) ? row.reactions : [],
        createdAt: row.createdAt,
        time: formatMessageTime(row.createdAt)
    };
}

function formatConversationRow(row, currentUserId) {
    const members = Array.isArray(row.members)
        ? row.members.map(m => ({
            id: m.id,
            username: m.username,
            role: m.role,
            publicKeyJwk: m.publicKeyJwk || null,
            keyFingerprint: m.keyFingerprint || null,
            keyVersion: Number(m.keyVersion) || 1,
            online: isUserOnline(m.id)
        }))
        : [];

    const isGroup = Boolean(row.isGroup);
    const title = isGroup ? (row.groupName || "Unnamed Group") : (row.partnerName || "Direct Chat");
    const anyOtherOnline = members.some(m => Number(m.id) !== Number(currentUserId) && m.online);

    return {
        conversationId: row.conversationId,
        isGroup,
        title,
        partnerId: isGroup ? null : row.partnerId,
        partnerName: isGroup ? null : row.partnerName,
        partnerPublicKeyJwk: isGroup ? null : (row.partnerPublicKeyJwk || null),
        partnerKeyFingerprint: isGroup ? null : (row.partnerKeyFingerprint || null),
        partnerKeyVersion: isGroup ? null : (Number(row.partnerKeyVersion) || 1),
        myRole: row.myRole || "member",
        isArchived: Boolean(row.isArchived),
        otherMaxReadId: Number(row.otherMaxReadId) || 0,
        online: isGroup ? anyOtherOnline : isUserOnline(row.partnerId),
        members,
        lastMessage: row.lastIsDeleted
            ? "This message was deleted"
            : (row.lastIsEncrypted ? "🔒 Encrypted message" : (row.lastMessage || "")),
        lastIsEncrypted: Boolean(!row.lastIsDeleted && row.lastIsEncrypted),
        lastEncryptedPayload: row.lastIsDeleted || !row.lastIsEncrypted ? null : (row.lastEncryptedPayload || null),
        lastMessageType: row.lastIsDeleted ? "text" : (row.lastMessageType || "text"),
        lastFileName: row.lastIsDeleted ? null : (row.lastFileName || null),
        lastIsDeleted: Boolean(row.lastIsDeleted),
        lastSenderName: row.lastSenderName || "",
        lastMessageTime: row.lastMessageAt ? formatMessageTime(row.lastMessageAt) : ""
    };
}

function parseCookies(req) {
    const header = req.headers.cookie || "";
    const out = {};
    header.split(";").forEach(part => {
        const idx = part.indexOf("=");
        if (idx > 0) {
            const k = part.slice(0, idx).trim();
            const v = part.slice(idx + 1).trim();
            if (k) out[k] = decodeURIComponent(v);
        }
    });
    return out;
}

function setMediaSessionCookie(req, res, token) {
    const proto = String(req.headers["x-forwarded-proto"] || "").split(",")[0].trim();
    const isHttps = Boolean(req.secure || proto === "https");
    const attrs = [
        `vynk_token=${encodeURIComponent(token)}`,
        "Path=/uploads",
        "HttpOnly",
        "SameSite=Lax",
        `Max-Age=${7 * 24 * 60 * 60}`
    ];
    if (isHttps) attrs.push("Secure");
    res.setHeader("Set-Cookie", attrs.join("; "));
}

function clearMediaSessionCookie(req, res) {
    const proto = String(req.headers["x-forwarded-proto"] || "").split(",")[0].trim();
    const isHttps = Boolean(req.secure || proto === "https");
    const attrs = [
        "vynk_token=",
        "Path=/uploads",
        "HttpOnly",
        "SameSite=Lax",
        "Max-Age=0"
    ];
    if (isHttps) attrs.push("Secure");
    res.setHeader("Set-Cookie", attrs.join("; "));
}

async function verifyRequestToken(req, allowCookie = false) {
    const authHeader = req.headers.authorization || "";
    const [scheme, headerToken] = authHeader.split(" ");
    let token = scheme === "Bearer" && headerToken ? headerToken : "";

    if (!token && allowCookie) {
        token = parseCookies(req).vynk_token || "";
    }
    if (!token) {
        return { errorStatus: 401, errorMessage: "Authentication required." };
    }

    const payload = jwt.verify(token, JWT_SECRET);
    if (payload.jti && await db.isTokenJtiRevoked(payload.jti)) {
        return { errorStatus: 401, errorMessage: "Session has been signed out. Please sign in again." };
    }
    const user = await db.findUserById(payload.userId);
    if (!user) {
        return { errorStatus: 401, errorMessage: "User account not found." };
    }
    if (Number(payload.tokenVersion || 1) !== Number(user.tokenVersion || 1)) {
        return { errorStatus: 401, errorMessage: "Session invalidated. Please sign in again." };
    }
    if (!user.emailVerified) {
        return { errorStatus: 403, errorMessage: "Please verify your email address before continuing." };
    }
    return { user, token, jwtPayload: payload };
}

function isJwtAuthError(err) {
    return Boolean(
        err && (
            err.name === "JsonWebTokenError" ||
            err.name === "TokenExpiredError" ||
            err.name === "NotBeforeError"
        )
    );
}

async function requireAuth(req, res, next) {
    try {
        const result = await verifyRequestToken(req, false);
        if (result.errorStatus) {
            return res.status(result.errorStatus).json({ error: result.errorMessage });
        }
        req.user = result.user;
        req.authToken = result.token;
        req.jwtPayload = result.jwtPayload;
        next();
    } catch (err) {
        if (isJwtAuthError(err)) {
            return res.status(401).json({ error: "Invalid or expired session token." });
        }
        console.error("Auth check transient error:", err.message);
        return res.status(503).json({ error: "Temporary connection issue verifying session. Please retry." });
    }
}

async function requireAuthOrMediaCookie(req, res, next) {
    try {
        const result = await verifyRequestToken(req, true);
        if (result.errorStatus) {
            return res.status(result.errorStatus).json({ error: result.errorMessage });
        }
        req.user = result.user;
        next();
    } catch (err) {
        if (isJwtAuthError(err)) {
            return res.status(401).json({ error: "Invalid or expired session token." });
        }
        console.error("Media auth transient error:", err.message);
        return res.status(503).json({ error: "Temporary connection issue verifying session. Please retry." });
    }
}

async function requireConversationMember(req, res, next) {
    try {
        const conversationId = Number(req.params.id);
        if (!Number.isInteger(conversationId) || conversationId <= 0) {
            return res.status(400).json({ error: "Invalid conversation ID." });
        }

        const allowed = await db.isUserInConversation(conversationId, req.user.id);
        if (!allowed) {
            return res.status(403).json({ error: "You do not have access to this conversation." });
        }

        req.conversationId = conversationId;
        next();
    } catch (err) {
        console.error("Conversation membership check error:", err);
        res.status(500).json({ error: "Failed to verify conversation access." });
    }
}

// =====================================
// HEALTH CHECK
// =====================================

app.get("/api/health", async (req, res) => {
    const missing = getMissingConfigVars();
    if (missing.length > 0) {
        return res.status(503).json({
            status: "misconfigured",
            database: db.isDatabaseConfigured() ? "configured" : "missing",
            serverless: IS_SERVERLESS,
            missingEnv: missing
        });
    }
    try {
        await db.initDatabase();
        await db.pool.query("SELECT 1");
        res.json({
            status: "ok",
            database: "connected",
            serverless: IS_SERVERLESS,
            realtimeMode: IS_SERVERLESS ? "http-polling" : "websocket",
            emailConfigured: mailer.isEmailConfigured(),
            emailProvider: mailer.getEmailProviderName(),
            maxUploadBytes: MAX_UPLOAD_BYTES,
            uptimeSeconds: Math.floor(process.uptime()),
            onlineUsersCount: onlineUsers.size
        });
    } catch (err) {
        console.error("/api/health error:", err.message);
        res.status(500).json({
            status: "error",
            database: "disconnected",
            serverless: IS_SERVERLESS
        });
    }
});

// =====================================
// AUTHENTICATION ROUTES (PHASE 2)
// =====================================

app.post("/api/auth/register", async (req, res) => {
    try {
        const rawUsername = typeof req.body?.username === "string" ? req.body.username.trim().replace(/\s+/g, " ") : "";
        const rawEmail = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
        const password = typeof req.body?.password === "string" ? req.body.password : "";

        if (rawUsername.length < 2 || rawUsername.length > MAX_USERNAME_LENGTH) {
            return res.status(400).json({
                error: `Username must be between 2 and ${MAX_USERNAME_LENGTH} characters.`
            });
        }

        if (!isValidEmail(rawEmail) || rawEmail.length > 255) {
            return res.status(400).json({ error: "Please enter a valid email address." });
        }

        if (password.length < 8 || password.length > 128) {
            return res.status(400).json({ error: "Password must be between 8 and 128 characters." });
        }

        if (!mailer.isEmailConfigured()) {
            return res.status(503).json({
                error: "Email verification service is not configured on the server yet. Set RESEND_API_KEY (recommended) or SMTP_* variables."
            });
        }

        const [existingEmail, existingUsername] = await Promise.all([
            db.findUserByEmail(rawEmail),
            db.findUserByUsername(rawUsername)
        ]);
        if (existingEmail || existingUsername) {
            return res.status(409).json({
                error: existingUsername && !existingEmail
                    ? "That username is already taken. Please choose another."
                    : "An account with that email or username already exists."
            });
        }

        let publicKeyJwk = null;
        let keyFingerprint = null;
        if (isValidEcP256Jwk(req.body?.publicKeyJwk)) {
            const cleanJwk = { kty: "EC", crv: "P-256", x: req.body.publicKeyJwk.x, y: req.body.publicKeyJwk.y };
            publicKeyJwk = JSON.stringify(cleanJwk);
            keyFingerprint = computeKeyFingerprint(cleanJwk);
        }
        const encryptedKeyBundle = validateKeyBundle(req.body?.encryptedKeyBundle);

        const passwordHash = await bcrypt.hash(password, 10);
        const user = await db.createUser({
            username: rawUsername,
            email: rawEmail,
            passwordHash,
            publicKeyJwk,
            keyFingerprint,
            encryptedKeyBundle,
            emailVerified: false
        });

        const code = generateSixDigitCode();
        const codeHash = hashVerificationCode(user.email, "email_verify", code);
        await db.createVerificationCode({
            userId: user.id,
            email: user.email,
            purpose: "email_verify",
            codeHash,
            ttlMinutes: 10,
            maxAttempts: 5
        });

        try {
            await mailer.sendVerificationCodeEmail({
                to: user.email,
                username: user.username,
                code,
                purpose: "email_verify",
                expiresMinutes: 10
            });
        } catch (mailErr) {
            console.error("Verification email send failed:", mailErr.message);
            return res.status(502).json({
                error: "Account created but verification email could not be delivered right now. Please try resending in a moment.",
                requiresVerification: true,
                email: user.email
            });
        }

        res.status(201).json({
            requiresVerification: true,
            email: user.email,
            message: "We sent a 6-digit verification code to your email. Enter it below within 10 minutes."
        });
    } catch (err) {
        if (err.code === "23505") {
            return res.status(409).json({
                error: "An account with that email or username already exists."
            });
        }
        console.error("Register error:", err);
        res.status(500).json({ error: "Failed to register user." });
    }
});

app.post("/api/auth/verify-email", authVerifyLimiter, async (req, res) => {
    try {
        const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
        const code = typeof req.body?.code === "string" ? req.body.code.trim() : "";

        if (!isValidEmail(email) || !/^\d{6}$/.test(code)) {
            return res.status(400).json({ error: "Enter a valid email address and 6-digit code." });
        }

        const user = await db.findUserByEmail(email);
        if (!user || user.emailVerified) {
            return res.status(400).json({ error: "Invalid or expired verification code." });
        }

        const record = await db.getLatestVerificationCode(email, "email_verify");
        if (!record || record.consumedAt || new Date(record.expiresAt) <= new Date()) {
            return res.status(400).json({ error: "Verification code expired or invalid. Please request a new code." });
        }
        if (Number(record.attempts) >= Number(record.maxAttempts)) {
            return res.status(429).json({ error: "Too many incorrect attempts. Request a new verification code." });
        }

        const candidateHash = hashVerificationCode(email, "email_verify", code);
        if (!timingSafeHexEquals(candidateHash, record.codeHash)) {
            const updatedAttempt = await db.incrementVerificationAttempt(record.id);
            const remaining = Math.max(0, Number(record.maxAttempts) - Number(updatedAttempt?.attempts || record.attempts + 1));
            return res.status(remaining === 0 ? 429 : 400).json({
                error: remaining === 0
                    ? "Too many incorrect attempts. Request a new verification code."
                    : `Invalid verification code (${remaining} attempt${remaining === 1 ? "" : "s"} left).`
            });
        }

        await db.consumeVerificationCode(record.id);
        const verifiedUser = await db.markUserEmailVerified(user.id);
        const token = signToken(verifiedUser);
        setMediaSessionCookie(req, res, token);

        res.json({
            token,
            user: formatAuthUserPayload(verifiedUser)
        });
    } catch (err) {
        console.error("Verify email error:", err);
        res.status(500).json({ error: "Failed to verify email." });
    }
});

app.post("/api/auth/resend-verification", authVerifyLimiter, async (req, res) => {
    try {
        const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
        if (!isValidEmail(email)) {
            return res.status(400).json({ error: "Please enter a valid email address." });
        }
        if (!mailer.isEmailConfigured()) {
            return res.status(503).json({ error: "Email delivery service is not configured on the server." });
        }

        const user = await db.findUserByEmail(email);
        if (user && !user.emailVerified) {
            const latest = await db.getLatestVerificationCode(email, "email_verify");
            if (latest && (Date.now() - new Date(latest.createdAt).getTime()) < 60 * 1000) {
                return res.status(429).json({ error: "Please wait 60 seconds before requesting another verification code." });
            }

            const code = generateSixDigitCode();
            await db.createVerificationCode({
                userId: user.id,
                email: user.email,
                purpose: "email_verify",
                codeHash: hashVerificationCode(user.email, "email_verify", code),
                ttlMinutes: 10,
                maxAttempts: 5
            });
            await mailer.sendVerificationCodeEmail({
                to: user.email,
                username: user.username,
                code,
                purpose: "email_verify",
                expiresMinutes: 10
            });
        }

        res.json({
            ok: true,
            message: "If an unverified account exists for that email, a fresh 6-digit code has been sent."
        });
    } catch (err) {
        console.error("Resend verification error:", err);
        res.status(500).json({ error: "Failed to resend verification code." });
    }
});

app.post("/api/auth/login", async (req, res) => {
    try {
        const identifier = typeof req.body?.identifier === "string" ? req.body.identifier.trim() : "";
        const password = typeof req.body?.password === "string" ? req.body.password : "";

        if (!identifier || !password || password.length > 128) {
            return res.status(400).json({ error: "Valid username/email and password are required." });
        }

        const user = await db.findUserByIdentifier(identifier);
        if (!user) {
            return res.status(401).json({ error: "Invalid credentials." });
        }

        if (user.lockedUntil && new Date(user.lockedUntil) > new Date()) {
            return res.status(429).json({
                error: "Account temporarily locked after repeated failed sign-in attempts. Try again later or reset your password."
            });
        }

        const passwordMatches = await bcrypt.compare(password, user.password_hash);
        if (!passwordMatches) {
            await db.recordFailedLogin(user.id, 5, 15);
            return res.status(401).json({ error: "Invalid credentials." });
        }

        if (!user.emailVerified) {
            return res.status(403).json({
                error: "Please verify your email address before signing in.",
                requiresVerification: true,
                email: user.email
            });
        }

        await db.clearFailedLogins(user.id);
        const token = signToken(user);
        setMediaSessionCookie(req, res, token);

        res.json({
            token,
            user: formatAuthUserPayload(user)
        });
    } catch (err) {
        console.error("Login error:", err);
        res.status(500).json({ error: "Failed to sign in." });
    }
});

app.post("/api/auth/forgot-password", authVerifyLimiter, async (req, res) => {
    try {
        const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
        if (!isValidEmail(email)) {
            return res.status(400).json({ error: "Please enter a valid email address." });
        }
        if (!mailer.isEmailConfigured()) {
            return res.status(503).json({ error: "Email delivery service is not configured on the server." });
        }

        const user = await db.findUserByEmail(email);
        if (user) {
            const latest = await db.getLatestVerificationCode(email, "password_reset");
            if (latest && (Date.now() - new Date(latest.createdAt).getTime()) < 60 * 1000) {
                return res.status(429).json({ error: "Please wait 60 seconds before requesting another reset code." });
            }

            const code = generateSixDigitCode();
            await db.createVerificationCode({
                userId: user.id,
                email: user.email,
                purpose: "password_reset",
                codeHash: hashVerificationCode(user.email, "password_reset", code),
                ttlMinutes: 10,
                maxAttempts: 5
            });
            await mailer.sendVerificationCodeEmail({
                to: user.email,
                username: user.username,
                code,
                purpose: "password_reset",
                expiresMinutes: 10
            });
        }

        res.json({
            ok: true,
            message: "If an account exists for that email, a 6-digit password reset code has been sent."
        });
    } catch (err) {
        console.error("Forgot password error:", err);
        res.status(500).json({ error: "Failed to process password reset request." });
    }
});

app.post("/api/auth/reset-password", authVerifyLimiter, async (req, res) => {
    try {
        const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
        const code = typeof req.body?.code === "string" ? req.body.code.trim() : "";
        const newPassword = typeof req.body?.newPassword === "string" ? req.body.newPassword : "";

        if (!isValidEmail(email) || !/^\d{6}$/.test(code)) {
            return res.status(400).json({ error: "Enter a valid email address and 6-digit reset code." });
        }
        if (newPassword.length < 8 || newPassword.length > 128) {
            return res.status(400).json({ error: "New password must be between 8 and 128 characters." });
        }

        const user = await db.findUserByEmail(email);
        if (!user) {
            return res.status(400).json({ error: "Invalid or expired reset code." });
        }

        const record = await db.getLatestVerificationCode(email, "password_reset");
        if (!record || record.consumedAt || new Date(record.expiresAt) <= new Date()) {
            return res.status(400).json({ error: "Reset code expired or invalid. Please request a new code." });
        }
        if (Number(record.attempts) >= Number(record.maxAttempts)) {
            return res.status(429).json({ error: "Too many incorrect attempts. Request a new reset code." });
        }

        const candidateHash = hashVerificationCode(email, "password_reset", code);
        if (!timingSafeHexEquals(candidateHash, record.codeHash)) {
            const updatedAttempt = await db.incrementVerificationAttempt(record.id);
            const remaining = Math.max(0, Number(record.maxAttempts) - Number(updatedAttempt?.attempts || record.attempts + 1));
            return res.status(remaining === 0 ? 429 : 400).json({
                error: remaining === 0
                    ? "Too many incorrect attempts. Request a new reset code."
                    : `Invalid reset code (${remaining} attempt${remaining === 1 ? "" : "s"} left).`
            });
        }

        await db.consumeVerificationCode(record.id);
        const passwordHash = await bcrypt.hash(newPassword, 10);
        const encryptedKeyBundle = req.body?.encryptedKeyBundle !== undefined
            ? validateKeyBundle(req.body.encryptedKeyBundle)
            : undefined;
        let resetKeyIfProvided = null;
        if (req.body?.rotateKey && isValidEcP256Jwk(req.body?.publicKeyJwk)) {
            const cleanJwk = { kty: "EC", crv: "P-256", x: req.body.publicKeyJwk.x, y: req.body.publicKeyJwk.y };
            resetKeyIfProvided = {
                publicKeyJwk: JSON.stringify(cleanJwk),
                keyFingerprint: computeKeyFingerprint(cleanJwk)
            };
        }

        await db.updateUserPassword({
            userId: user.id,
            passwordHash,
            encryptedKeyBundle,
            resetKeyIfProvided
        });

        res.json({
            ok: true,
            message: "Password updated successfully. Sign in with your new password."
        });
    } catch (err) {
        console.error("Reset password error:", err);
        res.status(500).json({ error: "Failed to reset password." });
    }
});

app.post("/api/auth/change-password", requireAuth, async (req, res) => {
    try {
        const currentPassword = typeof req.body?.currentPassword === "string" ? req.body.currentPassword : "";
        const newPassword = typeof req.body?.newPassword === "string" ? req.body.newPassword : "";

        if (!currentPassword || currentPassword.length > 128) {
            return res.status(400).json({ error: "Current password is required." });
        }
        if (newPassword.length < 8 || newPassword.length > 128) {
            return res.status(400).json({ error: "New password must be between 8 and 128 characters." });
        }

        const passwordMatches = await bcrypt.compare(currentPassword, req.user.password_hash);
        if (!passwordMatches) {
            return res.status(401).json({ error: "Current password is incorrect." });
        }

        const encryptedKeyBundle = req.body?.encryptedKeyBundle !== undefined
            ? validateKeyBundle(req.body.encryptedKeyBundle)
            : undefined;
        const passwordHash = await bcrypt.hash(newPassword, 10);
        const updatedUser = await db.updateUserPassword({
            userId: req.user.id,
            passwordHash,
            encryptedKeyBundle
        });

        if (req.jwtPayload?.jti && req.jwtPayload?.exp) {
            await db.revokeTokenJti(req.jwtPayload.jti, req.user.id, new Date(req.jwtPayload.exp * 1000));
        }

        const token = signToken(updatedUser);
        setMediaSessionCookie(req, res, token);

        res.json({
            ok: true,
            token,
            user: formatAuthUserPayload(updatedUser)
        });
    } catch (err) {
        console.error("Change password error:", err);
        res.status(500).json({ error: "Failed to change password." });
    }
});

app.post("/api/auth/logout", async (req, res) => {
    try {
        const authHeader = req.headers.authorization || "";
        const [scheme, headerToken] = authHeader.split(" ");
        const token = (scheme === "Bearer" && headerToken) || parseCookies(req).vynk_token || "";
        if (token) {
            try {
                const payload = jwt.verify(token, JWT_SECRET);
                if (payload?.jti) {
                    const expDate = payload.exp ? new Date(payload.exp * 1000) : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
                    await db.revokeTokenJti(payload.jti, payload.userId, expDate);
                }
            } catch {
                // Ignore already expired/invalid token on logout
            }
        }
    } catch {
        // Non-blocking revocation error on logout
    }
    clearMediaSessionCookie(req, res);
    res.json({ ok: true });
});

app.post("/api/auth/logout-all", requireAuth, async (req, res) => {
    try {
        await db.incrementTokenVersion(req.user.id);
        io.in(`user:${req.user.id}`).disconnectSockets(true);
        clearMediaSessionCookie(req, res);
        res.json({ ok: true });
    } catch (err) {
        console.error("Logout all error:", err);
        res.status(500).json({ error: "Failed to invalidate all sessions." });
    }
});

app.get("/api/auth/me", requireAuth, (req, res) => {
    if (req.authToken) {
        setMediaSessionCookie(req, res, req.authToken);
    }
    res.json({
        user: formatAuthUserPayload(req.user)
    });
});

// =====================================
// USERS & CONVERSATIONS ROUTES (PHASES 3-7)
// =====================================

app.get("/api/users", requireAuth, async (req, res) => {
    try {
        const users = await db.listOtherUsers(req.user.id);
        res.json({
            users: users.map(u => ({
                id: u.id,
                username: u.username,
                online: isUserOnline(u.id)
            }))
        });
    } catch (err) {
        console.error("List users error:", err);
        res.status(500).json({ error: "Failed to load users." });
    }
});

app.get("/api/conversations", requireAuth, async (req, res) => {
    try {
        const rows = await db.getUserConversations(req.user.id);
        res.json({
            conversations: rows.map(row => formatConversationRow(row, req.user.id))
        });
    } catch (err) {
        console.error("Get conversations error:", err);
        res.status(500).json({ error: "Failed to load conversations." });
    }
});

app.post("/api/conversations", requireAuth, async (req, res) => {
    try {
        let recipient = null;

        if (req.body?.recipientId) {
            const recipientId = Number(req.body.recipientId);
            if (!Number.isInteger(recipientId) || recipientId <= 0) {
                return res.status(400).json({ error: "Invalid recipient ID." });
            }
            recipient = await db.findUserById(recipientId);
        } else if (typeof req.body?.username === "string" && req.body.username.trim()) {
            const found = await db.findUserByIdentifier(req.body.username.trim());
            if (found) {
                recipient = { id: found.id, username: found.username };
            }
        } else {
            return res.status(400).json({ error: "Provide a recipientId or username." });
        }

        if (!recipient) {
            return res.status(404).json({ error: "User not found. Ask them to register first." });
        }

        if (recipient.id === req.user.id) {
            return res.status(400).json({ error: "You cannot start a conversation with yourself." });
        }

        const conversationId = await db.findOrCreateDirectConversation(req.user.id, recipient.id);
        emitToParticipants([recipient.id], "conversation_updated", { conversationId });
        const rows = await db.getUserConversations(req.user.id);
        const createdRow = rows.find(r => r.conversationId === conversationId);

        res.status(201).json({
            conversation: createdRow
                ? formatConversationRow(createdRow, req.user.id)
                : {
                    conversationId,
                    isGroup: false,
                    title: recipient.username,
                    partnerId: recipient.id,
                    partnerName: recipient.username,
                    myRole: "member",
                    isArchived: false,
                    otherMaxReadId: 0,
                    online: isUserOnline(recipient.id),
                    members: [
                        { id: req.user.id, username: req.user.username, role: "member", online: true },
                        { id: recipient.id, username: recipient.username, role: "member", online: isUserOnline(recipient.id) }
                    ],
                    lastMessage: "",
                    lastMessageType: "text",
                    lastFileName: null,
                    lastIsDeleted: false,
                    lastSenderName: "",
                    lastMessageTime: ""
                }
        });
    } catch (err) {
        console.error("Create conversation error:", err);
        res.status(500).json({ error: "Failed to create conversation." });
    }
});

app.post("/api/conversations/group", requireAuth, async (req, res) => {
    try {
        const rawName = typeof req.body?.name === "string" ? req.body.name.trim().replace(/\s+/g, " ") : "";
        const rawMemberIds = Array.isArray(req.body?.memberIds) ? req.body.memberIds : [];

        if (rawName.length < 2 || rawName.length > MAX_GROUP_NAME_LENGTH) {
            return res.status(400).json({
                error: `Group name must be between 2 and ${MAX_GROUP_NAME_LENGTH} characters.`
            });
        }

        const candidateIds = Array.from(new Set(rawMemberIds.map(Number)))
            .filter(id => Number.isInteger(id) && id > 0 && id !== req.user.id);

        if (candidateIds.length < 1) {
            return res.status(400).json({
                error: "Select at least 1 other user to create a group."
            });
        }

        const validUsers = await db.findUsersByIds(candidateIds);
        if (validUsers.length !== candidateIds.length) {
            return res.status(400).json({ error: "One or more selected users do not exist." });
        }

        const group = await db.createGroupConversation({
            name: rawName,
            creatorId: req.user.id,
            memberIds: candidateIds
        });

        const participantIds = await db.getConversationParticipantIds(group.id);
        emitToParticipants(participantIds, "conversation_updated", { conversationId: group.id });

        const rows = await db.getUserConversations(req.user.id);
        const createdRow = rows.find(r => r.conversationId === group.id);

        res.status(201).json({
            conversation: formatConversationRow(createdRow, req.user.id)
        });
    } catch (err) {
        console.error("Create group error:", err);
        res.status(500).json({ error: "Failed to create group conversation." });
    }
});

app.get("/api/conversations/:id/members", requireAuth, requireConversationMember, async (req, res) => {
    try {
        const conversation = await db.getConversationById(req.conversationId);
        const members = await db.getConversationMembers(req.conversationId);

        res.json({
            conversation,
            members: members.map(m => ({
                id: m.id,
                username: m.username,
                role: m.role,
                publicKeyJwk: m.publicKeyJwk || null,
                keyFingerprint: m.keyFingerprint || null,
                keyVersion: Number(m.keyVersion) || 1,
                online: isUserOnline(m.id)
            }))
        });
    } catch (err) {
        console.error("Get members error:", err);
        res.status(500).json({ error: "Failed to load members." });
    }
});

app.post("/api/conversations/:id/members", requireAuth, requireConversationMember, async (req, res) => {
    try {
        const conversation = await db.getConversationById(req.conversationId);
        if (!conversation || !conversation.isGroup) {
            return res.status(400).json({ error: "Members can only be added to group conversations." });
        }

        const myRole = await db.getConversationMemberRole(req.conversationId, req.user.id);
        if (myRole !== "admin") {
            return res.status(403).json({ error: "Only group admins can add members." });
        }

        let targetUser = null;
        if (req.body?.userId) {
            targetUser = await db.findUserById(Number(req.body.userId));
        } else if (typeof req.body?.username === "string" && req.body.username.trim()) {
            const found = await db.findUserByIdentifier(req.body.username.trim());
            if (found) {
                targetUser = { id: found.id, username: found.username };
            }
        }

        if (!targetUser) {
            return res.status(404).json({ error: "User not found." });
        }

        await db.addConversationMember(req.conversationId, targetUser.id);
        const participantIds = await db.getConversationParticipantIds(req.conversationId);
        emitToParticipants(participantIds, "conversation_updated", { conversationId: req.conversationId });

        const members = await db.getConversationMembers(req.conversationId);
        res.status(201).json({
            members: members.map(m => ({
                id: m.id,
                username: m.username,
                role: m.role,
                publicKeyJwk: m.publicKeyJwk || null,
                keyFingerprint: m.keyFingerprint || null,
                keyVersion: Number(m.keyVersion) || 1,
                online: isUserOnline(m.id)
            }))
        });
    } catch (err) {
        console.error("Add member error:", err);
        res.status(500).json({ error: "Failed to add member." });
    }
});

app.delete("/api/conversations/:id/members/me", requireAuth, requireConversationMember, async (req, res) => {
    try {
        const conversation = await db.getConversationById(req.conversationId);
        if (!conversation || !conversation.isGroup) {
            return res.status(400).json({ error: "You can only leave group conversations." });
        }

        await db.removeConversationMember(req.conversationId, req.user.id);
        const remainingIds = await db.getConversationParticipantIds(req.conversationId);
        emitToParticipants(remainingIds, "conversation_updated", { conversationId: req.conversationId });

        res.json({ ok: true, conversationId: req.conversationId });
    } catch (err) {
        console.error("Leave group error:", err);
        res.status(500).json({ error: "Failed to leave group." });
    }
});

app.patch("/api/conversations/:id/archive", requireAuth, requireConversationMember, async (req, res) => {
    try {
        const isArchived = Boolean(req.body?.isArchived);
        await db.setConversationArchived(req.conversationId, req.user.id, isArchived);

        res.json({ conversationId: req.conversationId, isArchived });
    } catch (err) {
        console.error("Archive conversation error:", err);
        res.status(500).json({ error: "Failed to update archive state." });
    }
});

app.post("/api/conversations/:id/read", requireAuth, requireConversationMember, async (req, res) => {
    try {
        const lastReadMessageId = await db.markConversationRead(req.conversationId, req.user.id);
        const participantIds = await db.getConversationParticipantIds(req.conversationId);

        emitToParticipants(
            participantIds.filter(id => Number(id) !== Number(req.user.id)),
            "messages_read",
            {
                conversationId: req.conversationId,
                readerId: req.user.id,
                lastReadMessageId
            }
        );

        res.json({ conversationId: req.conversationId, lastReadMessageId });
    } catch (err) {
        console.error("Mark read error:", err);
        res.status(500).json({ error: "Failed to mark messages as read." });
    }
});

app.get("/api/conversations/:id/messages", requireAuth, requireConversationMember, async (req, res) => {
    try {
        const rows = await db.getConversationMessages(req.conversationId, req.user.id);
        res.json({
            messages: rows.map(row => formatMessagePayload(row))
        });
    } catch (err) {
        console.error("Get messages error:", err);
        res.status(500).json({ error: "Failed to load messages." });
    }
});

app.post("/api/conversations/:id/messages", requireAuth, requireConversationMember, async (req, res) => {
    try {
        const isEncrypted = Boolean(req.body?.isEncrypted);
        const text = typeof req.body?.text === "string" ? req.body.text.trim() : "";
        const encryptedPayload = isEncrypted ? validateEncryptedPayload(req.body?.encryptedPayload) : null;

        if (isEncrypted) {
            if (!encryptedPayload) {
                return res.status(400).json({ error: "Invalid encrypted message payload." });
            }
        } else {
            if (!text) {
                return res.status(400).json({ error: "Message cannot be empty." });
            }
            if (text.length > MAX_MESSAGE_LENGTH) {
                return res.status(400).json({ error: `Message cannot exceed ${MAX_MESSAGE_LENGTH} characters.` });
            }
        }

        const saved = await db.saveMessage({
            conversationId: req.conversationId,
            senderId: req.user.id,
            body: isEncrypted ? "" : text,
            isEncrypted,
            encryptedPayload,
            messageType: "text"
        });

        const message = formatMessagePayload(saved, req.user.username);
        const participantIds = await db.getConversationParticipantIds(req.conversationId);
        emitToParticipants(participantIds, "receive_message", message);

        res.status(201).json({ message });
    } catch (err) {
        console.error("Create message error:", err);
        res.status(500).json({ error: "Failed to send message." });
    }
});

app.get("/api/conversations/:id/messages/search", requireAuth, requireConversationMember, async (req, res) => {
    try {
        const q = typeof req.query?.q === "string" ? req.query.q.trim() : "";
        if (!q) {
            return res.json({ results: [] });
        }

        const rows = await db.searchConversationMessages(req.conversationId, q, req.user.id);
        res.json({
            results: rows.map(row => ({
                id: row.id,
                conversationId: row.conversationId,
                senderId: row.senderId,
                senderUsername: row.senderUsername,
                text: row.text || "",
                messageType: row.messageType || "text",
                fileName: row.fileName || null,
                createdAt: row.createdAt,
                time: formatMessageTime(row.createdAt)
            }))
        });
    } catch (err) {
        console.error("Search messages error:", err);
        res.status(500).json({ error: "Failed to search messages." });
    }
});

app.post(
    "/api/conversations/:id/attachments",
    uploadLimiter,
    requireAuth,
    requireConversationMember,
    upload.single("file"),
    async (req, res) => {
        try {
            if (!req.file) {
                return res.status(400).json({ error: "Please attach a file or voice note." });
            }

            const baseMime = getBaseMime(req.file.mimetype);
            if (!verifyUploadedFileSignature(req.file.path, baseMime)) {
                fs.unlink(req.file.path, () => {});
                return res.status(400).json({ error: "File contents do not match the declared file type." });
            }

            const caption = typeof req.body?.caption === "string" ? req.body.caption.trim() : "";
            if (caption.length > MAX_MESSAGE_LENGTH) {
                fs.unlink(req.file.path, () => {});
                return res.status(400).json({ error: `Caption cannot exceed ${MAX_MESSAGE_LENGTH} characters.` });
            }

            const messageType = classifyMessageType(baseMime, req.body?.kind);
            const safeName = sanitizeOriginalFilename(req.file.originalname);
            const fileUrl = `/uploads/${encodeURIComponent(req.file.filename)}`;

            if (IS_SERVERLESS) {
                const fileBytes = fs.readFileSync(req.file.path);
                await db.saveUploadedBlob(fileUrl, baseMime, fileBytes);
            }

            const saved = await db.saveMessage({
                conversationId: req.conversationId,
                senderId: req.user.id,
                body: caption,
                messageType,
                fileUrl,
                fileName: safeName,
                fileMime: baseMime,
                fileSize: req.file.size
            });

            const message = formatMessagePayload(saved, req.user.username);
            const participantIds = await db.getConversationParticipantIds(req.conversationId);
            emitToParticipants(participantIds, "receive_message", message);

            res.status(201).json({ message });
        } catch (err) {
            if (req.file?.path) {
                fs.unlink(req.file.path, () => {});
            }
            console.error("Attachment upload error:", err);
            res.status(500).json({ error: "Failed to upload attachment." });
        }
    }
);

// =====================================
// MESSAGE REACTIONS, EDIT & DELETE (PHASE 6)
// =====================================

app.patch("/api/messages/:id", requireAuth, async (req, res) => {
    try {
        const messageId = Number(req.params.id);
        const isEncrypted = Boolean(req.body?.isEncrypted);
        const text = typeof req.body?.text === "string" ? req.body.text.trim() : "";
        const encryptedPayload = isEncrypted ? validateEncryptedPayload(req.body?.encryptedPayload) : null;

        if (!Number.isInteger(messageId) || messageId <= 0) {
            return res.status(400).json({ error: "Invalid message ID." });
        }

        if (isEncrypted) {
            if (!encryptedPayload) {
                return res.status(400).json({ error: "Invalid encrypted payload." });
            }
        } else if (!text || text.length > MAX_MESSAGE_LENGTH) {
            return res.status(400).json({
                error: `Edited message must be between 1 and ${MAX_MESSAGE_LENGTH} characters.`
            });
        }

        const existing = await db.getMessageById(messageId);
        if (!existing) {
            return res.status(404).json({ error: "Message not found." });
        }

        const isMember = await db.isUserInConversation(existing.conversationId, req.user.id);
        if (!isMember) {
            return res.status(403).json({ error: "You are not a participant in this conversation." });
        }

        if (Number(existing.senderId) !== Number(req.user.id)) {
            return res.status(403).json({ error: "You can only edit your own messages." });
        }

        if (existing.isDeleted) {
            return res.status(400).json({ error: "Deleted messages cannot be edited." });
        }

        if (existing.messageType !== "text") {
            return res.status(400).json({ error: "Only text messages can be edited." });
        }

        const updated = await db.editMessage(messageId, {
            body: isEncrypted ? "" : text,
            isEncrypted,
            encryptedPayload
        });
        const participantIds = await db.getConversationParticipantIds(existing.conversationId);
        emitToParticipants(participantIds, "message_edited", {
            id: updated.id,
            conversationId: updated.conversationId,
            text: updated.isEncrypted ? "" : updated.text,
            isEncrypted: Boolean(updated.isEncrypted),
            encryptedPayload: updated.encryptedPayload || null,
            editedAt: updated.editedAt
        });

        res.json({ message: updated });
    } catch (err) {
        console.error("Edit message error:", err);
        res.status(500).json({ error: "Failed to edit message." });
    }
});

app.delete("/api/messages/:id", requireAuth, async (req, res) => {
    try {
        const messageId = Number(req.params.id);
        if (!Number.isInteger(messageId) || messageId <= 0) {
            return res.status(400).json({ error: "Invalid message ID." });
        }

        const rawScope = req.query?.scope ?? req.body?.scope ?? "everyone";
        const scope = typeof rawScope === "string" ? rawScope.trim().toLowerCase() : "everyone";
        if (scope !== "me" && scope !== "everyone") {
            return res.status(400).json({ error: "Invalid delete scope. Expected 'me' or 'everyone'." });
        }

        const existing = await db.getMessageById(messageId);
        if (!existing) {
            return res.status(404).json({ error: "Message not found." });
        }

        const isMember = await db.isUserInConversation(existing.conversationId, req.user.id);
        if (!isMember) {
            return res.status(403).json({ error: "You are not a participant in this conversation." });
        }

        if (scope === "me") {
            await db.hideMessageForUser(messageId, req.user.id);
            io.to(`user:${req.user.id}`).emit("message_hidden", {
                id: messageId,
                conversationId: existing.conversationId
            });
            return res.json({ ok: true, id: messageId, scope: "me" });
        }

        if (Number(existing.senderId) !== Number(req.user.id)) {
            return res.status(403).json({ error: "You can only delete your own messages for everyone." });
        }

        if (existing.fileUrl) {
            deleteUploadedFileByUrl(existing.fileUrl);
        }

        await db.softDeleteMessage(messageId);

        const participantIds = await db.getConversationParticipantIds(existing.conversationId);
        emitToParticipants(participantIds, "message_deleted", {
            id: messageId,
            conversationId: existing.conversationId
        });

        res.json({ ok: true, id: messageId, scope: "everyone" });
    } catch (err) {
        console.error("Delete message error:", err);
        res.status(500).json({ error: "Failed to delete message." });
    }
});

app.post("/api/messages/:id/reactions", requireAuth, async (req, res) => {
    try {
        const messageId = Number(req.params.id);
        const emoji = typeof req.body?.emoji === "string" ? req.body.emoji.trim() : "";

        if (!Number.isInteger(messageId) || messageId <= 0) {
            return res.status(400).json({ error: "Invalid message ID." });
        }

        if (!ALLOWED_REACTIONS.has(emoji)) {
            return res.status(400).json({ error: "Unsupported reaction emoji." });
        }

        const existing = await db.getMessageById(messageId);
        if (!existing) {
            return res.status(404).json({ error: "Message not found." });
        }

        if (existing.isDeleted) {
            return res.status(400).json({ error: "Cannot react to a deleted message." });
        }

        const allowed = await db.isUserInConversation(existing.conversationId, req.user.id);
        if (!allowed) {
            return res.status(403).json({ error: "You do not have access to this conversation." });
        }

        const reactions = await db.toggleReaction(messageId, req.user.id, emoji);
        const participantIds = await db.getConversationParticipantIds(existing.conversationId);
        emitToParticipants(participantIds, "message_reacted", {
            messageId,
            conversationId: existing.conversationId,
            reactions
        });

        res.json({ messageId, reactions });
    } catch (err) {
        console.error("Toggle reaction error:", err);
        res.status(500).json({ error: "Failed to update reaction." });
    }
});

// =====================================
// E2EE PUBLIC KEYS & GROUP ROOM KEYS (PHASE 9)
// =====================================

app.put("/api/keys/public", requireAuth, async (req, res) => {
    try {
        const jwk = req.body?.publicKeyJwk;
        if (!isValidEcP256Jwk(jwk)) {
            return res.status(400).json({ error: "Invalid ECDH P-256 public JWK." });
        }

        const cleanJwk = { kty: "EC", crv: "P-256", x: jwk.x, y: jwk.y };
        const serialized = JSON.stringify(cleanJwk);
        const fingerprint = computeKeyFingerprint(cleanJwk);
        const rotate = Boolean(req.body?.rotate);

        const updated = await db.setUserPublicKey(req.user.id, serialized, fingerprint, { rotate });
        if (updated?.conflictPreserved) {
            return res.status(409).json({
                error: "An identity key is already registered for this account. Unlock it using your password or recovery key, or explicitly rotate keys.",
                userId: updated.id,
                publicKeyJwk: updated.publicKeyJwk,
                keyFingerprint: updated.keyFingerprint,
                keyVersion: updated.keyVersion
            });
        }

        if (req.body?.encryptedKeyBundle) {
            const validatedBundle = validateKeyBundle(req.body.encryptedKeyBundle);
            if (validatedBundle) {
                await db.setUserEncryptedKeyBundle(req.user.id, validatedBundle);
            }
        }

        const peerIds = await db.getPeerUserIdsForUser(req.user.id);
        emitToParticipants([req.user.id, ...peerIds], "keys_updated", {
            userId: req.user.id,
            publicKeyJwk: updated.publicKeyJwk,
            keyFingerprint: updated.keyFingerprint,
            keyVersion: updated.keyVersion
        });

        res.json({
            userId: updated.id,
            publicKeyJwk: updated.publicKeyJwk,
            keyFingerprint: updated.keyFingerprint,
            keyVersion: updated.keyVersion
        });
    } catch (err) {
        console.error("Publish public key error:", err);
        res.status(500).json({ error: "Failed to save public key." });
    }
});

app.put("/api/keys/backup", requireAuth, async (req, res) => {
    try {
        const bundle = validateKeyBundle(req.body?.encryptedKeyBundle);
        if (!bundle) {
            return res.status(400).json({ error: "Invalid encrypted key backup bundle." });
        }
        await db.setUserEncryptedKeyBundle(req.user.id, bundle);
        res.json({ ok: true });
    } catch (err) {
        console.error("Save key backup error:", err);
        res.status(500).json({ error: "Failed to save key backup." });
    }
});

app.put("/api/keys/recovery", requireAuth, async (req, res) => {
    try {
        const bundle = validateKeyBundle(req.body?.recoveryKeyBundle);
        if (!bundle) {
            return res.status(400).json({ error: "Invalid recovery key bundle." });
        }
        await db.setUserRecoveryKeyBundle(req.user.id, bundle);
        res.json({ ok: true });
    } catch (err) {
        console.error("Save recovery key error:", err);
        res.status(500).json({ error: "Failed to save recovery key." });
    }
});

app.get("/api/users/:id/public-key", requireAuth, async (req, res) => {
    try {
        const targetId = Number(req.params.id);
        if (!Number.isInteger(targetId) || targetId <= 0) {
            return res.status(400).json({ error: "Invalid user ID." });
        }

        const record = await db.getUserPublicKey(targetId);
        if (!record) {
            return res.status(404).json({ error: "User not found." });
        }

        res.json({
            userId: record.id,
            username: record.username,
            publicKeyJwk: record.publicKeyJwk || null,
            keyFingerprint: record.keyFingerprint || null,
            keyVersion: Number(record.keyVersion) || 1
        });
    } catch (err) {
        console.error("Get public key error:", err);
        res.status(500).json({ error: "Failed to fetch public key." });
    }
});

app.get("/api/conversations/:id/key-history", requireAuth, requireConversationMember, async (req, res) => {
    try {
        const history = await db.getConversationMemberKeyHistories(req.conversationId);
        res.json({ history });
    } catch (err) {
        console.error("Get conversation key history error:", err);
        res.status(500).json({ error: "Failed to load conversation key history." });
    }
});

app.post("/api/conversations/:id/keys", requireAuth, requireConversationMember, async (req, res) => {
    try {
        const entries = Array.isArray(req.body?.keys) ? req.body.keys : [];
        const keyVersion = Math.max(1, Number(req.body?.keyVersion) || 1);
        const onlyIfMissing = Boolean(req.body?.onlyIfMissing);
        if (entries.length === 0) {
            return res.status(400).json({ error: "No wrapped keys provided." });
        }

        const participantIds = new Set(
            (await db.getConversationParticipantIds(req.conversationId)).map(Number)
        );
        const validEntries = [];

        for (const item of entries) {
            const uid = Number(item?.userId);
            if (!participantIds.has(uid)) continue;
            if (typeof item?.encryptedKey !== "string" || typeof item?.iv !== "string") continue;
            if (!item.encryptedKey || !item.iv || item.encryptedKey.length > 4096) continue;
            validEntries.push({
                userId: uid,
                encryptedKey: item.encryptedKey,
                iv: item.iv
            });
        }

        if (validEntries.length === 0) {
            return res.status(400).json({ error: "No valid wrapped keys for conversation participants." });
        }

        const result = await db.upsertConversationKeys(req.conversationId, req.user.id, validEntries, {
            keyVersion,
            senderPublicKeyJwk: req.user.publicKeyJwk || null,
            onlyIfMissing
        });
        res.status(201).json({ ok: true, count: validEntries.length, ...result });
    } catch (err) {
        console.error("Save conversation keys error:", err);
        res.status(500).json({ error: "Failed to store conversation keys." });
    }
});

app.get("/api/conversations/:id/keys/me", requireAuth, requireConversationMember, async (req, res) => {
    try {
        const versions = await db.getConversationKeyVersionsForUser(req.conversationId, req.user.id);
        const requestedVersion = req.query?.version ? Number(req.query.version) : null;
        const selected = requestedVersion
            ? (versions.find(v => Number(v.keyVersion) === requestedVersion) || null)
            : (versions[0] || null);
        res.json({ key: selected, keys: versions });
    } catch (err) {
        console.error("Get conversation key error:", err);
        res.status(500).json({ error: "Failed to load conversation key." });
    }
});

// =====================================
// AI MESSAGING ASSISTANT (PHASE 10)
// =====================================

app.post("/api/ai/assist", requireAuth, async (req, res) => {
    try {
        const action = typeof req.body?.action === "string" ? req.body.action.trim() : "";
        const messages = Array.isArray(req.body?.messages) ? req.body.messages : [];
        const draft = typeof req.body?.draft === "string" ? req.body.draft : "";
        const tone = typeof req.body?.tone === "string" ? req.body.tone : "professional";

        const result = await generateAiAssist({ action, messages, draft, tone });
        res.json(result);
    } catch (err) {
        res.status(400).json({ error: err.message || "AI assistant request failed." });
    }
});

// =====================================
// STATUS UPDATES ROUTES (PHASE 7)
// =====================================

app.get("/api/statuses", requireAuth, async (req, res) => {
    try {
        const rows = await db.getActiveStatuses(req.user.id);
        res.json({
            statuses: rows.map(row => ({
                id: row.id,
                userId: row.userId,
                username: row.username,
                content: row.content,
                backgroundColor: row.backgroundColor,
                mediaUrl: row.mediaUrl,
                mediaType: row.mediaType,
                viewedByMe: Boolean(row.viewedByMe),
                viewCount: Number(row.viewCount) || 0,
                createdAt: row.createdAt,
                expiresAt: row.expiresAt,
                time: formatMessageTime(row.createdAt)
            }))
        });
    } catch (err) {
        console.error("Get statuses error:", err);
        res.status(500).json({ error: "Failed to load status updates." });
    }
});

app.post("/api/statuses", uploadLimiter, requireAuth, upload.single("file"), async (req, res) => {
    try {
        const content = typeof req.body?.content === "string" ? req.body.content.trim() : "";
        const rawBg = typeof req.body?.backgroundColor === "string" ? req.body.backgroundColor.trim() : "#7661e8";
        const backgroundColor = /^#[0-9a-fA-F]{6}$/.test(rawBg) ? rawBg : "#7661e8";

        if (content.length > MAX_STATUS_LENGTH) {
            if (req.file?.path) fs.unlink(req.file.path, () => {});
            return res.status(400).json({ error: `Status text cannot exceed ${MAX_STATUS_LENGTH} characters.` });
        }

        let mediaUrl = null;
        let mediaType = "text";

        if (req.file) {
            const baseMime = getBaseMime(req.file.mimetype);
            if (!baseMime.startsWith("image/") && !baseMime.startsWith("video/")) {
                fs.unlink(req.file.path, () => {});
                return res.status(400).json({ error: "Status media must be an image or video." });
            }
            if (!verifyUploadedFileSignature(req.file.path, baseMime)) {
                fs.unlink(req.file.path, () => {});
                return res.status(400).json({ error: "Uploaded status file contents do not match its media type." });
            }
            mediaType = baseMime.startsWith("video/") ? "video" : "image";
            mediaUrl = `/uploads/${encodeURIComponent(req.file.filename)}`;
            if (IS_SERVERLESS) {
                const fileBytes = fs.readFileSync(req.file.path);
                await db.saveUploadedBlob(mediaUrl, baseMime, fileBytes);
            }
        } else if (!content) {
            return res.status(400).json({ error: "Enter status text or upload a photo/video." });
        }

        const created = await db.createStatus({
            userId: req.user.id,
            content,
            backgroundColor,
            mediaUrl,
            mediaType
        });

        io.emit("status_updated", { userId: req.user.id, statusId: created.id });

        res.status(201).json({
            status: {
                ...created,
                username: req.user.username,
                viewedByMe: false,
                viewCount: 0,
                time: formatMessageTime(created.createdAt)
            }
        });
    } catch (err) {
        if (req.file?.path) fs.unlink(req.file.path, () => {});
        console.error("Create status error:", err);
        res.status(500).json({ error: "Failed to post status." });
    }
});

app.post("/api/statuses/:id/view", requireAuth, async (req, res) => {
    try {
        const statusId = Number(req.params.id);
        if (!Number.isInteger(statusId) || statusId <= 0) {
            return res.status(400).json({ error: "Invalid status ID." });
        }

        const existing = await db.getStatusById(statusId);
        if (!existing) {
            return res.status(404).json({ error: "Status not found." });
        }

        const viewCount = await db.recordStatusView(statusId, req.user.id);
        res.json({ statusId, viewCount });
    } catch (err) {
        console.error("Record status view error:", err);
        res.status(500).json({ error: "Failed to record status view." });
    }
});

app.delete("/api/statuses/:id", requireAuth, async (req, res) => {
    try {
        const statusId = Number(req.params.id);
        if (!Number.isInteger(statusId) || statusId <= 0) {
            return res.status(400).json({ error: "Invalid status ID." });
        }

        const existing = await db.getStatusById(statusId);
        if (!existing) {
            return res.status(404).json({ error: "Status not found." });
        }

        if (Number(existing.userId) !== Number(req.user.id)) {
            return res.status(403).json({ error: "You can only delete your own status." });
        }

        if (existing.mediaUrl) {
            deleteUploadedFileByUrl(existing.mediaUrl);
        }

        await db.deleteStatus(statusId);
        io.emit("status_updated", { userId: req.user.id, statusId });

        res.json({ ok: true, statusId });
    } catch (err) {
        console.error("Delete status error:", err);
        res.status(500).json({ error: "Failed to delete status." });
    }
});

// Upload & error handling middleware
app.use((err, req, res, next) => {
    if (err instanceof multer.MulterError) {
        if (err.code === "LIMIT_FILE_SIZE") {
            return res.status(400).json({ error: `File is too large (maximum ${MAX_UPLOAD_MB} MB).` });
        }
        return res.status(400).json({ error: err.message });
    }
    if (err) {
        return res.status(err.status || 500).json({ error: err.message || "Unexpected server error." });
    }
    next();
});

// =====================================
// SOCKET.IO AUTHENTICATION & EVENTS
// =====================================

io.use(async (socket, next) => {
    try {
        const token = socket.handshake.auth?.token;
        if (!token) {
            return next(new Error("Authentication required."));
        }

        const payload = jwt.verify(token, JWT_SECRET);
        if (payload.jti && await db.isTokenJtiRevoked(payload.jti)) {
            return next(new Error("Session signed out."));
        }
        const user = await db.findUserById(payload.userId);
        if (!user) {
            return next(new Error("User account not found."));
        }
        if (Number(payload.tokenVersion || 1) !== Number(user.tokenVersion || 1)) {
            return next(new Error("Session invalidated."));
        }
        if (!user.emailVerified) {
            return next(new Error("Email verification required."));
        }

        socket.data.user = {
            id: user.id,
            username: user.username
        };
        next();
    } catch (err) {
        next(new Error("Invalid or expired token."));
    }
});

io.on("connection", async (socket) => {
    const user = socket.data.user;
    console.log(`[Socket] Authenticated connection: ${user.username} (#${user.id}, ${socket.id})`);

    socket.join(`user:${user.id}`);

    if (!onlineUsers.has(user.id)) {
        onlineUsers.set(user.id, {
            id: user.id,
            username: user.username,
            sockets: new Set()
        });
    }
    onlineUsers.get(user.id).sockets.add(socket.id);
    broadcastPresence();

    // Deliver any missed calls accumulated while this user was offline
    try {
        const unseenCalls = await db.getUnseenMissedCalls(user.id);
        if (unseenCalls.length > 0) {
            socket.emit("missed_calls", {
                calls: unseenCalls.map(c => ({
                    id: c.id,
                    conversationId: c.conversationId,
                    callerId: c.callerId,
                    callerUsername: c.callerUsername,
                    callType: c.callType,
                    status: c.status,
                    createdAt: c.createdAt,
                    time: formatMessageTime(c.createdAt)
                }))
            });
            await db.markMissedCallsSeen(user.id);
        }
    } catch (err) {
        console.error("Failed to deliver unseen missed calls:", err);
    }

    socket.on("send_message", async (payload, callback) => {
        try {
            const conversationId = Number(payload?.conversationId);
            const isEncrypted = Boolean(payload?.isEncrypted);
            const text = typeof payload?.text === "string" ? payload.text.trim() : "";
            const encryptedPayload = isEncrypted ? validateEncryptedPayload(payload?.encryptedPayload) : null;

            if (!Number.isInteger(conversationId) || conversationId <= 0) {
                const error = "Invalid conversation selected.";
                if (typeof callback === "function") callback({ ok: false, error });
                return;
            }

            if (isEncrypted) {
                if (!encryptedPayload) {
                    const error = "Invalid encrypted message payload.";
                    if (typeof callback === "function") callback({ ok: false, error });
                    return;
                }
            } else {
                if (!text) {
                    const error = "Message cannot be empty.";
                    if (typeof callback === "function") callback({ ok: false, error });
                    return;
                }

                if (text.length > MAX_MESSAGE_LENGTH) {
                    const error = `Message cannot exceed ${MAX_MESSAGE_LENGTH} characters.`;
                    if (typeof callback === "function") callback({ ok: false, error });
                    return;
                }
            }

            const allowed = await db.isUserInConversation(conversationId, user.id);
            if (!allowed) {
                const error = "You are not a participant in this conversation.";
                if (typeof callback === "function") callback({ ok: false, error });
                return;
            }

            const saved = await db.saveMessage({
                conversationId,
                senderId: user.id,
                body: isEncrypted ? "" : text,
                isEncrypted,
                encryptedPayload,
                messageType: "text"
            });

            const message = formatMessagePayload(saved, user.username);
            const participantIds = await db.getConversationParticipantIds(conversationId);
            emitToParticipants(participantIds, "receive_message", message);

            if (typeof callback === "function") {
                callback({ ok: true, message });
            }
        } catch (err) {
            console.error("Socket send_message error:", err);
            const error = "Failed to save and send message.";
            if (typeof callback === "function") callback({ ok: false, error });
            socket.emit("error_message", { error });
        }
    });

    socket.on("typing", async (payload) => {
        try {
            const conversationId = Number(payload?.conversationId);
            const isTyping = Boolean(payload?.isTyping);

            if (!Number.isInteger(conversationId) || conversationId <= 0) {
                return;
            }

            const allowed = await db.isUserInConversation(conversationId, user.id);
            if (!allowed) {
                return;
            }

            const participantIds = await db.getConversationParticipantIds(conversationId);
            participantIds.forEach(participantId => {
                if (participantId !== user.id) {
                    io.to(`user:${participantId}`).emit("user_typing", {
                        conversationId,
                        userId: user.id,
                        username: user.username,
                        isTyping
                    });
                }
            });
        } catch (err) {
            console.error("Socket typing error:", err);
        }
    });

    async function recordCallHistoryMessage({ conversationId, callerId, callerUsername, calleeId, callType, status }) {
        const labelPrefix = callType === "video" ? "Video call" : "Voice call";
        let bodyText = labelPrefix;
        if (status === "missed") {
            bodyText = callType === "video" ? "Missed video call" : "Missed voice call";
        } else if (status === "declined") {
            bodyText = callType === "video" ? "Declined video call" : "Declined voice call";
        }

        const calleeOnline = isUserOnline(calleeId);
        const callLog = await db.createCallLog({
            conversationId,
            callerId,
            calleeId,
            callType,
            status,
            seenByCallee: status === "answered" || calleeOnline
        });

        const savedMsg = await db.saveMessage({
            conversationId,
            senderId: callerId,
            body: bodyText,
            messageType: "call"
        });

        const formattedMsg = formatMessagePayload(savedMsg, callerUsername);
        const participantIds = await db.getConversationParticipantIds(conversationId);
        emitToParticipants(participantIds, "receive_message", formattedMsg);

        return { callLog, message: formattedMsg };
    }

    socket.on("call_initiate", async (payload, callback) => {
        try {
            const conversationId = Number(payload?.conversationId);
            const callType = payload?.callType === "video" ? "video" : "audio";
            const offer = payload?.offer || null;

            if (!Number.isInteger(conversationId) || conversationId <= 0) {
                if (typeof callback === "function") callback({ ok: false, error: "Invalid call request." });
                return;
            }

            const allowed = await db.isUserInConversation(conversationId, user.id);
            if (!allowed) {
                if (typeof callback === "function") callback({ ok: false, error: "You do not have access to this conversation." });
                return;
            }

            const conversation = await db.getConversationById(conversationId);
            if (!conversation || conversation.isGroup) {
                if (typeof callback === "function") callback({ ok: false, error: "Voice and video calls are currently supported in 1-to-1 private chats." });
                return;
            }

            const participantIds = await db.getConversationParticipantIds(conversationId);
            const targetUserId = participantIds.find(id => Number(id) !== Number(user.id));

            if (!targetUserId) {
                if (typeof callback === "function") callback({ ok: false, error: "Recipient not found." });
                return;
            }

            // Allow calling an offline user and record a persistent missed call for when they return
            if (!isUserOnline(targetUserId)) {
                const { callLog } = await recordCallHistoryMessage({
                    conversationId,
                    callerId: user.id,
                    callerUsername: user.username,
                    calleeId: targetUserId,
                    callType,
                    status: "missed"
                });

                if (typeof callback === "function") {
                    callback({ ok: true, targetUserId, targetOffline: true, callLogId: callLog.id });
                }
                return;
            }

            if (!offer) {
                if (typeof callback === "function") callback({ ok: false, error: "Missing WebRTC call offer." });
                return;
            }

            if (activeCalls.has(Number(user.id))) {
                if (typeof callback === "function") callback({ ok: false, error: "You are already on another call." });
                return;
            }

            if (activeCalls.has(Number(targetUserId))) {
                if (typeof callback === "function") callback({ ok: false, error: "User is currently busy on another call." });
                return;
            }

            const callMeta = {
                peerId: Number(targetUserId),
                conversationId,
                callerId: user.id,
                callerUsername: user.username,
                calleeId: Number(targetUserId),
                callType,
                answered: false
            };
            activeCalls.set(Number(user.id), callMeta);
            activeCalls.set(Number(targetUserId), { ...callMeta, peerId: Number(user.id) });

            io.to(`user:${targetUserId}`).emit("incoming_call", {
                conversationId,
                callerId: user.id,
                callerUsername: user.username,
                callType,
                offer
            });

            if (typeof callback === "function") {
                callback({ ok: true, targetUserId, targetOffline: false });
            }
        } catch (err) {
            console.error("call_initiate error:", err);
            if (typeof callback === "function") callback({ ok: false, error: "Could not start call." });
        }
    });

    socket.on("call_answer", async (payload) => {
        try {
            const conversationId = Number(payload?.conversationId);
            const targetUserId = Number(payload?.targetUserId);
            const answer = payload?.answer;
            if (!conversationId || !targetUserId || !answer) return;

            const allowed = await db.isUserInConversation(conversationId, user.id);
            if (!allowed) return;

            const myCall = activeCalls.get(Number(user.id));
            if (!myCall || Number(myCall.peerId) !== targetUserId || Number(myCall.conversationId) !== conversationId) {
                return;
            }
            myCall.answered = true;
            const peerCall = activeCalls.get(Number(targetUserId));
            if (peerCall && Number(peerCall.peerId) === Number(user.id)) {
                peerCall.answered = true;
            }

            io.to(`user:${targetUserId}`).emit("call_answered", {
                conversationId,
                answererId: user.id,
                answer
            });
        } catch (err) {
            console.error("call_answer error:", err);
        }
    });

    socket.on("call_ice_candidate", async (payload) => {
        try {
            const conversationId = Number(payload?.conversationId);
            const targetUserId = Number(payload?.targetUserId);
            const candidate = payload?.candidate;
            if (!conversationId || !targetUserId || !candidate) return;

            const allowed = await db.isUserInConversation(conversationId, user.id);
            if (!allowed) return;

            const myCall = activeCalls.get(Number(user.id));
            if (!myCall || Number(myCall.peerId) !== targetUserId || Number(myCall.conversationId) !== conversationId) {
                return;
            }

            io.to(`user:${targetUserId}`).emit("call_ice_candidate", {
                conversationId,
                senderId: user.id,
                candidate
            });
        } catch (err) {
            console.error("call_ice_candidate error:", err);
        }
    });

    socket.on("call_reject", async (payload) => {
        try {
            const conversationId = Number(payload?.conversationId);
            const targetUserId = Number(payload?.targetUserId);
            const reason = typeof payload?.reason === "string" ? payload.reason : "declined";
            if (!conversationId || !targetUserId) return;

            const callInfo = activeCalls.get(Number(user.id));
            if (!callInfo || Number(callInfo.peerId) !== targetUserId || Number(callInfo.conversationId) !== conversationId) {
                return;
            }

            activeCalls.delete(Number(user.id));
            if (Number(activeCalls.get(targetUserId)?.peerId) === Number(user.id)) {
                activeCalls.delete(targetUserId);
            }

            await recordCallHistoryMessage({
                conversationId: callInfo.conversationId,
                callerId: callInfo.callerId,
                callerUsername: callInfo.callerUsername,
                calleeId: callInfo.calleeId,
                callType: callInfo.callType,
                status: reason === "busy" ? "missed" : "declined"
            });

            io.to(`user:${targetUserId}`).emit("call_rejected", {
                conversationId: callInfo.conversationId,
                userId: user.id,
                reason
            });
        } catch (err) {
            console.error("call_reject error:", err);
        }
    });

    socket.on("call_end", async (payload) => {
        try {
            const conversationId = Number(payload?.conversationId);
            const targetUserId = Number(payload?.targetUserId);
            const callInfo = activeCalls.get(Number(user.id));
            if (!callInfo) return;
            if (conversationId && Number(callInfo.conversationId) !== conversationId) return;
            if (targetUserId && Number(callInfo.peerId) !== targetUserId) return;

            const resolvedConversationId = callInfo.conversationId;
            const resolvedPeerId = Number(callInfo.peerId);
            activeCalls.delete(Number(user.id));
            if (Number(activeCalls.get(resolvedPeerId)?.peerId) === Number(user.id)) {
                activeCalls.delete(resolvedPeerId);
            }

            io.to(`user:${resolvedPeerId}`).emit("call_ended", {
                conversationId: resolvedConversationId,
                userId: user.id
            });

            const status = callInfo.answered ? "answered" : "missed";
            await recordCallHistoryMessage({
                conversationId: resolvedConversationId,
                callerId: callInfo.callerId,
                callerUsername: callInfo.callerUsername,
                calleeId: callInfo.calleeId,
                callType: callInfo.callType,
                status
            });
        } catch (err) {
            console.error("call_end error:", err);
        }
    });

    socket.on("disconnect", async (reason) => {
        console.log(`[Socket] Disconnected: ${user.username} (${socket.id}, ${reason})`);
        const entry = onlineUsers.get(user.id);
        if (entry) {
            entry.sockets.delete(socket.id);
            if (entry.sockets.size === 0) {
                onlineUsers.delete(user.id);
                const callInfo = activeCalls.get(Number(user.id));
                if (callInfo) {
                    const peerId = Number(callInfo.peerId);
                    activeCalls.delete(Number(user.id));
                    if (Number(activeCalls.get(peerId)?.peerId) === Number(user.id)) {
                        activeCalls.delete(peerId);
                    }
                    io.to(`user:${peerId}`).emit("call_ended", {
                        conversationId: callInfo.conversationId,
                        userId: user.id,
                        reason: "disconnected"
                    });
                    try {
                        await recordCallHistoryMessage({
                            conversationId: callInfo.conversationId,
                            callerId: callInfo.callerId,
                            callerUsername: callInfo.callerUsername,
                            calleeId: callInfo.calleeId,
                            callType: callInfo.callType,
                            status: callInfo.answered ? "answered" : "missed"
                        });
                    } catch (err) {
                        console.error("disconnect call history error:", err);
                    }
                }
            }
        }
        broadcastPresence();
    });
});

// =====================================
// STARTUP
// =====================================

async function runExpiredStatusCleanup() {
    try {
        const mediaUrls = await db.cleanupExpiredStatuses();
        mediaUrls.forEach(deleteUploadedFileByUrl);
        await db.cleanupExpiredAuthArtifacts();
    } catch (err) {
        console.warn("Expired status cleanup warning:", err.message);
    }
}

async function startServer() {
    try {
        for (let attempt = 1; attempt <= 3; attempt += 1) {
            try {
                await db.initDatabase();
                break;
            } catch (err) {
                if (attempt === 3) throw err;
                console.warn(`PostgreSQL startup attempt ${attempt} failed (${err.message}); retrying...`);
                await new Promise(r => setTimeout(r, 2000));
            }
        }
        console.log("PostgreSQL connected and schema initialized.");
        await runExpiredStatusCleanup();
        setInterval(runExpiredStatusCleanup, 60 * 60 * 1000).unref();

        server.listen(PORT, () => {
            console.log(`Vynk server running on http://localhost:${PORT}`);
        });
    } catch (err) {
        console.error("Failed to start server:", err.message);
        process.exit(1);
    }
}

async function shutdownGracefully(signal) {
    console.log(`\nReceived ${signal}. Closing Vynk gracefully...`);
    io.close();
    server.close(async () => {
        try {
            await db.pool.end();
        } catch {
            // Ignore pool close errors on exit
        }
        process.exit(0);
    });
    setTimeout(() => process.exit(0), 4000).unref();
}

if (require.main === module) {
    process.on("SIGINT", () => shutdownGracefully("SIGINT"));
    process.on("SIGTERM", () => shutdownGracefully("SIGTERM"));
    startServer();
}

module.exports = app;
