require("dotenv").config();
const assert = require("assert");
const net = require("net");
const path = require("path");
const { execFileSync, spawn } = require("child_process");
const { webcrypto } = require("crypto");
const db = require("../db");

const subtle = webcrypto.subtle;
const ROOT_DIR = path.resolve(__dirname, "..");

function getFreePort() {
    return new Promise((resolve, reject) => {
        const srv = net.createServer();
        srv.unref();
        srv.on("error", reject);
        srv.listen(0, "127.0.0.1", () => {
            const { port } = srv.address();
            srv.close(() => resolve(port));
        });
    });
}

function startLocalSmtpCapture() {
    const messages = [];
    const waiters = [];

    const server = net.createServer((socket) => {
        let inData = false;
        let buffer = "";
        let dataBuffer = "";
        let currentRcpt = "";

        socket.write("220 vynk.test SMTP Service Ready\r\n");

        socket.on("data", (chunk) => {
            buffer += chunk.toString("utf8");

            while (buffer.length > 0) {
                if (inData) {
                    const endIdx = buffer.indexOf("\r\n.\r\n");
                    const altIdx = buffer.indexOf("\n.\n");
                    const matchIdx = endIdx !== -1 ? endIdx : altIdx;
                    const delimLen = endIdx !== -1 ? 5 : 3;

                    if (matchIdx === -1) {
                        return;
                    }

                    dataBuffer += buffer.slice(0, matchIdx);
                    buffer = buffer.slice(matchIdx + delimLen);
                    inData = false;

                    const normalizedBody = dataBuffer
                        .replace(/=\r?\n/g, "")
                        .replace(/=3D/g, "=");
                    const codeMatch = normalizedBody.match(/Verification Code:\s*(\d{6})/i)
                        || normalizedBody.match(/>(\d{6})<\/div>/i);

                    const record = {
                        to: currentRcpt,
                        raw: normalizedBody,
                        code: codeMatch ? codeMatch[1] : null
                    };
                    messages.push(record);
                    for (let i = waiters.length - 1; i >= 0; i -= 1) {
                        if (waiters[i].predicate(record)) {
                            const w = waiters.splice(i, 1)[0];
                            clearTimeout(w.timer);
                            w.resolve(record);
                        }
                    }

                    dataBuffer = "";
                    socket.write("250 2.0.0 Ok: queued\r\n");
                    continue;
                }

                const nlIdx = buffer.indexOf("\n");
                if (nlIdx === -1) return;
                const line = buffer.slice(0, nlIdx).replace(/\r$/, "");
                buffer = buffer.slice(nlIdx + 1);
                const upper = line.toUpperCase();

                if (upper.startsWith("EHLO") || upper.startsWith("HELO")) {
                    socket.write("250-vynk.test\r\n250 OK\r\n");
                } else if (upper.startsWith("MAIL FROM:")) {
                    dataBuffer = "";
                    socket.write("250 2.1.0 Ok\r\n");
                } else if (upper.startsWith("RCPT TO:")) {
                    currentRcpt = line.slice(8).replace(/[<>]/g, "").trim().toLowerCase();
                    socket.write("250 2.1.5 Ok\r\n");
                } else if (upper === "DATA") {
                    inData = true;
                    socket.write("354 End data with <CR><LF>.<CR><LF>\r\n");
                } else if (upper === "QUIT") {
                    socket.write("221 2.0.0 Bye\r\n");
                    socket.end();
                } else if (upper === "RSET" || upper === "NOOP") {
                    socket.write("250 Ok\r\n");
                } else {
                    socket.write("250 Ok\r\n");
                }
            }
        });
    });

    return new Promise((resolve, reject) => {
        server.on("error", reject);
        server.listen(0, "127.0.0.1", () => {
            const { port } = server.address();
            resolve({
                port,
                messages,
                waitForEmail(email, sinceIndex = 0, timeoutMs = 8000) {
                    const target = String(email).toLowerCase();
                    for (let i = sinceIndex; i < messages.length; i += 1) {
                        if (messages[i].to.includes(target) && messages[i].code) {
                            return Promise.resolve(messages[i]);
                        }
                    }
                    return new Promise((res, rej) => {
                        const timer = setTimeout(() => {
                            rej(new Error(`Timed out waiting for SMTP email to ${target}`));
                        }, timeoutMs);
                        waiters.push({
                            predicate: (rec) => rec.to.includes(target) && Boolean(rec.code),
                            resolve: res,
                            timer
                        });
                    });
                },
                close() {
                    return new Promise((res) => server.close(() => res()));
                }
            });
        });
    });
}

