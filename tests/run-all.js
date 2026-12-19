const assert = require("assert");
const { execFileSync } = require("child_process");
const path = require("path");
const { webcrypto } = require("crypto");

const subtle = webcrypto.subtle;
const BASE_URL = process.env.VYNK_TEST_URL || "http://127.0.0.1:3000";
const WS_URL = BASE_URL.replace(/^http/, "ws") + "/socket.io/?EIO=4&transport=websocket";
const ROOT_DIR = path.resolve(__dirname, "..");

async function api(route, { method = "GET", token, body } = {}) {
    const isForm = body instanceof FormData;
    const headers = isForm ? {} : { "Content-Type": "application/json" };
    if (token) headers.Authorization = `Bearer ${token}`;

    const res = await fetch(`${BASE_URL}${route}`, {
        method,
        headers,
        body: isForm ? body : (body !== undefined ? JSON.stringify(body) : undefined)
    });
    const data = await res.json().catch(() => ({}));
    return { status: res.status, headers: res.headers, data };
}

async function loginOrRegister(username, email, password) {
    let res = await api("/api/auth/login", {
        method: "POST",
        body: { identifier: email, password }
    });
    if (res.status === 200) return res.data;
    res = await api("/api/auth/register", {
        method: "POST",
        body: { username, email, password }
    });
    assert.strictEqual(res.status, 201, `Failed to register ${username}: ${JSON.stringify(res.data)}`);
    return res.data;
}