async function startTestServer(port, smtpPort) {
    const child = spawn(process.execPath, [path.join(ROOT_DIR, "server.js")], {
        cwd: ROOT_DIR,
        env: {
            ...process.env,
            PORT: String(port),
            SMTP_HOST: "127.0.0.1",
            SMTP_PORT: String(smtpPort),
            SMTP_SECURE: "false",
            EMAIL_FROM: "Vynk Security <noreply@vynk.test>",
            RESEND_API_KEY: ""
        },
        stdio: ["ignore", "pipe", "pipe"]
    });

    let logs = "";
    child.stdout.on("data", chunk => { logs += chunk.toString(); });
    child.stderr.on("data", chunk => { logs += chunk.toString(); });

    const baseUrl = `http://127.0.0.1:${port}`;
    const started = await new Promise((resolve, reject) => {
        const deadline = Date.now() + 45000;
        const poll = async () => {
            if (child.exitCode !== null) {
                reject(new Error(`Test server exited early (${child.exitCode}): ${logs}`));
                return;
            }
            try {
                const res = await fetch(`${baseUrl}/api/health`);
                if (res.ok) {
                    const data = await res.json();
                    if (data.database === "connected") {
                        resolve(true);
                        return;
                    }
                }
            } catch {
                // Retry until ready
            }
            if (Date.now() > deadline) {
                reject(new Error(`Timed out waiting for test server on ${baseUrl}: ${logs}`));
                return;
            }
            setTimeout(poll, 300);
        };
        poll();
    });

    assert.strictEqual(started, true);
    return {
        baseUrl,
        async stop() {
            if (child.exitCode === null) {
                child.kill("SIGTERM");
                await new Promise((res) => {
                    const t = setTimeout(() => {
                        if (child.exitCode === null) child.kill("SIGKILL");
                        res();
                    }, 3000);
                    child.once("exit", () => { clearTimeout(t); res(); });
                });
            }
        }
    };
}

function makeApiClient(baseUrl) {
    return async function api(route, { method = "GET", token, body } = {}) {
        const isForm = body instanceof FormData;
        const headers = isForm ? {} : { "Content-Type": "application/json" };
        if (token) headers.Authorization = `Bearer ${token}`;

        const res = await fetch(`${baseUrl}${route}`, {
            method,
            headers,
            body: isForm ? body : (body !== undefined ? JSON.stringify(body) : undefined)
        });
        const data = await res.json().catch(() => ({}));
        return { status: res.status, headers: res.headers, data };
    };
}

function connectSocketIO(baseUrl, token) {
    const wsUrl = baseUrl.replace(/^http/, "ws") + "/socket.io/?EIO=4&transport=websocket";
    return new Promise((resolve, reject) => {
        const ws = new WebSocket(wsUrl);
        const listeners = new Map();
        const acks = new Map();
        let ackSeq = 1;
        let connected = false;

        ws.addEventListener("message", (evt) => {
            const raw = String(evt.data);
            if (raw === "2") { ws.send("3"); return; }
            if (raw.startsWith("0")) { ws.send(`40${JSON.stringify({ token })}`); return; }
            if (raw.startsWith("40")) {
                connected = true;
                resolve({
                    on(event, cb) {
                        if (!listeners.has(event)) listeners.set(event, []);
                        listeners.get(event).push(cb);
                    },
                    emit(event, payload) {
                        ws.send(`42${JSON.stringify([event, payload])}`);
                    },
                    emitAck(event, payload, timeoutMs = 6000) {
                        return new Promise((resAck, rejAck) => {
                            const id = ackSeq++;
                            const timer = setTimeout(() => {
                                acks.delete(id);
                                rejAck(new Error(`Timed out waiting for ack of "${event}"`));
                            }, timeoutMs);
                            acks.set(id, (resp) => {
                                clearTimeout(timer);
                                resAck(resp);
                            });
                            ws.send(`42${id}${JSON.stringify([event, payload])}`);
                        });
                    },
                    close() { ws.close(); }
                });
                return;
            }
            if (raw.startsWith("43")) {
                const match = raw.match(/^43(\d+)(\[.*\])$/);
                if (match) {
                    const cb = acks.get(Number(match[1]));
                    if (cb) { acks.delete(Number(match[1])); cb(JSON.parse(match[2])[0]); }
                }
                return;
            }
            if (raw.startsWith("44")) {
                try { ws.close(); } catch {}
                reject(new Error(`Socket auth rejected: ${raw}`));
                return;
            }
            if (raw.startsWith("42")) {
                const parsed = JSON.parse(raw.slice(2));
                if (Array.isArray(parsed)) {
                    (listeners.get(parsed[0]) || []).forEach(cb => cb(parsed[1]));
                }
            }
        });

        ws.addEventListener("error", (err) => { if (!connected) reject(err); });
    });
}

function waitForEvent(socketClient, eventName, predicate = () => true, timeoutMs = 4500) {
    return new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error(`Timed out waiting for "${eventName}"`)), timeoutMs);
        socketClient.on(eventName, (payload) => {
            if (predicate(payload)) { clearTimeout(timer); resolve(payload); }
        });
    });
}

async function wrapKeyringWithSecret(keyringObj, secret) {
    const salt = webcrypto.getRandomValues(new Uint8Array(16));
    const iv = webcrypto.getRandomValues(new Uint8Array(12));
    const baseKey = await subtle.importKey("raw", new TextEncoder().encode(secret), "PBKDF2", false, ["deriveKey"]);
    const aesKey = await subtle.deriveKey(
        { name: "PBKDF2", salt, iterations: 250000, hash: "SHA-256" },
        baseKey,
        { name: "AES-GCM", length: 256 },
        false,
        ["encrypt"]
    );
    const cipherBuffer = await subtle.encrypt(
        { name: "AES-GCM", iv },
        aesKey,
        new TextEncoder().encode(JSON.stringify(keyringObj))
    );
    return JSON.stringify({
        v: 1,
        alg: "PBKDF2-SHA256-AES-GCM-256",
        iter: 250000,
        salt: Buffer.from(salt).toString("base64"),
        iv: Buffer.from(iv).toString("base64"),
        ciphertext: Buffer.from(cipherBuffer).toString("base64")
    });
}

async function unwrapKeyringWithSecret(bundleJson, secret) {
    const parsed = typeof bundleJson === "string" ? JSON.parse(bundleJson) : bundleJson;
    const baseKey = await subtle.importKey("raw", new TextEncoder().encode(secret), "PBKDF2", false, ["deriveKey"]);
    const aesKey = await subtle.deriveKey(
        {
            name: "PBKDF2",
            salt: Buffer.from(parsed.salt, "base64"),
            iterations: Number(parsed.iter) || 250000,
            hash: "SHA-256"
        },
        baseKey,
        { name: "AES-GCM", length: 256 },
        false,
        ["decrypt"]
    );
    const plainBuffer = await subtle.decrypt(
        { name: "AES-GCM", iv: Buffer.from(parsed.iv, "base64") },
        aesKey,
        Buffer.from(parsed.ciphertext, "base64")
    );
    return JSON.parse(new TextDecoder().decode(plainBuffer));
}

async function deriveDirectAes(privateJwk, partnerPublicJwk, convId) {
    const priv = await subtle.importKey("jwk", privateJwk, { name: "ECDH", namedCurve: "P-256" }, false, ["deriveBits"]);
    const pub = await subtle.importKey("jwk", partnerPublicJwk, { name: "ECDH", namedCurve: "P-256" }, false, []);
    const bits = await subtle.deriveBits({ name: "ECDH", public: pub }, priv, 256);
    const hkdfKey = await subtle.importKey("raw", bits, "HKDF", false, ["deriveKey"]);
    return subtle.deriveKey(
        {
            name: "HKDF",
            hash: "SHA-256",
            salt: new TextEncoder().encode("vynk-e2ee-salt-v1"),
            info: new TextEncoder().encode(`dm-${convId}`)
        },
        hkdfKey,
        { name: "AES-GCM", length: 256 },
        false,
        ["encrypt", "decrypt"]
    );
}

async function registerAndVerifyUser(api, smtp, { username, email, password, publicKeyJwk = null, encryptedKeyBundle = null }) {
    const beforeCount = smtp.messages.length;
    const reg = await api("/api/auth/register", {
        method: "POST",
        body: {
            username,
            email,
            password,
            ...(publicKeyJwk ? { publicKeyJwk } : {}),
            ...(encryptedKeyBundle ? { encryptedKeyBundle } : {})
        }
    });
    assert.strictEqual(reg.status, 201, `Registration failed: ${JSON.stringify(reg.data)}`);
    assert.strictEqual(reg.data.requiresVerification, true);

    const emailMsg = await smtp.waitForEmail(email, beforeCount);
    assert.ok(emailMsg.raw.includes("Vynk"), "Verification email must carry Vynk branding");
    assert.ok(/expire/i.test(emailMsg.raw), "Verification email must state expiration");
    assert.ok(/never share|do not share/i.test(emailMsg.raw), "Verification email must warn not to share the code");

    const ver = await api("/api/auth/verify-email", {
        method: "POST",
        body: { email, code: emailMsg.code }
    });
    assert.strictEqual(ver.status, 200, `Verify failed: ${JSON.stringify(ver.data)}`);
    assert.strictEqual(ver.data.user.emailVerified, true);
    return { ...ver.data, verificationEmail: emailMsg };
}

async function loginOrRegisterExisting(api, smtp, username, email, password) {
    const existing = await api("/api/auth/login", {
        method: "POST",
        body: { identifier: email, password }
    });
    if (existing.status === 200) return existing.data;
    return registerAndVerifyUser(api, smtp, { username, email, password });
}