function connectSocketIO(token) {
    return new Promise((resolve, reject) => {
        const ws = new WebSocket(WS_URL);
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
                    emitAck(event, payload) {
                        return new Promise((resAck) => {
                            const id = ackSeq++;
                            acks.set(id, resAck);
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

function waitForEvent(socketClient, eventName, predicate = () => true, timeoutMs = 4000) {
    return new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error(`Timed out waiting for "${eventName}"`)), timeoutMs);
        socketClient.on(eventName, (payload) => {
            if (predicate(payload)) { clearTimeout(timer); resolve(payload); }
        });
    });
}

async function run() {
    // 1. Syntax checks across all JS files
    ["db.js", "ai.js", "server.js", "script.js", "api/index.js"].forEach(file => {
        execFileSync(process.execPath, ["--check", path.join(ROOT_DIR, file)], { stdio: "inherit" });
    });
    console.log("[PASS] Syntax checks passed for db.js, ai.js, server.js, script.js, api/index.js");

    // 2. Health check + security headers
    const health = await api("/api/health");
    assert.strictEqual(health.status, 200);
    assert.strictEqual(health.data.database, "connected");
    assert.strictEqual(health.headers.get("x-content-type-options"), "nosniff");
    assert.strictEqual(health.headers.get("x-frame-options"), "SAMEORIGIN");
    assert.strictEqual(health.headers.get("cross-origin-resource-policy"), "same-origin");
    assert.ok(health.headers.get("content-security-policy"), "CSP header should be set");
    assert.strictEqual(health.headers.get("x-powered-by"), null);
    console.log("[PASS] Health check & security headers verified");

    // 3. Auth & Socket.IO gate
    const temmy = await loginOrRegister("Temmy", "temmy@vynk.test", "password123");
    const james = await loginOrRegister("James", "james@vynk.test", "password123");

    const badLogin = await api("/api/auth/login", {
        method: "POST",
        body: { identifier: "temmy@vynk.test", password: "wrong" }
    });
    assert.strictEqual(badLogin.status, 401);

    const sTemmy = await connectSocketIO(temmy.token);
    const sJames = await connectSocketIO(james.token);
    console.log("[PASS] Auth & Socket.IO connections verified");

    // 4. Direct conversation, E2EE, reactions, edit, delete & read receipt
    const convRes = await api("/api/conversations", {
        method: "POST",
        token: temmy.token,
        body: { recipientId: james.user.id }
    });
    assert.strictEqual(convRes.status, 201);
    const convId = convRes.data.conversation.conversationId;

    const pairA = await subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]);
    const pairB = await subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]);
    const pubA = await subtle.exportKey("jwk", pairA.publicKey);
    const pubB = await subtle.exportKey("jwk", pairB.publicKey);
    assert.strictEqual((await api("/api/keys/public", { method: "PUT", token: temmy.token, body: { publicKeyJwk: pubA } })).status, 200);
    assert.strictEqual((await api("/api/keys/public", { method: "PUT", token: james.token, body: { publicKeyJwk: pubB } })).status, 200);

    const msgEvt = waitForEvent(sJames, "receive_message", m => m.conversationId === convId);
    const sentAck = await sTemmy.emitAck("send_message", {
        conversationId: convId,
        text: `Suite message ${Date.now()}`
    });
    assert.strictEqual(sentAck.ok, true);
    const msg = await msgEvt;

    const reactRes = await api(`/api/messages/${msg.id}/reactions`, {
        method: "POST",
        token: james.token,
        body: { emoji: "👍" }
    });
    assert.strictEqual(reactRes.status, 200);

    const readRes = await api(`/api/conversations/${convId}/read`, { method: "POST", token: james.token });
    assert.strictEqual(readRes.status, 200);

    const delRes = await api(`/api/messages/${msg.id}`, { method: "DELETE", token: temmy.token });
    assert.strictEqual(delRes.status, 200);
    console.log("[PASS] Messaging, E2EE key publish, reactions, read receipts & soft-delete verified");

    // 4A. Delete for me vs Delete for everyone + group-leave edit check
    const msgTwoEvt = waitForEvent(sJames, "receive_message", m => m.conversationId === convId && m.text.includes("DeleteForMeToken"));
    const ackTwo = await sTemmy.emitAck("send_message", {
        conversationId: convId,
        text: `DeleteForMeToken ${Date.now()}`
    });
    assert.strictEqual(ackTwo.ok, true);
    const msgTwo = await msgTwoEvt;

    // Recipient cannot delete someone else's message for everyone
    const jamesForbiddenEveryone = await api(`/api/messages/${msgTwo.id}?scope=everyone`, {
        method: "DELETE",
        token: james.token
    });
    assert.strictEqual(jamesForbiddenEveryone.status, 403);

    // Recipient can delete for themselves only
    const hiddenEvtPromise = waitForEvent(sJames, "message_hidden", p => p.id === msgTwo.id && p.conversationId === convId);
    const jamesDeleteMe = await api(`/api/messages/${msgTwo.id}?scope=me`, {
        method: "DELETE",
        token: james.token
    });
    assert.strictEqual(jamesDeleteMe.status, 200);
    assert.strictEqual(jamesDeleteMe.data.scope, "me");
    await hiddenEvtPromise;

    const jamesMsgs = await api(`/api/conversations/${convId}/messages`, { token: james.token });
    assert.strictEqual(jamesMsgs.status, 200);
    assert.ok(!jamesMsgs.data.messages.some(m => m.id === msgTwo.id), "Hidden message should not appear in James history");

    const jamesSearch = await api(`/api/conversations/${convId}/messages/search?q=DeleteForMeToken`, { token: james.token });
    assert.strictEqual(jamesSearch.status, 200);
    assert.strictEqual(jamesSearch.data.results.length, 0, "Hidden message should not appear in James search");

    const temmyMsgs = await api(`/api/conversations/${convId}/messages`, { token: temmy.token });
    assert.strictEqual(temmyMsgs.status, 200);
    assert.ok(temmyMsgs.data.messages.some(m => m.id === msgTwo.id && !m.isDeleted), "Temmy should still see the message");

    // Sender can still delete for everyone
    const temmyDeleteEveryone = await api(`/api/messages/${msgTwo.id}?scope=everyone`, {
        method: "DELETE",
        token: temmy.token
    });
    assert.strictEqual(temmyDeleteEveryone.status, 200);
    assert.strictEqual(temmyDeleteEveryone.data.scope, "everyone");

    // Former group member cannot edit their old group message
    const grpRes = await api("/api/conversations/group", {
        method: "POST",
        token: temmy.token,
        body: { name: `Audit Group ${Date.now()}`, memberIds: [james.user.id] }
    });
    assert.strictEqual(grpRes.status, 201);
    const grpId = grpRes.data.conversation.conversationId;
    const grpAck = await sJames.emitAck("send_message", {
        conversationId: grpId,
        text: "Group message before leave"
    });
    assert.strictEqual(grpAck.ok, true);
    const leaveRes = await api(`/api/conversations/${grpId}/members/me`, { method: "DELETE", token: james.token });
    assert.strictEqual(leaveRes.status, 200);
    const editAfterLeave = await api(`/api/messages/${grpAck.message.id}`, {
        method: "PATCH",
        token: james.token,
        body: { text: "Should be blocked" }
    });
    assert.strictEqual(editAfterLeave.status, 403);
    console.log("[PASS] Delete for me vs everyone & post-leave edit guard verified");

    // 4B. Offline calling & missed-call delivery when coming online
    const offlinePeer = await loginOrRegister("OfflineCallPeer", "offlinecall@vynk.test", "password123");
    const offlineConvRes = await api("/api/conversations", {
        method: "POST",
        token: temmy.token,
        body: { recipientId: offlinePeer.user.id }
    });
    assert.strictEqual(offlineConvRes.status, 201);
    const offlineConvId = offlineConvRes.data.conversation.conversationId;

    const callAck = await sTemmy.emitAck("call_initiate", {
        conversationId: offlineConvId,
        callType: "video",
        offer: null
    });
    assert.strictEqual(callAck.ok, true);
    assert.strictEqual(callAck.targetOffline, true);

    const sOfflinePeer = await connectSocketIO(offlinePeer.token);
    const missedEvt = await waitForEvent(
        sOfflinePeer,
        "missed_calls",
        p => Array.isArray(p.calls) && p.calls.some(c => c.conversationId === offlineConvId && c.callerId === temmy.user.id)
    );
    assert.ok(missedEvt.calls.length >= 1);
    const offlineHistory = await api(`/api/conversations/${offlineConvId}/messages`, { token: offlinePeer.token });
    assert.ok(offlineHistory.data.messages.some(m => m.messageType === "call" && m.text.includes("Missed video call")));
    sOfflinePeer.close();
    console.log("[PASS] Offline calling & missed-call delivery on reconnect verified");

    // 4C. Call signaling spoof guard (unrelated third user cannot end active call between Temmy and James)
    const mercy = await loginOrRegister("Mercy", "mercy@vynk.test", "password123");
    const sMercy = await connectSocketIO(mercy.token);
    const incomingPromise = waitForEvent(sJames, "incoming_call", p => p.callerId === temmy.user.id && p.conversationId === convId);
    const activeCallAck = await sTemmy.emitAck("call_initiate", {
        conversationId: convId,
        callType: "audio",
        offer: { type: "offer", sdp: "v=0\r\n" }
    });
    assert.strictEqual(activeCallAck.ok, true);
    assert.strictEqual(activeCallAck.targetOffline, false);
    await incomingPromise;

    // Caller already on an active call cannot start a second overlapping call
    const busySelfAck = await sTemmy.emitAck("call_initiate", {
        conversationId: convId,
        callType: "audio",
        offer: { type: "offer", sdp: "v=0\r\n" }
    });
    assert.strictEqual(busySelfAck.ok, false, "Caller already in a call must be rejected");

    let spoofedCallEnded = false;
    sTemmy.on("call_ended", (p) => {
        if (Number(p?.userId) === mercy.user.id) spoofedCallEnded = true;
    });
    sMercy.emit("call_end", { conversationId: convId, targetUserId: temmy.user.id });
    await new Promise(r => setTimeout(r, 250));
    assert.strictEqual(spoofedCallEnded, false, "Third-party spoofed call_end must be ignored");

    // Clean up legitimate active call
    const legitEndedPromise = waitForEvent(sJames, "call_ended", p => p.conversationId === convId && p.userId === temmy.user.id);
    sTemmy.emit("call_end", { conversationId: convId, targetUserId: james.user.id });
    await legitEndedPromise;

    // 4D. Upload access controls, magic-byte validation, & admin-only group add
    const fakeForm = new FormData();
    fakeForm.append("file", new Blob(["MZ_DISGUISED_EXE"], { type: "image/png" }), "evil.png");
    const spoofUpload = await api(`/api/conversations/${convId}/attachments`, {
        method: "POST",
        token: temmy.token,
        body: fakeForm
    });
    assert.strictEqual(spoofUpload.status, 400, "Disguised binary claiming image/png must be rejected");

    const pngBytes = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAQAAAAECAIAAAAmkwkpAAAADElEQVR4nGP4z8DAwAAJAgL/fJ1I/wAAAABJRU5ErkJggg==", "base64");
    const realForm = new FormData();
    realForm.append("file", new Blob([pngBytes], { type: "image/png" }), "audit-auth.png");
    const validUpload = await api(`/api/conversations/${convId}/attachments`, {
        method: "POST",
        token: temmy.token,
        body: realForm
    });
    assert.strictEqual(validUpload.status, 201);
    const fileUrl = validUpload.data.message.fileUrl;

    const unauthFileRes = await fetch(`${BASE_URL}${fileUrl}`);
    assert.strictEqual(unauthFileRes.status, 401, "Unauthenticated access to /uploads must return 401");

    const outsiderFileRes = await fetch(`${BASE_URL}${fileUrl}`, {
        headers: { Authorization: `Bearer ${mercy.token}` }
    });
    assert.strictEqual(outsiderFileRes.status, 403, "Non-participant access to private chat upload must return 403");

    const participantFileRes = await fetch(`${BASE_URL}${fileUrl}`, {
        headers: { Authorization: `Bearer ${james.token}` }
    });
    assert.strictEqual(participantFileRes.status, 200, "Conversation participant access must return 200");

    // Clean up test upload via Delete for everyone
    const cleanupUpload = await api(`/api/messages/${validUpload.data.message.id}?scope=everyone`, {
        method: "DELETE",
        token: temmy.token
    });
    assert.strictEqual(cleanupUpload.status, 200);

    // Non-admin member cannot add members to group
    const grpAdminTest = await api("/api/conversations/group", {
        method: "POST",
        token: temmy.token,
        body: { name: `Admin Guard ${Date.now()}`, memberIds: [james.user.id] }
    });
    assert.strictEqual(grpAdminTest.status, 201);
    const nonAdminAdd = await api(`/api/conversations/${grpAdminTest.data.conversation.conversationId}/members`, {
        method: "POST",
        token: james.token,
        body: { userId: mercy.user.id }
    });
    assert.strictEqual(nonAdminAdd.status, 403, "Non-admin member must not add users to group");
    const adminAdd = await api(`/api/conversations/${grpAdminTest.data.conversation.conversationId}/members`, {
        method: "POST",
        token: temmy.token,
        body: { userId: mercy.user.id }
    });
    assert.strictEqual(adminAdd.status, 201, "Group admin should be able to add users");

    // 4E. HTTP REST message fallback endpoint (used on serverless deployments)
    const restMsgRes = await api(`/api/conversations/${convId}/messages`, {
        method: "POST",
        token: temmy.token,
        body: { text: `REST message check ${Date.now()}` }
    });
    assert.strictEqual(restMsgRes.status, 201);
    assert.ok(restMsgRes.data.message?.id);

    sMercy.close();
    console.log("[PASS] Upload auth, magic-byte check, REST message fallback & group admin guard verified");

    // 5. Phase 10 AI Assistant (smart replies, summarize, rewrite + empty-draft validation)
    const aiReplies = await api("/api/ai/assist", {
        method: "POST",
        token: temmy.token,
        body: {
            action: "smart_replies",
            messages: [{ sender: "James", text: "Can we meet tomorrow to review Vynk?" }]
        }
    });
    assert.strictEqual(aiReplies.status, 200);
    assert.ok(Array.isArray(aiReplies.data.suggestions) && aiReplies.data.suggestions.length === 3);

    const aiSummary = await api("/api/ai/assist", {
        method: "POST",
        token: temmy.token,
        body: {
            action: "summarize",
            messages: [
                { sender: "James", text: "We finished E2EE and WebRTC calls." },
                { sender: "Temmy", text: "Great, let's deploy this weekend." }
            ]
        }
    });
    assert.strictEqual(aiSummary.status, 200);
    assert.ok(typeof aiSummary.data.summary === "string" && aiSummary.data.summary.length > 0);

    const aiRewrite = await api("/api/ai/assist", {
        method: "POST",
        token: temmy.token,
        body: { action: "rewrite", tone: "professional", draft: "hey send me the build link" }
    });
    assert.strictEqual(aiRewrite.status, 200);
    assert.ok(typeof aiRewrite.data.rewritten === "string" && aiRewrite.data.rewritten.length > 0);

    const aiEmptyDraft = await api("/api/ai/assist", {
        method: "POST",
        token: temmy.token,
        body: { action: "rewrite", tone: "professional", draft: "   " }
    });
    assert.strictEqual(aiEmptyDraft.status, 400);
    console.log(`[PASS] AI Assist verified (provider: ${aiReplies.data.provider})`);

    sTemmy.close();
    sJames.close();
    console.log("ALL VYNK INTEGRATION SUITE CHECKS PASSED");
    process.exit(0);
}

run().catch((err) => {
    console.error("SUITE FAILED:", err);
    process.exit(1);
});