async function run() {
    // 1. Syntax checks across all JS files
    ["mailer.js", "db.js", "ai.js", "server.js", "script.js", "api/index.js"].forEach(file => {
        execFileSync(process.execPath, ["--check", path.join(ROOT_DIR, file)], { stdio: "inherit" });
    });
    console.log("[PASS] Syntax checks passed for mailer.js, db.js, ai.js, server.js, script.js, api/index.js");

    const smtp = await startLocalSmtpCapture();
    const port1 = await getFreePort();
    let srv = await startTestServer(port1, smtp.port);
    const createdTempUserIds = [];

    try {
        let api = makeApiClient(srv.baseUrl);
        const suffix = Date.now();

        // 2. Health check + security headers + email config check
        const health = await api("/api/health");
        assert.strictEqual(health.status, 200);
        assert.strictEqual(health.data.database, "connected");
        assert.strictEqual(health.data.emailConfigured, true);
        assert.strictEqual(health.data.emailProvider, "smtp");
        assert.strictEqual(health.headers.get("x-content-type-options"), "nosniff");
        assert.strictEqual(health.headers.get("x-frame-options"), "SAMEORIGIN");
        assert.strictEqual(health.headers.get("cross-origin-resource-policy"), "same-origin");
        assert.ok(health.headers.get("content-security-policy"), "CSP header should be set");
        assert.strictEqual(health.headers.get("x-powered-by"), null);
        console.log("[PASS] Health check, email config & security headers verified");

        // 3. Compulsory email verification, duplicate guards, expiration, attempts & lockout
        const alphaEmail = `e2e_alpha_${suffix}@vynk.test`;
        const alphaUser = `Alpha_${suffix}`;
        const alphaPass1 = "AlphaStrong!2026";
        const alphaPass2 = "AlphaRotated!2026";
        const alphaPass3 = "AlphaFinal!2026";

        const kpA1 = await subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]);
        const pubA1 = await subtle.exportKey("jwk", kpA1.publicKey);
        const privA1 = await subtle.exportKey("jwk", kpA1.privateKey);
        const bundleA1 = await wrapKeyringWithSecret({
            activeVersion: 1,
            keys: { "1": { publicJwk: pubA1, privateJwk: privA1 } }
        }, alphaPass1);

        const regAlpha = await api("/api/auth/register", {
            method: "POST",
            body: {
                username: alphaUser,
                email: alphaEmail,
                password: alphaPass1,
                publicKeyJwk: pubA1,
                encryptedKeyBundle: bundleA1
            }
        });
        assert.strictEqual(regAlpha.status, 201);
        assert.strictEqual(regAlpha.data.requiresVerification, true);
        assert.strictEqual(regAlpha.data.token, undefined, "Unverified registration must not mint JWT");
        const firstCodeMail = await smtp.waitForEmail(alphaEmail, 0);
        createdTempUserIds.push(regAlpha.data.userId || null);

        // Unverified login blocked
        const unverifiedLogin = await api("/api/auth/login", {
            method: "POST",
            body: { identifier: alphaEmail, password: alphaPass1 }
        });
        assert.strictEqual(unverifiedLogin.status, 403);
        assert.strictEqual(unverifiedLogin.data.requiresVerification, true);

        // Duplicate email (case-insensitive) & duplicate username blocked
        const dupEmail = await api("/api/auth/register", {
            method: "POST",
            body: { username: `Other_${suffix}`, email: alphaEmail.toUpperCase(), password: alphaPass1 }
        });
        assert.strictEqual(dupEmail.status, 409, "Case-insensitive duplicate email must be rejected");

        const dupUser = await api("/api/auth/register", {
            method: "POST",
            body: { username: alphaUser.toLowerCase(), email: `other_${suffix}@vynk.test`, password: alphaPass1 }
        });
        assert.strictEqual(dupUser.status, 409, "Case-insensitive duplicate username must be rejected");

        // Wrong verification code decrements attempt counter
        const badVerify = await api("/api/auth/verify-email", {
            method: "POST",
            body: { email: alphaEmail, code: "000000" }
        });
        assert.strictEqual(badVerify.status, 400);

        // Cooldown on immediate resend
        const immediateResend = await api("/api/auth/resend-verification", {
            method: "POST",
            body: { email: alphaEmail }
        });
        assert.strictEqual(immediateResend.status, 429, "Immediate resend before 60s cooldown must be rate-limited");

        // Expired code check: force expire latest OTP in DB, confirm rejection, then backdate created_at & resend fresh code
        await db.pool.query(
            `UPDATE verification_codes SET expires_at = NOW() - INTERVAL '2 minutes', created_at = NOW() - INTERVAL '2 minutes' WHERE email = $1 AND purpose = 'email_verify'`,
            [alphaEmail]
        );
        const expiredVerify = await api("/api/auth/verify-email", {
            method: "POST",
            body: { email: alphaEmail, code: firstCodeMail.code }
        });
        assert.strictEqual(expiredVerify.status, 400, "Expired verification code must be rejected");

        const resendAfterCooldown = await api("/api/auth/resend-verification", {
            method: "POST",
            body: { email: alphaEmail }
        });
        assert.strictEqual(resendAfterCooldown.status, 200);
        const resentCodeMail = await smtp.waitForEmail(alphaEmail, smtp.messages.length - 1);

        const verifiedAlpha = await api("/api/auth/verify-email", {
            method: "POST",
            body: { email: alphaEmail, code: resentCodeMail.code }
        });
        assert.strictEqual(verifiedAlpha.status, 200);
        assert.ok(verifiedAlpha.data.token);
        createdTempUserIds.push(verifiedAlpha.data.user.id);
        console.log("[PASS] Email verification, uniqueness, expiry, resend cooldown & unverified block verified");

        // 4. Logout jti revocation, brute-force lockout, forgot/reset password, change password, logout-all
        const meBeforeLogout = await api("/api/auth/me", { token: verifiedAlpha.data.token });
        assert.strictEqual(meBeforeLogout.status, 200);

        const logoutRes = await api("/api/auth/logout", { method: "POST", token: verifiedAlpha.data.token });
        assert.strictEqual(logoutRes.status, 200);

        const meAfterLogout = await api("/api/auth/me", { token: verifiedAlpha.data.token });
        assert.strictEqual(meAfterLogout.status, 401, "Logged-out token jti must be rejected");

        // Fresh login then 5 wrong password attempts -> lockout
        const freshLogin = await api("/api/auth/login", {
            method: "POST",
            body: { identifier: alphaEmail, password: alphaPass1 }
        });
        assert.strictEqual(freshLogin.status, 200);
        const preResetToken = freshLogin.data.token;

        for (let i = 0; i < 5; i += 1) {
            await api("/api/auth/login", {
                method: "POST",
                body: { identifier: alphaEmail, password: "WrongPassword999!" }
            });
        }
        const lockedLogin = await api("/api/auth/login", {
            method: "POST",
            body: { identifier: alphaEmail, password: alphaPass1 }
        });
        assert.strictEqual(lockedLogin.status, 429, "Account must lock after 5 failed attempts");

        // Unknown email forgot-password returns generic 200 (no enumeration)
        const unknownForgot = await api("/api/auth/forgot-password", {
            method: "POST",
            body: { email: `nonexistent_${suffix}@vynk.test` }
        });
        assert.strictEqual(unknownForgot.status, 200);

        // Forgot & reset password clears lock & invalidates prior tokens
        const beforeResetMailIdx = smtp.messages.length;
        const forgotAlpha = await api("/api/auth/forgot-password", {
            method: "POST",
            body: { email: alphaEmail }
        });
        assert.strictEqual(forgotAlpha.status, 200);
        const resetMail = await smtp.waitForEmail(alphaEmail, beforeResetMailIdx);

        const resetAlpha = await api("/api/auth/reset-password", {
            method: "POST",
            body: { email: alphaEmail, code: resetMail.code, newPassword: alphaPass2 }
        });
        assert.strictEqual(resetAlpha.status, 200);

        const oldTokenAfterReset = await api("/api/auth/me", { token: preResetToken });
        assert.strictEqual(oldTokenAfterReset.status, 401, "Token issued before password reset must be invalidated");

        const loginAfterReset = await api("/api/auth/login", {
            method: "POST",
            body: { identifier: alphaEmail, password: alphaPass2 }
        });
        assert.strictEqual(loginAfterReset.status, 200);

        // Authenticated password change + re-wrapped bundle + old token revocation
        const bundleA2 = await wrapKeyringWithSecret({
            activeVersion: 1,
            keys: { "1": { publicJwk: pubA1, privateJwk: privA1 } }
        }, alphaPass3);
        const changeRes = await api("/api/auth/change-password", {
            method: "POST",
            token: loginAfterReset.data.token,
            body: {
                currentPassword: alphaPass2,
                newPassword: alphaPass3,
                encryptedKeyBundle: bundleA2
            }
        });
        assert.strictEqual(changeRes.status, 200);
        assert.strictEqual(
            (await api("/api/auth/me", { token: loginAfterReset.data.token })).status,
            401,
            "Token before change-password must be invalidated"
        );

        const logoutAllRes = await api("/api/auth/logout-all", {
            method: "POST",
            token: changeRes.data.token
        });
        assert.strictEqual(logoutAllRes.status, 200);
        assert.strictEqual(
            (await api("/api/auth/me", { token: changeRes.data.token })).status,
            401,
            "Token must be rejected after logout-all"
        );
        console.log("[PASS] Brute-force lockout, forgot/reset password, change password, jti & tokenVersion revocation verified");

        // 5. E2EE Multi-Browser Key Sync, v2 Key History, Emoji/Unicode/Long Messages & Concurrent Group Keys
        const betaEmail = `e2e_beta_${suffix}@vynk.test`;
        const betaPass = "BetaStrong!2026";
        const kpB1 = await subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]);
        const pubB1 = await subtle.exportKey("jwk", kpB1.publicKey);
        const privB1 = await subtle.exportKey("jwk", kpB1.privateKey);
        const bundleB1 = await wrapKeyringWithSecret({
            activeVersion: 1,
            keys: { "1": { publicJwk: pubB1, privateJwk: privB1 } }
        }, betaPass);

        const verifiedBeta = await registerAndVerifyUser(api, smtp, {
            username: `Beta_${suffix}`,
            email: betaEmail,
            password: betaPass,
            publicKeyJwk: pubB1,
            encryptedKeyBundle: bundleB1
        });
        createdTempUserIds.push(verifiedBeta.user.id);

        const alphaReLogin = await api("/api/auth/login", {
            method: "POST",
            body: { identifier: alphaEmail, password: alphaPass3 }
        });
        assert.strictEqual(alphaReLogin.status, 200);
        const alphaToken = alphaReLogin.data.token;
        const betaToken = verifiedBeta.token;

        // Guard: PUT /api/keys/public without rotate:true refuses overwriting existing key
        const kpRogue = await subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]);
        const pubRogue = await subtle.exportKey("jwk", kpRogue.publicKey);
        const overwriteConflict = await api("/api/keys/public", {
            method: "PUT",
            token: betaToken,
            body: { publicKeyJwk: pubRogue }
        });
        assert.strictEqual(overwriteConflict.status, 409, "Existing identity key must not be silently overwritten");

        // Create DM conversation & encrypt long emoji+special-char v2 message
        const dmRes = await api("/api/conversations", {
            method: "POST",
            token: alphaToken,
            body: { recipientId: verifiedBeta.user.id }
        });
        assert.strictEqual(dmRes.status, 201);
        const dmId = dmRes.data.conversation.conversationId;

        const plaintextV1 = `Hello Beta 🎉🔐✨ <>&"' — ${"LongUnicodeCheck-✓ ".repeat(60)}end!`;
        const aesV1 = await deriveDirectAes(privA1, pubB1, dmId);
        const iv1 = webcrypto.getRandomValues(new Uint8Array(12));
        const cipher1 = await subtle.encrypt({ name: "AES-GCM", iv: iv1 }, aesV1, new TextEncoder().encode(plaintextV1));
        const sendE2ee1 = await api(`/api/conversations/${dmId}/messages`, {
            method: "POST",
            token: alphaToken,
            body: {
                isEncrypted: true,
                encryptedPayload: {
                    v: 2,
                    alg: "ECDH-P256-AES-GCM-256",
                    iv: Buffer.from(iv1).toString("base64"),
                    ciphertext: Buffer.from(cipher1).toString("base64"),
                    senderKeyVersion: 1,
                    recipientKeyVersion: 1
                }
            }
        });
        assert.strictEqual(sendE2ee1.status, 201);

        // Explicitly rotate Alpha key to v2 & send second message using v2
        const kpA2 = await subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]);
        const pubA2 = await subtle.exportKey("jwk", kpA2.publicKey);
        const privA2 = await subtle.exportKey("jwk", kpA2.privateKey);
        const rotateRes = await api("/api/keys/public", {
            method: "PUT",
            token: alphaToken,
            body: { publicKeyJwk: pubA2, rotate: true }
        });
        assert.strictEqual(rotateRes.status, 200);
        assert.strictEqual(rotateRes.data.keyVersion, 2);

        const plaintextV2 = "After key rotation v2 message 🚀";
        const aesV2 = await deriveDirectAes(privA2, pubB1, dmId);
        const iv2 = webcrypto.getRandomValues(new Uint8Array(12));
        const cipher2 = await subtle.encrypt({ name: "AES-GCM", iv: iv2 }, aesV2, new TextEncoder().encode(plaintextV2));
        const sendE2ee2 = await api(`/api/conversations/${dmId}/messages`, {
            method: "POST",
            token: alphaToken,
            body: {
                isEncrypted: true,
                encryptedPayload: {
                    v: 2,
                    alg: "ECDH-P256-AES-GCM-256",
                    iv: Buffer.from(iv2).toString("base64"),
                    ciphertext: Buffer.from(cipher2).toString("base64"),
                    senderKeyVersion: 2,
                    recipientKeyVersion: 1
                }
            }
        });
        assert.strictEqual(sendE2ee2.status, 201);

        // Simulate fresh second browser for Beta: login, unwrap PBKDF2 keyring, fetch key-history, decrypt BOTH v1 and v2 messages
        const betaFreshBrowser = await api("/api/auth/login", {
            method: "POST",
            body: { identifier: betaEmail, password: betaPass }
        });
        assert.strictEqual(betaFreshBrowser.status, 200);
        const betaUnwrapped = await unwrapKeyringWithSecret(betaFreshBrowser.data.user.encryptedKeyBundle, betaPass);
        const betaHistRes = await api(`/api/conversations/${dmId}/key-history`, { token: betaFreshBrowser.data.token });
        assert.strictEqual(betaHistRes.status, 200);
        const alphaV1Pub = JSON.parse(betaHistRes.data.history.find(h => h.userId === verifiedAlpha.data.user.id && h.keyVersion === 1).publicKeyJwk);
        const alphaV2Pub = JSON.parse(betaHistRes.data.history.find(h => h.userId === verifiedAlpha.data.user.id && h.keyVersion === 2).publicKeyJwk);

        const dmMsgs = await api(`/api/conversations/${dmId}/messages`, { token: betaFreshBrowser.data.token });
        assert.strictEqual(dmMsgs.status, 200);
        assert.strictEqual(dmMsgs.data.messages.length, 2);

        const payload0 = typeof dmMsgs.data.messages[0].encryptedPayload === "string"
            ? JSON.parse(dmMsgs.data.messages[0].encryptedPayload)
            : dmMsgs.data.messages[0].encryptedPayload;
        const payload1 = typeof dmMsgs.data.messages[1].encryptedPayload === "string"
            ? JSON.parse(dmMsgs.data.messages[1].encryptedPayload)
            : dmMsgs.data.messages[1].encryptedPayload;

        const dec1Aes = await deriveDirectAes(betaUnwrapped.keys["1"].privateJwk, alphaV1Pub, dmId);
        const p1 = await subtle.decrypt(
            { name: "AES-GCM", iv: Buffer.from(payload0.iv, "base64") },
            dec1Aes,
            Buffer.from(payload0.ciphertext, "base64")
        );
        assert.strictEqual(new TextDecoder().decode(p1), plaintextV1);

        const dec2Aes = await deriveDirectAes(betaUnwrapped.keys["1"].privateJwk, alphaV2Pub, dmId);
        const p2 = await subtle.decrypt(
            { name: "AES-GCM", iv: Buffer.from(payload1.iv, "base64") },
            dec2Aes,
            Buffer.from(payload1.ciphertext, "base64")
        );
        assert.strictEqual(new TextDecoder().decode(p2), plaintextV2);
        console.log("[PASS] Multi-browser E2EE unwrap, key rotation history, & emoji/long Unicode decryption verified");

        // Group key concurrent onlyIfMissing protection & outsider isolation
        const groupRes = await api("/api/conversations/group", {
            method: "POST",
            token: alphaToken,
            body: { name: `E2E Group ${suffix}`, memberIds: [verifiedBeta.user.id] }
        });
        assert.strictEqual(groupRes.status, 201);
        const groupId = groupRes.data.conversation.conversationId;

        const firstGroupKeyPost = await api(`/api/conversations/${groupId}/keys`, {
            method: "POST",
            token: alphaToken,
            body: {
                keyVersion: 1,
                onlyIfMissing: true,
                keys: [
                    { userId: verifiedAlpha.data.user.id, encryptedKey: "k1", iv: "iv1" },
                    { userId: verifiedBeta.user.id, encryptedKey: "k2", iv: "iv2" }
                ]
            }
        });
        assert.strictEqual(firstGroupKeyPost.status, 201);
        assert.strictEqual(firstGroupKeyPost.data.created, true);

        const concurrentGroupKeyPost = await api(`/api/conversations/${groupId}/keys`, {
            method: "POST",
            token: betaToken,
            body: {
                keyVersion: 1,
                onlyIfMissing: true,
                keys: [
                    { userId: verifiedAlpha.data.user.id, encryptedKey: "overwrite", iv: "ivx" },
                    { userId: verifiedBeta.user.id, encryptedKey: "overwrite2", iv: "ivy" }
                ]
            }
        });
        assert.strictEqual(concurrentGroupKeyPost.status, 201);
        assert.strictEqual(concurrentGroupKeyPost.data.created, false, "Concurrent onlyIfMissing group key write must preserve existing key");

        console.log("[PASS] Group key concurrency check passed; verifying Socket.IO & messaging...");
        // 6. Standard suite checks (Socket.IO, delete for me/everyone, offline calls, uploads, status, AI, restart persistence)
        const temmy = await loginOrRegisterExisting(api, smtp, "Temmy", "temmy@vynk.test", "password123");
        const james = await loginOrRegisterExisting(api, smtp, "James", "james@vynk.test", "password123");
        const mercy = await loginOrRegisterExisting(api, smtp, "Mercy", "mercy@vynk.test", "password123");
        const offlinePeer = await loginOrRegisterExisting(api, smtp, "OfflineCallPeer", "offlinecall@vynk.test", "password123");

        // Unauthenticated Socket.IO blocked
        await assert.rejects(() => connectSocketIO(srv.baseUrl, ""), /rejected|Error|closed/i);

        const sTemmy = await connectSocketIO(srv.baseUrl, temmy.token);
        const sJames = await connectSocketIO(srv.baseUrl, james.token);
        const sMercy = await connectSocketIO(srv.baseUrl, mercy.token);

        // Private conversation outsider isolation
        assert.strictEqual((await api(`/api/conversations/${dmId}/messages`, { token: mercy.token })).status, 403);
        assert.strictEqual((await api(`/api/conversations/${dmId}/key-history`, { token: mercy.token })).status, 403);
        assert.strictEqual((await api(`/api/conversations/${dmId}/keys/me`, { token: mercy.token })).status, 403);

        const convRes = await api("/api/conversations", {
            method: "POST",
            token: temmy.token,
            body: { recipientId: james.user.id }
        });
        assert.strictEqual(convRes.status, 201);
        const convId = convRes.data.conversation.conversationId;

        const msgEvt = waitForEvent(sJames, "receive_message", m => m.conversationId === convId);
        const sentAck = await sTemmy.emitAck("send_message", {
            conversationId: convId,
            text: `Suite message ${suffix}`
        });
        assert.strictEqual(sentAck.ok, true);
        const msg = await msgEvt;

        assert.strictEqual((await api(`/api/messages/${msg.id}/reactions`, {
            method: "POST",
            token: james.token,
            body: { emoji: "👍" }
        })).status, 200);
        assert.strictEqual((await api(`/api/conversations/${convId}/read`, { method: "POST", token: james.token })).status, 200);
        assert.strictEqual((await api(`/api/messages/${msg.id}`, { method: "DELETE", token: temmy.token })).status, 200);

        // Delete for me vs everyone
        const msgTwoEvt = waitForEvent(sJames, "receive_message", m => m.conversationId === convId && m.text.includes("DeleteForMeToken"));
        const ackTwo = await sTemmy.emitAck("send_message", {
            conversationId: convId,
            text: `DeleteForMeToken ${suffix}`
        });
        assert.strictEqual(ackTwo.ok, true);
        const msgTwo = await msgTwoEvt;

        assert.strictEqual((await api(`/api/messages/${msgTwo.id}?scope=everyone`, { method: "DELETE", token: james.token })).status, 403);
        const hiddenEvt = waitForEvent(sJames, "message_hidden", p => p.id === msgTwo.id && p.conversationId === convId);
        const hideRes = await api(`/api/messages/${msgTwo.id}?scope=me`, { method: "DELETE", token: james.token });
        assert.strictEqual(hideRes.status, 200);
        await hiddenEvt;

        const jamesSearch = await api(`/api/conversations/${convId}/messages/search?q=DeleteForMeToken`, { token: james.token });
        assert.strictEqual(jamesSearch.data.results.length, 0);
        assert.strictEqual((await api(`/api/messages/${msgTwo.id}?scope=everyone`, { method: "DELETE", token: temmy.token })).status, 200);

        // Status create, view, 24h expiry metadata, delete
        const statusRes = await api("/api/statuses", {
            method: "POST",
            token: temmy.token,
            body: { content: `Audit Status ${suffix}`, backgroundColor: "#7661e8" }
        });
        assert.strictEqual(statusRes.status, 201);
        const expiryDiffMs = new Date(statusRes.data.status.expiresAt) - new Date(statusRes.data.status.createdAt);
        assert.ok(expiryDiffMs >= 23.9 * 3600 * 1000 && expiryDiffMs <= 24.1 * 3600 * 1000, "Status must expire in 24h");
        assert.strictEqual((await api(`/api/statuses/${statusRes.data.status.id}/view`, { method: "POST", token: james.token })).status, 200);
        assert.strictEqual((await api(`/api/statuses/${statusRes.data.status.id}`, { method: "DELETE", token: mercy.token })).status, 403);
        assert.strictEqual((await api(`/api/statuses/${statusRes.data.status.id}`, { method: "DELETE", token: temmy.token })).status, 200);

        // Offline call + missed call delivery + spoof protection
        const offlineConvRes = await api("/api/conversations", {
            method: "POST",
            token: temmy.token,
            body: { recipientId: offlinePeer.user.id }
        });
        const offlineConvId = offlineConvRes.data.conversation.conversationId;
        const callAck = await sTemmy.emitAck("call_initiate", { conversationId: offlineConvId, callType: "video", offer: null });
        assert.strictEqual(callAck.ok, true);
        assert.strictEqual(callAck.targetOffline, true);

        const sOfflinePeer = await connectSocketIO(srv.baseUrl, offlinePeer.token);
        const missedEvt = await waitForEvent(
            sOfflinePeer,
            "missed_calls",
            p => Array.isArray(p.calls) && p.calls.some(c => c.conversationId === offlineConvId && c.callerId === temmy.user.id)
        );
        assert.ok(missedEvt.calls.length >= 1);
        sOfflinePeer.close();

        // Spoofed call_end guard
        const incomingPromise = waitForEvent(sJames, "incoming_call", p => p.callerId === temmy.user.id && p.conversationId === convId);
        const activeCallAck = await sTemmy.emitAck("call_initiate", {
            conversationId: convId,
            callType: "audio",
            offer: { type: "offer", sdp: "v=0\r\n" }
        });
        assert.strictEqual(activeCallAck.ok, true);
        await incomingPromise;

        let spoofedCallEnded = false;
        sTemmy.on("call_ended", (p) => { if (Number(p?.userId) === mercy.user.id) spoofedCallEnded = true; });
        sMercy.emit("call_end", { conversationId: convId, targetUserId: temmy.user.id });
        await new Promise(r => setTimeout(r, 200));
        assert.strictEqual(spoofedCallEnded, false);
        const legitEndedPromise = waitForEvent(sJames, "call_ended", p => p.conversationId === convId && p.userId === temmy.user.id);
        sTemmy.emit("call_end", { conversationId: convId, targetUserId: james.user.id });
        await legitEndedPromise;

        // Upload magic-byte check & participant-only access
        const fakeForm = new FormData();
        fakeForm.append("file", new Blob(["MZ_DISGUISED_EXE"], { type: "image/png" }), "evil.png");
        assert.strictEqual((await api(`/api/conversations/${convId}/attachments`, { method: "POST", token: temmy.token, body: fakeForm })).status, 400);

        const pngBytes = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAQAAAAECAIAAAAmkwkpAAAADElEQVR4nGP4z8DAwAAJAgL/fJ1I/wAAAABJRU5ErkJggg==", "base64");
        const realForm = new FormData();
        realForm.append("file", new Blob([pngBytes], { type: "image/png" }), "audit-auth.png");
        const validUpload = await api(`/api/conversations/${convId}/attachments`, { method: "POST", token: temmy.token, body: realForm });
        assert.strictEqual(validUpload.status, 201);
        const fileUrl = validUpload.data.message.fileUrl;
        assert.strictEqual((await fetch(`${srv.baseUrl}${fileUrl}`)).status, 401);
        assert.strictEqual((await fetch(`${srv.baseUrl}${fileUrl}`, { headers: { Authorization: `Bearer ${mercy.token}` } })).status, 403);
        assert.strictEqual((await fetch(`${srv.baseUrl}${fileUrl}`, { headers: { Authorization: `Bearer ${james.token}` } })).status, 200);
        await api(`/api/messages/${validUpload.data.message.id}?scope=everyone`, { method: "DELETE", token: temmy.token });

        // AI assist checks
        const aiReplies = await api("/api/ai/assist", {
            method: "POST",
            token: temmy.token,
            body: { action: "smart_replies", messages: [{ sender: "James", text: "Can we meet tomorrow to review Vynk?" }] }
        });
        assert.strictEqual(aiReplies.status, 200);
        assert.strictEqual(aiReplies.data.suggestions.length, 3);
        console.log(`[PASS] Realtime, isolation, uploads, statuses, calls & AI verified (AI provider: ${aiReplies.data.provider})`);

        sTemmy.close();
        sJames.close();
        sMercy.close();

        // 7. Full Server Restart Persistence Test
        await srv.stop();
        const port2 = await getFreePort();
        srv = await startTestServer(port2, smtp.port);
        api = makeApiClient(srv.baseUrl);
        const persistedLogin = await api("/api/auth/login", {
            method: "POST",
            body: { identifier: betaEmail, password: betaPass }
        });
        assert.strictEqual(persistedLogin.status, 200);
        const persistedMsgs = await api(`/api/conversations/${dmId}/messages`, { token: persistedLogin.data.token });
        assert.strictEqual(persistedMsgs.status, 200);
        assert.strictEqual(persistedMsgs.data.messages.length, 2, "Encrypted messages must survive full server restart");
        console.log("[PASS] PostgreSQL persistence across full server restart verified");

        console.log("ALL VYNK INTEGRATION SUITE CHECKS PASSED");
    } finally {
        const cleanIds = createdTempUserIds.filter(Boolean);
        await db.pool.query(
            `DELETE FROM conversations WHERE id IN (
                SELECT cp.conversation_id FROM conversation_participants cp
                JOIN users u ON u.id = cp.user_id
                WHERE u.id = ANY($1::int[]) OR u.email LIKE 'e2e_alpha_%@vynk.test' OR u.email LIKE 'e2e_beta_%@vynk.test'
            )`,
            [cleanIds]
        ).catch(() => {});
        await db.pool.query(
            `DELETE FROM users WHERE id = ANY($1::int[]) OR email LIKE 'e2e_alpha_%@vynk.test' OR email LIKE 'e2e_beta_%@vynk.test'`,
            [cleanIds]
        ).catch(() => {});
        await srv.stop().catch(() => {});
        await smtp.close().catch(() => {});
        await db.pool.end().catch(() => {});
    }
}

run().catch((err) => {
    console.error("SUITE FAILED:", err);
    process.exit(1);
});
