// =====================================
// 1. SELECT HTML ELEMENTS
// =====================================

const authScreen = document.getElementById("auth-screen");
const authTabsContainer = document.querySelector(".auth-tabs");
const authError = document.getElementById("auth-error");
const authInfo = document.getElementById("auth-info");
const authTabs = document.querySelectorAll(".auth-tab");
const loginForm = document.getElementById("login-form");
const registerForm = document.getElementById("register-form");
const loginIdentifierInput = document.getElementById("login-identifier");
const loginPasswordInput = document.getElementById("login-password");
const loginSubmitBtn = document.getElementById("login-submit-btn");
const forgotPasswordLink = document.getElementById("forgot-password-link");
const registerUsernameInput = document.getElementById("register-username");
const registerEmailInput = document.getElementById("register-email");
const registerPasswordInput = document.getElementById("register-password");
const registerSubmitBtn = document.getElementById("register-submit-btn");
const verifyEmailForm = document.getElementById("verify-email-form");
const verifyEmailTarget = document.getElementById("verify-email-target");
const verifyCodeInput = document.getElementById("verify-code-input");
const verifySubmitBtn = document.getElementById("verify-submit-btn");
const resendCodeBtn = document.getElementById("resend-code-btn");
const backToLoginFromVerifyBtn = document.getElementById("back-to-login-from-verify-btn");
const forgotPasswordForm = document.getElementById("forgot-password-form");
const forgotEmailInput = document.getElementById("forgot-email-input");
const forgotSubmitBtn = document.getElementById("forgot-submit-btn");
const backToLoginFromForgotBtn = document.getElementById("back-to-login-from-forgot-btn");
const resetPasswordForm = document.getElementById("reset-password-form");
const resetEmailTarget = document.getElementById("reset-email-target");
const resetCodeInput = document.getElementById("reset-code-input");
const resetNewPasswordInput = document.getElementById("reset-new-password-input");
const resetSubmitBtn = document.getElementById("reset-submit-btn");
const backToLoginFromResetBtn = document.getElementById("back-to-login-from-reset-btn");

const appContainer = document.getElementById("app-container");
const listHeading = document.getElementById("list-heading");
const messageInput = document.querySelector(".message-input");
const sendButton = document.querySelector(".send-btn");
const messagesContainer = document.getElementById("messages-container");
const conversationsList = document.getElementById("conversations-list");
const searchInput = document.querySelector(".search-box input");
const chatHeaderName = document.getElementById("chat-contact-name");
const chatHeaderStatus = document.getElementById("chat-contact-status");
const headerAvatar = document.getElementById("header-avatar");
const headerStatusDot = document.getElementById("header-status-dot");
const newChatButton = document.querySelector(".new-chat-btn");
const notificationsButton = document.getElementById("notifications-btn");
const backToChatsButton = document.getElementById("back-to-chats-btn");

const profileAvatar = document.getElementById("profile-avatar");
const profileName = document.getElementById("profile-name");
const settingsButton = document.getElementById("settings-btn");
const mobileSettingsButton = document.getElementById("mobile-settings-btn");
const logoutButton = document.getElementById("logout-btn");
const mobileLogoutButton = document.getElementById("mobile-logout-btn");

const newChatModal = document.getElementById("new-chat-modal");
const closeNewChatModalBtn = document.getElementById("close-new-chat-modal");
const modalTabs = document.querySelectorAll(".modal-tab");
const directChatPanel = document.getElementById("direct-chat-panel");
const newGroupForm = document.getElementById("new-group-form");
const groupNameInput = document.getElementById("group-name-input");
const groupMembersDirectory = document.getElementById("group-members-directory");
const createGroupSubmitBtn = document.getElementById("create-group-submit-btn");
const usersDirectory = document.getElementById("users-directory");
const newChatForm = document.getElementById("new-chat-form");
const newChatUsernameInput = document.getElementById("new-chat-username-input");

const groupInfoModal = document.getElementById("group-info-modal");
const closeGroupInfoModalBtn = document.getElementById("close-group-info-modal");
const groupInfoTitle = document.getElementById("group-info-title");
const groupInfoSubtitle = document.getElementById("group-info-subtitle");
const groupMembersList = document.getElementById("group-members-list");
const addMemberForm = document.getElementById("add-member-form");
const addMemberInput = document.getElementById("add-member-input");
const leaveGroupBtn = document.getElementById("leave-group-btn");

const createStatusModal = document.getElementById("create-status-modal");
const closeCreateStatusModalBtn = document.getElementById("close-create-status-modal");
const createStatusForm = document.getElementById("create-status-form");
const statusTextInput = document.getElementById("status-text-input");
const statusColorSwatches = document.getElementById("status-color-swatches");
const statusMediaInput = document.getElementById("status-media-input");
const postStatusSubmitBtn = document.getElementById("post-status-submit-btn");

const viewStatusModal = document.getElementById("view-status-modal");
const closeViewStatusModalBtn = document.getElementById("close-view-status-modal");
const viewStatusAuthor = document.getElementById("view-status-author");
const viewStatusTime = document.getElementById("view-status-time");
const deleteStatusBtn = document.getElementById("delete-status-btn");
const statusViewerBody = document.getElementById("status-viewer-body");
const statusViewerFooter = document.getElementById("status-viewer-footer");

const headerMoreButton = document.getElementById("header-more-btn");
const chatOptionsMenu = document.getElementById("chat-options-menu");
const menuGroupInfoBtn = document.getElementById("menu-group-info-btn");
const menuArchiveBtn = document.getElementById("menu-archive-btn");

const messageSearchBar = document.getElementById("message-search-bar");
const messageSearchInput = document.getElementById("message-search-input");
const messageSearchStatus = document.getElementById("message-search-status");
const closeMessageSearchBtn = document.getElementById("close-message-search-btn");
const messageSearchResults = document.getElementById("message-search-results");

const attachmentButton = document.getElementById("attachment-btn");
const fileInput = document.getElementById("file-input");
const attachmentPreview = document.getElementById("attachment-preview");
const attachmentPreviewIcon = document.getElementById("attachment-preview-icon");
const attachmentPreviewName = document.getElementById("attachment-preview-name");
const attachmentPreviewSize = document.getElementById("attachment-preview-size");
const clearAttachmentBtn = document.getElementById("clear-attachment-btn");

const voiceRecordBtn = document.getElementById("voice-record-btn");
const voiceRecordingBar = document.getElementById("voice-recording-bar");
const recordingTimerEl = document.getElementById("recording-timer");
const cancelRecordingBtn = document.getElementById("cancel-recording-btn");
const sendRecordingBtn = document.getElementById("send-recording-btn");

const imageLightbox = document.getElementById("image-lightbox");
const lightboxImage = document.getElementById("lightbox-image");
const closeLightboxBtn = document.getElementById("close-lightbox-btn");

const voiceCallBtn = document.getElementById("voice-call-btn");
const videoCallBtn = document.getElementById("video-call-btn");
const incomingCallModal = document.getElementById("incoming-call-modal");
const incomingCallerAvatar = document.getElementById("incoming-caller-avatar");
const incomingCallerName = document.getElementById("incoming-caller-name");
const incomingCallTypeEl = document.getElementById("incoming-call-type");
const declineCallBtn = document.getElementById("decline-call-btn");
const acceptCallBtn = document.getElementById("accept-call-btn");

const activeCallModal = document.getElementById("active-call-modal");
const callPeerNameEl = document.getElementById("call-peer-name");
const callStatusTextEl = document.getElementById("call-status-text");
const callTimerEl = document.getElementById("call-timer");
const remoteVideo = document.getElementById("remote-video");
const localVideo = document.getElementById("local-video");
const callAudioPlaceholder = document.getElementById("call-audio-placeholder");
const callAvatarLg = document.getElementById("call-avatar-lg");
const callAudioLabel = document.getElementById("call-audio-label");
const toggleMicBtn = document.getElementById("toggle-mic-btn");
const toggleCamBtn = document.getElementById("toggle-cam-btn");
const hangupCallBtn = document.getElementById("hangup-call-btn");

const e2eePill = document.getElementById("e2ee-pill");
const e2eeModal = document.getElementById("e2ee-modal");
const closeE2eeModalBtn = document.getElementById("close-e2ee-modal");
const e2eeModalSummary = document.getElementById("e2ee-modal-summary");
const e2eeFingerprints = document.getElementById("e2ee-fingerprints");

const deleteMessageModal = document.getElementById("delete-message-modal");
const closeDeleteModalBtn = document.getElementById("close-delete-modal");
const deleteModalSubtitle = document.getElementById("delete-modal-subtitle");
const deleteForEveryoneBtn = document.getElementById("delete-for-everyone-btn");
const deleteForMeBtn = document.getElementById("delete-for-me-btn");
const cancelDeleteBtn = document.getElementById("cancel-delete-btn");

const settingsModal = document.getElementById("settings-modal");
const closeSettingsModalBtn = document.getElementById("close-settings-modal");
const settingsUsernameEl = document.getElementById("settings-username");
const settingsEmailEl = document.getElementById("settings-email");
const settingsVerifiedBadge = document.getElementById("settings-verified-badge");
const settingsKeyVersionEl = document.getElementById("settings-key-version");
const settingsKeyFingerprintEl = document.getElementById("settings-key-fingerprint");
const setupDeviceKeyBox = document.getElementById("setup-device-key-box");
const setupDeviceKeyForm = document.getElementById("setup-device-key-form");
const setupKeyPasswordInput = document.getElementById("setup-key-password-input");
const setupDeviceKeyBtn = document.getElementById("setup-device-key-btn");
const changePasswordForm = document.getElementById("change-password-form");
const currentPasswordInput = document.getElementById("current-password-input");
const newPasswordInput = document.getElementById("new-password-input");
const changePasswordSubmitBtn = document.getElementById("change-password-submit-btn");
const recoveryStatusText = document.getElementById("recovery-status-text");
const generateRecoveryBtn = document.getElementById("generate-recovery-btn");
const recoveryKeyDisplay = document.getElementById("recovery-key-display");
const recoveryKeyCode = document.getElementById("recovery-key-code");
const copyRecoveryBtn = document.getElementById("copy-recovery-btn");
const restoreRecoveryForm = document.getElementById("restore-recovery-form");
const recoveryCodeInput = document.getElementById("recovery-code-input");
const restoreRecoveryBtn = document.getElementById("restore-recovery-btn");
const logoutAllBtn = document.getElementById("logout-all-btn");

const aiAssistBtn = document.getElementById("ai-assist-btn");
const aiAssistPanel = document.getElementById("ai-assist-panel");
const closeAiPanelBtn = document.getElementById("close-ai-panel-btn");
const aiProviderBadge = document.getElementById("ai-provider-badge");
const aiAssistOutput = document.getElementById("ai-assist-output");
const aiRepliesBtn = document.getElementById("ai-replies-btn");
const aiSummarizeBtn = document.getElementById("ai-summarize-btn");
const aiRewriteProBtn = document.getElementById("ai-rewrite-pro-btn");
const aiRewriteFriendlyBtn = document.getElementById("ai-rewrite-friendly-btn");

const connectionBanner = document.getElementById("connection-banner");
const typingIndicator = document.getElementById("typing-indicator");
const typingText = document.getElementById("typing-text");
const toastElement = document.getElementById("toast");

const navLinks = document.querySelectorAll(".nav-link");
const mobileNavTabs = document.querySelectorAll(".mobile-nav-tab");
const headerSearchButton = document.querySelector(".header-search-btn");


// =====================================
// 2. CONFIGURATION & APPLICATION STATE
// =====================================

const BASE_DOCUMENT_TITLE = "Vynk - Connect Beyond Limits";
const TOKEN_STORAGE_KEY = "vynk_auth_token";
const NOTIF_STORAGE_KEY = "vynk_notifications_enabled";
const MAX_MESSAGE_LENGTH = 2000;
let maxUploadBytes = 15 * 1024 * 1024;
const REACTION_EMOJIS = ["👍", "❤️", "😂", "😮", "😢", "🙏"];

let authToken = sessionStorage.getItem(TOKEN_STORAGE_KEY) || "";
let notificationsEnabled = localStorage.getItem(NOTIF_STORAGE_KEY) !== "false";
let currentUser = null;
let currentNavTab = "chats";
let conversations = [];
let contactsCache = [];
let statusesCache = [];
let selectedStatusColor = "#7661e8";
let activeViewingStatusId = null;

let messagesByConversation = {};
let activeConversationId = null;
let editingMessageId = null;
let openReactionPickerMessageId = null;
let onlineUserIds = new Set();
let typingByConversation = new Map();
let unreadCounts = {};

let stagedFile = null;
let mediaRecorder = null;
let recordingStream = null;
let recordedChunks = [];
let recordingTimerInterval = null;
let recordingSeconds = 0;

let socket = null;
let isConnected = false;
let isServerlessRuntime = false;
let serverlessPollTimer = null;
let isServerlessPolling = false;
let isTypingSent = false;
let typingStopTimer = null;
let searchDebounceTimer = null;
let toastTimer = null;

const ICE_CONFIG = {
    iceServers: [
        { urls: "stun:stun.l.google.com:19302" },
        { urls: "stun:stun1.l.google.com:19302" }
    ]
};

let peerConnection = null;
let localCallStream = null;
let activeCall = null;
let pendingIncomingCall = null;
let pendingIceCandidates = [];
let callTimerInterval = null;
let callSeconds = 0;
let offlineCallTimeout = null;

const E2EE_STORAGE_PREFIX = "vynk_e2ee_keypair_";
const E2EE_KEYRING_PREFIX = "vynk_e2ee_keyring_";
const PBKDF2_ITERATIONS = 250000;
let identityKeyring = null; // { activeVersion, keys: { [ver]: { privateKey, publicKey, publicJwk, privateJwk, fingerprint } } }
let identityKeys = null; // Points to activeVersion entry in identityKeyring
let derivedKeyCache = new Map();
let groupRoomKeyCache = new Map(); // key: `${convId}:${version}` -> { roomKey, rawBytes, keyVersion }
let conversationKeyHistoryCache = new Map(); // key: convId -> Map<userId, Map<version, jwkObj>>
let inFlightKeyHistoryPromises = new Map();
let inFlightGroupKeyPromises = new Map();
let pendingAuthEmail = "";
let resendCooldownTimer = null;
let resendCooldownSeconds = 0;


// =====================================
// 3. HELPERS, NOTIFICATIONS & API CLIENT
// =====================================

function showToast(message) {
    toastElement.textContent = message;
    toastElement.classList.remove("hidden");

    if (toastTimer) {
        clearTimeout(toastTimer);
    }
    toastTimer = setTimeout(() => {
        toastElement.classList.add("hidden");
    }, 3200);
}

function setConnectionBanner(message) {
    if (!message) {
        connectionBanner.textContent = "";
        connectionBanner.classList.add("hidden");
        return;
    }
    connectionBanner.textContent = message;
    connectionBanner.classList.remove("hidden");
}

function showAuthError(message) {
    if (!message) {
        authError.textContent = "";
        authError.classList.add("hidden");
        return;
    }
    authError.textContent = message;
    authError.classList.remove("hidden");
}

function showAuthInfo(message) {
    if (!authInfo) return;
    if (!message) {
        authInfo.textContent = "";
        authInfo.classList.add("hidden");
        return;
    }
    authInfo.textContent = message;
    authInfo.classList.remove("hidden");
}

function updateDocumentTitleBadge() {
    const totalUnread = Object.values(unreadCounts).reduce((sum, count) => sum + (Number(count) || 0), 0);
    document.title = totalUnread > 0 ? `(${totalUnread}) ${BASE_DOCUMENT_TITLE}` : BASE_DOCUMENT_TITLE;
}

function updateNotificationButtonUI() {
    notificationsButton.classList.toggle("enabled", notificationsEnabled);
    notificationsButton.textContent = notificationsEnabled ? "🔔" : "🔕";
    notificationsButton.title = notificationsEnabled ? "Notifications on (click to mute)" : "Notifications muted (click to enable)";
}

function playNotificationChime() {
    if (!notificationsEnabled) return;
    try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(660, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.09);
        gain.gain.setValueAtTime(0.06, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.18);
    } catch {
        // Ignore audio context autoplay blocks
    }
}

function triggerIncomingNotification(title, body, conversationId) {
    if (!notificationsEnabled) return;
    playNotificationChime();

    if ("Notification" in window && Notification.permission === "granted" && (document.hidden || conversationId !== activeConversationId)) {
        try {
            const notif = new Notification(title, {
                body,
                tag: `vynk-conv-${conversationId}`
            });
            notif.onclick = () => {
                window.focus();
                selectConversation(conversationId, true);
                notif.close();
            };
        } catch {
            // Ignore browser notification exceptions
        }
    }
}

function formatFileSize(bytes) {
    if (!Number.isFinite(bytes) || bytes <= 0) return "0 KB";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getFileIcon(mimeType) {
    if (!mimeType) return "📄";
    if (mimeType.startsWith("image/")) return "📷";
    if (mimeType.startsWith("video/")) return "🎥";
    if (mimeType.startsWith("audio/")) return "🎤";
    return "📄";
}

function getPreviewFallback(messageType, fileName) {
    if (messageType === "image") return "📷 Photo";
    if (messageType === "video") return "🎥 Video";
    if (messageType === "audio") return "🎤 Voice note";
    if (messageType === "file") return `📄 ${fileName || "Document"}`;
    if (messageType === "call") return "📞 Call";
    return "Start a conversation";
}

async function apiRequest(url, options = {}) {
    const isFormData = options.body instanceof FormData;
    const headers = {
        ...(isFormData ? {} : { "Content-Type": "application/json" }),
        ...(options.headers || {})
    };

    if (authToken) {
        headers.Authorization = `Bearer ${authToken}`;
    }

    const response = await fetch(url, {
        ...options,
        headers
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        const error = new Error(data.error || "Request failed.");
        error.status = response.status;
        error.requiresVerification = Boolean(data.requiresVerification);
        error.email = data.email || "";
        error.data = data;
        throw error;
    }

    return data;
}

function getActiveConversation() {
    return conversations.find(c => c.conversationId === activeConversationId) || null;
}

function isUserOnline(userId) {
    return onlineUserIds.has(Number(userId));
}

function isConversationOnline(conv) {
    if (!conv) return false;
    if (!conv.isGroup) {
        return isUserOnline(conv.partnerId);
    }
    return (conv.members || []).some(
        m => Number(m.id) !== Number(currentUser?.id) && isUserOnline(m.id)
    );
}

function getConversationTitle(conv) {
    if (!conv) return "Select a conversation";
    return conv.title || conv.partnerName || "Chat";
}

function getTypingLabel(conversationId) {
    const map = typingByConversation.get(Number(conversationId));
    if (!map || map.size === 0) return "";
    const names = Array.from(map.values());
    if (names.length === 1) {
        return `${names[0]} is typing`;
    }
    return `${names.slice(0, 2).join(", ")} are typing`;
}


// =====================================
// 4. AUTHENTICATION FLOW
// =====================================

function startResendCooldown(seconds = 60) {
    if (resendCooldownTimer) {
        clearInterval(resendCooldownTimer);
        resendCooldownTimer = null;
    }
    resendCooldownSeconds = Math.max(0, Number(seconds) || 0);
    if (!resendCodeBtn) return;

    const updateBtn = () => {
        if (resendCooldownSeconds > 0) {
            resendCodeBtn.disabled = true;
            resendCodeBtn.textContent = `Resend code (${resendCooldownSeconds}s)`;
        } else {
            resendCodeBtn.disabled = false;
            resendCodeBtn.textContent = "Resend code";
        }
    };

    updateBtn();
    if (resendCooldownSeconds > 0) {
        resendCooldownTimer = setInterval(() => {
            resendCooldownSeconds -= 1;
            updateBtn();
            if (resendCooldownSeconds <= 0) {
                clearInterval(resendCooldownTimer);
                resendCooldownTimer = null;
            }
        }, 1000);
    }
}

function switchAuthTab(mode, options = {}) {
    showAuthError("");
    if (!options.keepInfo) {
        showAuthInfo("");
    }

    const showTabs = mode === "login" || mode === "register";
    if (authTabsContainer) {
        authTabsContainer.classList.toggle("hidden", !showTabs);
    }
    authTabs.forEach(tab => {
        tab.classList.toggle("active", tab.dataset.mode === mode);
    });

    loginForm.classList.toggle("hidden", mode !== "login");
    registerForm.classList.toggle("hidden", mode !== "register");
    if (verifyEmailForm) verifyEmailForm.classList.toggle("hidden", mode !== "verify");
    if (forgotPasswordForm) forgotPasswordForm.classList.toggle("hidden", mode !== "forgot");
    if (resetPasswordForm) resetPasswordForm.classList.toggle("hidden", mode !== "reset");

    if (mode === "register") {
        registerUsernameInput.focus();
    } else if (mode === "verify") {
        verifyEmailTarget.textContent = pendingAuthEmail || "your email";
        verifyCodeInput.value = "";
        verifyCodeInput.focus();
    } else if (mode === "forgot") {
        forgotEmailInput.value = pendingAuthEmail || "";
        forgotEmailInput.focus();
    } else if (mode === "reset") {
        resetEmailTarget.textContent = pendingAuthEmail || "your email";
        resetCodeInput.value = "";
        resetNewPasswordInput.value = "";
        resetCodeInput.focus();
    } else {
        loginIdentifierInput.focus();
    }
}

function showAuthScreen() {
    appContainer.classList.add("hidden");
    authScreen.classList.remove("hidden");
    document.title = BASE_DOCUMENT_TITLE;
    switchAuthTab("login");
}

function showChatApp() {
    authScreen.classList.add("hidden");
    appContainer.classList.remove("hidden");

    const initial = currentUser.username.charAt(0).toUpperCase();
    profileName.textContent = currentUser.username;
    profileAvatar.textContent = initial;
    updateNotificationButtonUI();
}

function clearSession() {
    const hadSession = Boolean(authToken || currentUser || socket || appContainer && !appContainer.classList.contains("hidden"));
    stopTypingSignal();
    stopServerlessSync();
    clearStagedAttachment();
    cancelVoiceRecording();
    closeMessageSearch();
    cleanupCallState();
    if (settingsModal) {
        settingsModal.classList.add("hidden");
    }
    if (authToken) {
        fetch("/api/auth/logout", {
            method: "POST",
            headers: {
                Authorization: `Bearer ${authToken}`
            },
            credentials: "same-origin",
            keepalive: true
        }).catch(() => {});
    }
    if (socket) {
        socket.disconnect();
        socket = null;
    }

    authToken = "";
    currentUser = null;
    currentNavTab = "chats";
    conversations = [];
    contactsCache = [];
    statusesCache = [];
    messagesByConversation = {};
    activeConversationId = null;
    editingMessageId = null;
    openReactionPickerMessageId = null;
    onlineUserIds.clear();
    typingByConversation.clear();
    unreadCounts = {};
    identityKeyring = null;
    identityKeys = null;
    derivedKeyCache.clear();
    groupRoomKeyCache.clear();
    conversationKeyHistoryCache.clear();
    inFlightKeyHistoryPromises.clear();
    inFlightGroupKeyPromises.clear();
    isConnected = false;

    conversationsList.innerHTML = "";
    messagesContainer.innerHTML = "";
    sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    if (hadSession || authScreen.classList.contains("hidden")) {
        showAuthScreen();
    }
}

async function completeSignIn(token, user, plaintextSecret = null) {
    authToken = token;
    currentUser = user;
    sessionStorage.setItem(TOKEN_STORAGE_KEY, token);

    showChatApp();
    await ensureIdentityKeyring(user, plaintextSecret);
    await loadConversations();
    connectSocket();
}

// =====================================
// 4B. WEB CRYPTO E2EE ENGINE (PHASE 9)
// =====================================

function bytesToBase64(bytes) {
    let binary = "";
    for (let i = 0; i < bytes.length; i += 1) {
        binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
}

function base64ToBytes(base64) {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
        bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
}

async function computeJwkFingerprint(jwk) {
    const canonical = JSON.stringify({ crv: jwk.crv, kty: jwk.kty, x: jwk.x, y: jwk.y });
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(canonical));
    return Array.from(new Uint8Array(digest))
        .map(b => b.toString(16).padStart(2, "0"))
        .join("")
        .slice(0, 32)
        .toUpperCase();
}

async function generateExportableIdentityPair() {
    const keyPair = await crypto.subtle.generateKey(
        { name: "ECDH", namedCurve: "P-256" },
        true,
        ["deriveKey", "deriveBits"]
    );
    const publicJwk = await crypto.subtle.exportKey("jwk", keyPair.publicKey);
    const privateJwk = await crypto.subtle.exportKey("jwk", keyPair.privateKey);
    const fingerprint = await computeJwkFingerprint(publicJwk);
    return { publicJwk, privateJwk, fingerprint };
}

async function importIdentityKeyVersion(publicJwk, privateJwk) {
    const privateKey = await crypto.subtle.importKey(
        "jwk",
        privateJwk,
        { name: "ECDH", namedCurve: "P-256" },
        false,
        ["deriveKey", "deriveBits"]
    );
    const publicKey = await crypto.subtle.importKey(
        "jwk",
        publicJwk,
        { name: "ECDH", namedCurve: "P-256" },
        true,
        []
    );
    const fingerprint = await computeJwkFingerprint(publicJwk);
    return { privateKey, publicKey, publicJwk, privateJwk, fingerprint };
}

function serializeKeyringData(keyring) {
    if (!keyring || !keyring.keys) return null;
    const keys = {};
    for (const [ver, entry] of Object.entries(keyring.keys)) {
        if (entry?.publicJwk && entry?.privateJwk) {
            keys[String(ver)] = {
                publicJwk: entry.publicJwk,
                privateJwk: entry.privateJwk,
                fingerprint: entry.fingerprint || ""
            };
        }
    }
    return {
        activeVersion: Number(keyring.activeVersion) || 1,
        keys
    };
}

function persistKeyringToStorage(userId, keyring) {
    const serialized = serializeKeyringData(keyring);
    if (!serialized || Object.keys(serialized.keys).length === 0) return;
    localStorage.setItem(`${E2EE_KEYRING_PREFIX}${userId}`, JSON.stringify(serialized));
    const activeEntry = serialized.keys[String(serialized.activeVersion)];
    if (activeEntry) {
        localStorage.setItem(`${E2EE_STORAGE_PREFIX}${userId}`, JSON.stringify({
            publicJwk: activeEntry.publicJwk,
            privateJwk: activeEntry.privateJwk
        }));
    }
}

async function deriveWrappingKey(secret, saltBytes, iterations = PBKDF2_ITERATIONS) {
    const baseKey = await crypto.subtle.importKey(
        "raw",
        new TextEncoder().encode(String(secret)),
        "PBKDF2",
        false,
        ["deriveKey"]
    );
    return crypto.subtle.deriveKey(
        {
            name: "PBKDF2",
            salt: saltBytes,
            iterations,
            hash: "SHA-256"
        },
        baseKey,
        { name: "AES-GCM", length: 256 },
        false,
        ["encrypt", "decrypt"]
    );
}

async function wrapKeyringWithSecret(keyringObj, secret) {
    const serializable = keyringObj?.keys?.[1]?.privateKey || Object.values(keyringObj?.keys || {})[0]?.privateKey
        ? serializeKeyringData(keyringObj)
        : keyringObj;
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const wrappingKey = await deriveWrappingKey(secret, salt, PBKDF2_ITERATIONS);
    const cipherBuffer = await crypto.subtle.encrypt(
        { name: "AES-GCM", iv },
        wrappingKey,
        new TextEncoder().encode(JSON.stringify(serializable))
    );
    return JSON.stringify({
        v: 1,
        alg: "PBKDF2-SHA256-AES-GCM-256",
        iter: PBKDF2_ITERATIONS,
        salt: bytesToBase64(salt),
        iv: bytesToBase64(iv),
        ciphertext: bytesToBase64(new Uint8Array(cipherBuffer))
    });
}

async function unwrapKeyringWithSecret(bundleJson, secret) {
    if (!bundleJson || !secret) return null;
    const parsed = typeof bundleJson === "string" ? JSON.parse(bundleJson) : bundleJson;
    if (!parsed || !parsed.salt || !parsed.iv || !parsed.ciphertext) return null;
    const wrappingKey = await deriveWrappingKey(
        secret,
        base64ToBytes(parsed.salt),
        Number(parsed.iter) || PBKDF2_ITERATIONS
    );
    const plainBuffer = await crypto.subtle.decrypt(
        { name: "AES-GCM", iv: base64ToBytes(parsed.iv) },
        wrappingKey,
        base64ToBytes(parsed.ciphertext)
    );
    const payload = JSON.parse(new TextDecoder().decode(plainBuffer));
    if (!payload || !payload.keys || typeof payload.keys !== "object") {
        return null;
    }
    return payload;
}

async function buildImportedKeyring(rawKeyring) {
    const keys = {};
    const versions = [];
    for (const [verStr, entry] of Object.entries(rawKeyring?.keys || {})) {
        const ver = Number(verStr);
        if (!Number.isInteger(ver) || ver <= 0 || !entry?.publicJwk || !entry?.privateJwk) continue;
        keys[String(ver)] = await importIdentityKeyVersion(entry.publicJwk, entry.privateJwk);
        versions.push(ver);
    }
    if (versions.length === 0) return null;
    versions.sort((a, b) => a - b);
    const requestedActive = Number(rawKeyring.activeVersion);
    const activeVersion = keys[String(requestedActive)] ? requestedActive : versions[versions.length - 1];
    return { activeVersion, keys };
}

function readLocalRawKeyring(userId, serverKeyVersion = 1) {
    const ringRaw = localStorage.getItem(`${E2EE_KEYRING_PREFIX}${userId}`);
    if (ringRaw) {
        try {
            const parsed = JSON.parse(ringRaw);
            if (parsed?.keys && Object.keys(parsed.keys).length > 0) {
                return parsed;
            }
        } catch {
            // Fall through to legacy single-key slot
        }
    }

    const legacyRaw = localStorage.getItem(`${E2EE_STORAGE_PREFIX}${userId}`);
    if (legacyRaw) {
        try {
            const parsed = JSON.parse(legacyRaw);
            if (parsed?.publicJwk && parsed?.privateJwk) {
                const ver = Math.max(1, Number(serverKeyVersion) || 1);
                return {
                    activeVersion: ver,
                    keys: {
                        [String(ver)]: {
                            publicJwk: parsed.publicJwk,
                            privateJwk: parsed.privateJwk
                        }
                    }
                };
            }
        } catch {
            // Ignore malformed local storage
        }
    }

    return null;
}

async function ensureIdentityKeyring(user, plaintextSecret = null) {
    if (!window.crypto || !window.crypto.subtle || !user?.id) {
        return null;
    }

    try {
        const serverVer = Math.max(1, Number(user.keyVersion) || 1);
        const mergedKeys = {};
        let resolvedActiveVer = serverVer;
        let bundleUnwrapFailed = false;

        const localRaw = readLocalRawKeyring(user.id, serverVer);
        if (localRaw?.keys) {
            for (const [ver, entry] of Object.entries(localRaw.keys)) {
                if (entry?.publicJwk && entry?.privateJwk) {
                    mergedKeys[String(ver)] = entry;
                }
            }
            if (Number(localRaw.activeVersion)) {
                resolvedActiveVer = Number(localRaw.activeVersion);
            }
        }

        if (user.encryptedKeyBundle && plaintextSecret) {
            try {
                const serverRaw = await unwrapKeyringWithSecret(user.encryptedKeyBundle, plaintextSecret);
                if (serverRaw?.keys) {
                    for (const [ver, entry] of Object.entries(serverRaw.keys)) {
                        if (entry?.publicJwk && entry?.privateJwk) {
                            mergedKeys[String(ver)] = entry;
                        }
                    }
                    if (Number(serverRaw.activeVersion)) {
                        resolvedActiveVer = Number(serverRaw.activeVersion);
                    }
                }
            } catch {
                bundleUnwrapFailed = true;
            }
        }

        // Case 1: Brand new user or server has no public key registered yet
        if (!user.publicKeyJwk) {
            if (Object.keys(mergedKeys).length === 0) {
                const pair = await generateExportableIdentityPair();
                mergedKeys["1"] = { publicJwk: pair.publicJwk, privateJwk: pair.privateJwk, fingerprint: pair.fingerprint };
                resolvedActiveVer = 1;
            }
            const activeEntry = mergedKeys[String(resolvedActiveVer)] || Object.values(mergedKeys)[0];
            identityKeyring = await buildImportedKeyring({ activeVersion: resolvedActiveVer, keys: mergedKeys });
            identityKeys = identityKeyring?.keys?.[String(identityKeyring.activeVersion)] || null;
            if (identityKeyring) {
                persistKeyringToStorage(user.id, identityKeyring);
                let encryptedKeyBundle = null;
                if (plaintextSecret) {
                    encryptedKeyBundle = await wrapKeyringWithSecret(identityKeyring, plaintextSecret);
                }
                const pubRes = await apiRequest("/api/keys/public", {
                    method: "PUT",
                    body: JSON.stringify({
                        publicKeyJwk: activeEntry.publicJwk,
                        ...(encryptedKeyBundle ? { encryptedKeyBundle } : {})
                    })
                }).catch(() => null);
                if (pubRes?.keyVersion) {
                    currentUser.keyVersion = pubRes.keyVersion;
                    currentUser.publicKeyJwk = pubRes.publicKeyJwk;
                    currentUser.keyFingerprint = pubRes.keyFingerprint;
                }
            }
            return identityKeys;
        }

        // Case 2: Server has a public key and we have matching or partial keys locally / from server bundle
        if (Object.keys(mergedKeys).length > 0) {
            // Pick the version whose fingerprint matches server if present
            if (user.keyFingerprint) {
                for (const [ver, entry] of Object.entries(mergedKeys)) {
                    const fp = entry.fingerprint || await computeJwkFingerprint(entry.publicJwk);
                    if (fp === user.keyFingerprint) {
                        resolvedActiveVer = Number(ver);
                    }
                }
            }
            if (!mergedKeys[String(resolvedActiveVer)]) {
                const numericVers = Object.keys(mergedKeys).map(Number).filter(n => n > 0).sort((a, b) => a - b);
                resolvedActiveVer = numericVers[numericVers.length - 1] || 1;
            }

            identityKeyring = await buildImportedKeyring({ activeVersion: resolvedActiveVer, keys: mergedKeys });
            identityKeys = identityKeyring?.keys?.[String(identityKeyring.activeVersion)] || null;
            if (identityKeyring) {
                persistKeyringToStorage(user.id, identityKeyring);
                // Upgrade legacy account without server encryptedKeyBundle automatically on login!
                if (plaintextSecret && (!user.encryptedKeyBundle || bundleUnwrapFailed)) {
                    const encryptedKeyBundle = await wrapKeyringWithSecret(identityKeyring, plaintextSecret);
                    await apiRequest("/api/keys/backup", {
                        method: "PUT",
                        body: JSON.stringify({ encryptedKeyBundle })
                    }).then(() => {
                        currentUser.encryptedKeyBundle = encryptedKeyBundle;
                    }).catch(() => {});
                }
            }
            return identityKeys;
        }

        // Case 3: Fresh browser with server public key, but missing/unwrapped bundle (e.g., password was reset or legacy account from another device)
        identityKeyring = null;
        identityKeys = null;
        setTimeout(() => {
            showToast(
                bundleUnwrapFailed || user.recoveryKeyBundle
                    ? "Open ⚙️ Settings to restore your E2EE recovery key or activate a new key."
                    : "Open ⚙️ Settings to activate end-to-end encryption on this browser."
            );
        }, 600);
        return null;
    } catch {
        return null;
    }
}

async function rotateIdentityKeyPair(passwordOrNull = null) {
    const pair = await generateExportableIdentityPair();
    const res = await apiRequest("/api/keys/public", {
        method: "PUT",
        body: JSON.stringify({
            publicKeyJwk: pair.publicJwk,
            rotate: true
        })
    });
    const newVer = Math.max(1, Number(res.keyVersion) || ((identityKeyring?.activeVersion || 0) + 1));
    const existingRaw = identityKeyring ? serializeKeyringData(identityKeyring) : { activeVersion: newVer, keys: {} };
    existingRaw.keys[String(newVer)] = {
        publicJwk: pair.publicJwk,
        privateJwk: pair.privateJwk,
        fingerprint: pair.fingerprint
    };
    existingRaw.activeVersion = newVer;

    identityKeyring = await buildImportedKeyring(existingRaw);
    identityKeys = identityKeyring.keys[String(identityKeyring.activeVersion)];
    persistKeyringToStorage(currentUser.id, identityKeyring);
    derivedKeyCache.clear();
    conversationKeyHistoryCache.clear();

    currentUser.publicKeyJwk = res.publicKeyJwk;
    currentUser.keyFingerprint = res.keyFingerprint;
    currentUser.keyVersion = newVer;

    if (passwordOrNull) {
        const encryptedKeyBundle = await wrapKeyringWithSecret(identityKeyring, passwordOrNull);
        await apiRequest("/api/keys/backup", {
            method: "PUT",
            body: JSON.stringify({ encryptedKeyBundle })
        });
        currentUser.encryptedKeyBundle = encryptedKeyBundle;
    }
    return identityKeys;
}

async function deriveDirectAesKey(saltInfo, partnerPublicKeyJwkInput, myKeyVersion = null) {
    if (!identityKeyring) return null;

    const chosenVer = Number(myKeyVersion) || identityKeyring.activeVersion;
    const myEntry = identityKeyring.keys[String(chosenVer)] || identityKeys;
    if (!myEntry || !partnerPublicKeyJwkInput) return null;

    const jwkObj = typeof partnerPublicKeyJwkInput === "string"
        ? JSON.parse(partnerPublicKeyJwkInput)
        : partnerPublicKeyJwkInput;
    const cacheKey = `${saltInfo}:v${chosenVer}:${jwkObj.x}:${jwkObj.y}`;
    if (derivedKeyCache.has(cacheKey)) {
        return derivedKeyCache.get(cacheKey);
    }

    const partnerPub = await crypto.subtle.importKey(
        "jwk",
        jwkObj,
        { name: "ECDH", namedCurve: "P-256" },
        false,
        []
    );

    const sharedBits = await crypto.subtle.deriveBits(
        { name: "ECDH", public: partnerPub },
        myEntry.privateKey,
        256
    );

    const hkdfKey = await crypto.subtle.importKey(
        "raw",
        sharedBits,
        "HKDF",
        false,
        ["deriveKey"]
    );

    const aesKey = await crypto.subtle.deriveKey(
        {
            name: "HKDF",
            hash: "SHA-256",
            salt: new TextEncoder().encode("vynk-e2ee-salt-v1"),
            info: new TextEncoder().encode(saltInfo)
        },
        hkdfKey,
        { name: "AES-GCM", length: 256 },
        false,
        ["encrypt", "decrypt"]
    );

    derivedKeyCache.set(cacheKey, aesKey);
    return aesKey;
}

async function getConversationKeyHistoryMap(conversationId) {
    const convId = Number(conversationId);
    if (!convId) return new Map();
    if (conversationKeyHistoryCache.has(convId)) {
        return conversationKeyHistoryCache.get(convId);
    }
    if (inFlightKeyHistoryPromises.has(convId)) {
        return inFlightKeyHistoryPromises.get(convId);
    }

    const promise = (async () => {
        try {
            const res = await apiRequest(`/api/conversations/${convId}/key-history`);
            const userMap = new Map();
            for (const row of (res.history || [])) {
                const uid = Number(row.userId);
                const ver = Number(row.keyVersion) || 1;
                if (!userMap.has(uid)) userMap.set(uid, new Map());
                const jwk = typeof row.publicKeyJwk === "string" ? JSON.parse(row.publicKeyJwk) : row.publicKeyJwk;
                userMap.get(uid).set(ver, { jwk, fingerprint: row.keyFingerprint || null, keyVersion: ver });
            }
            conversationKeyHistoryCache.set(convId, userMap);
            return userMap;
        } catch {
            return new Map();
        } finally {
            inFlightKeyHistoryPromises.delete(convId);
        }
    })();

    inFlightKeyHistoryPromises.set(convId, promise);
    return promise;
}

async function unwrapGroupKeyRecord(convId, keyRecord) {
    if (!keyRecord || !keyRecord.senderPublicKeyJwk || !identityKeyring) return null;

    const myVersions = [
        identityKeyring.activeVersion,
        ...Object.keys(identityKeyring.keys).map(Number).filter(v => v !== identityKeyring.activeVersion).sort((a, b) => b - a)
    ];

    const senderId = Number(keyRecord.senderId);
    const candidateSenderJwks = [];
    if (senderId === Number(currentUser.id)) {
        for (const ver of myVersions) {
            if (identityKeyring.keys[String(ver)]?.publicJwk) {
                candidateSenderJwks.push(identityKeyring.keys[String(ver)].publicJwk);
            }
        }
    }
    candidateSenderJwks.push(keyRecord.senderPublicKeyJwk);

    // Try fast path first, then fall back to sender's key history
    for (const myVer of myVersions) {
        for (const sJwk of candidateSenderJwks) {
            try {
                const wrapKey = await deriveDirectAesKey(`group-wrap-${convId}`, sJwk, myVer);
                const rawRoomKey = await crypto.subtle.decrypt(
                    { name: "AES-GCM", iv: base64ToBytes(keyRecord.iv) },
                    wrapKey,
                    base64ToBytes(keyRecord.encryptedKey)
                );
                const roomKey = await crypto.subtle.importKey(
                    "raw",
                    rawRoomKey,
                    { name: "AES-GCM", length: 256 },
                    false,
                    ["encrypt", "decrypt"]
                );
                return { roomKey, rawBytes: new Uint8Array(rawRoomKey), keyVersion: Number(keyRecord.keyVersion) || 1 };
            } catch {
                // Try next key pair combination
            }
        }
    }

    const historyMap = await getConversationKeyHistoryMap(convId);
    const senderVersions = historyMap.get(senderId);
    if (senderVersions) {
        for (const myVer of myVersions) {
            for (const entry of senderVersions.values()) {
                try {
                    const wrapKey = await deriveDirectAesKey(`group-wrap-${convId}`, entry.jwk, myVer);
                    const rawRoomKey = await crypto.subtle.decrypt(
                        { name: "AES-GCM", iv: base64ToBytes(keyRecord.iv) },
                        wrapKey,
                        base64ToBytes(keyRecord.encryptedKey)
                    );
                    const roomKey = await crypto.subtle.importKey(
                        "raw",
                        rawRoomKey,
                        { name: "AES-GCM", length: 256 },
                        false,
                        ["encrypt", "decrypt"]
                    );
                    return { roomKey, rawBytes: new Uint8Array(rawRoomKey), keyVersion: Number(keyRecord.keyVersion) || 1 };
                } catch {
                    // Continue searching
                }
            }
        }
    }

    return null;
}

async function getLatestCachedGroupEntry(convId) {
    let best = null;
    for (const [k, entry] of groupRoomKeyCache.entries()) {
        if (k.startsWith(`${convId}:`)) {
            if (!best || entry.keyVersion > best.keyVersion) {
                best = entry;
            }
        }
    }
    return best;
}

async function getGroupRoomKeyEntry(conv, requestedVersion = null, allowCreate = false) {
    if (!conv || !identityKeys) return null;
    const convId = Number(conv.conversationId);
    const targetVer = requestedVersion ? Number(requestedVersion) : null;

    if (targetVer) {
        const cached = groupRoomKeyCache.get(`${convId}:${targetVer}`);
        if (cached) return cached;
    } else if (!allowCreate || await getLatestCachedGroupEntry(convId)) {
        const latest = await getLatestCachedGroupEntry(convId);
        if (latest) return latest;
    }

    const inflightKey = `${convId}:${targetVer || "latest"}:${allowCreate ? "create" : "read"}`;
    if (inFlightGroupKeyPromises.has(inflightKey)) {
        return inFlightGroupKeyPromises.get(inflightKey);
    }

    const promise = (async () => {
        try {
            const url = targetVer
                ? `/api/conversations/${convId}/keys/me?version=${targetVer}`
                : `/api/conversations/${convId}/keys/me`;
            const res = await apiRequest(url).catch(() => null);
            const allRecords = Array.isArray(res?.keys) ? res.keys : (res?.key ? [res.key] : []);
            for (const rec of allRecords) {
                const unwrapped = await unwrapGroupKeyRecord(convId, rec);
                if (unwrapped) {
                    groupRoomKeyCache.set(`${convId}:${unwrapped.keyVersion}`, unwrapped);
                }
            }

            if (targetVer && groupRoomKeyCache.has(`${convId}:${targetVer}`)) {
                return groupRoomKeyCache.get(`${convId}:${targetVer}`);
            }
            const afterFetch = await getLatestCachedGroupEntry(convId);
            if (afterFetch) return afterFetch;

            if (!allowCreate || targetVer) return null;

            const members = conv.members || [];
            const membersWithKeys = members.filter(m => Boolean(m.publicKeyJwk));
            if (membersWithKeys.length === 0 || members.some(m => !m.publicKeyJwk)) {
                return null;
            }

            const roomKey = await crypto.subtle.generateKey(
                { name: "AES-GCM", length: 256 },
                true,
                ["encrypt", "decrypt"]
            );
            const rawRoomKey = await crypto.subtle.exportKey("raw", roomKey);
            const wrappedEntries = [];
            for (const member of membersWithKeys) {
                const wrapKey = await deriveDirectAesKey(`group-wrap-${convId}`, member.publicKeyJwk, identityKeyring.activeVersion);
                const iv = crypto.getRandomValues(new Uint8Array(12));
                const ciphertext = await crypto.subtle.encrypt(
                    { name: "AES-GCM", iv },
                    wrapKey,
                    rawRoomKey
                );
                wrappedEntries.push({
                    userId: member.id,
                    encryptedKey: bytesToBase64(new Uint8Array(ciphertext)),
                    iv: bytesToBase64(iv)
                });
            }

            const createRes = await apiRequest(`/api/conversations/${convId}/keys`, {
                method: "POST",
                body: JSON.stringify({ keys: wrappedEntries, keyVersion: 1, onlyIfMissing: true })
            });

            if (createRes && createRes.created === false) {
                const retryRes = await apiRequest(`/api/conversations/${convId}/keys/me?version=1`).catch(() => null);
                if (retryRes?.key) {
                    const unwrapped = await unwrapGroupKeyRecord(convId, retryRes.key);
                    if (unwrapped) {
                        groupRoomKeyCache.set(`${convId}:${unwrapped.keyVersion}`, unwrapped);
                        return unwrapped;
                    }
                }
            }

            const entry = { roomKey, rawBytes: new Uint8Array(rawRoomKey), keyVersion: 1 };
            groupRoomKeyCache.set(`${convId}:1`, entry);
            return entry;
        } catch {
            return null;
        } finally {
            inFlightGroupKeyPromises.delete(inflightKey);
        }
    })();

    inFlightGroupKeyPromises.set(inflightKey, promise);
    return promise;
}

async function syncGroupKeyToMembers(conv) {
    if (!conv || !conv.isGroup || !identityKeys) return;
    const convId = Number(conv.conversationId);
    const entry = await getGroupRoomKeyEntry(conv, null, true);
    if (!entry || !entry.rawBytes) return;

    const membersWithKeys = (conv.members || []).filter(m => Boolean(m.publicKeyJwk));
    if (membersWithKeys.length === 0) return;

    const wrappedEntries = [];
    for (const member of membersWithKeys) {
        const wrapKey = await deriveDirectAesKey(`group-wrap-${convId}`, member.publicKeyJwk, identityKeyring.activeVersion);
        const iv = crypto.getRandomValues(new Uint8Array(12));
        const ciphertext = await crypto.subtle.encrypt(
            { name: "AES-GCM", iv },
            wrapKey,
            entry.rawBytes
        );
        wrappedEntries.push({
            userId: member.id,
            encryptedKey: bytesToBase64(new Uint8Array(ciphertext)),
            iv: bytesToBase64(iv)
        });
    }

    await apiRequest(`/api/conversations/${convId}/keys`, {
        method: "POST",
        body: JSON.stringify({
            keys: wrappedEntries,
            keyVersion: entry.keyVersion,
            onlyIfMissing: false
        })
    }).catch(() => {});
}

async function encryptTextForConversation(conv, plaintext) {
    if (!conv || !identityKeys || !identityKeyring) return null;

    if (!conv.isGroup) {
        let partnerJwk = conv.partnerPublicKeyJwk;
        let partnerVer = Number(conv.partnerKeyVersion) || 1;
        let partnerFp = conv.partnerKeyFingerprint || null;

        if (!partnerJwk && conv.partnerId) {
            try {
                const keyRes = await apiRequest(`/api/users/${conv.partnerId}/public-key`);
                if (keyRes.publicKeyJwk) {
                    partnerJwk = keyRes.publicKeyJwk;
                    partnerVer = Number(keyRes.keyVersion) || 1;
                    partnerFp = keyRes.keyFingerprint || null;
                    conv.partnerPublicKeyJwk = keyRes.publicKeyJwk;
                    conv.partnerKeyFingerprint = partnerFp;
                    conv.partnerKeyVersion = partnerVer;
                }
            } catch {
                return null;
            }
        }
        if (!partnerJwk) return null;

        const myVer = identityKeyring.activeVersion;
        const aesKey = await deriveDirectAesKey(`dm-${conv.conversationId}`, partnerJwk, myVer);
        if (!aesKey) return null;

        const iv = crypto.getRandomValues(new Uint8Array(12));
        const cipherBuffer = await crypto.subtle.encrypt(
            { name: "AES-GCM", iv },
            aesKey,
            new TextEncoder().encode(plaintext)
        );

        return {
            isEncrypted: true,
            encryptedPayload: {
                v: 2,
                alg: "ECDH-P256-AES-GCM-256",
                iv: bytesToBase64(iv),
                ciphertext: bytesToBase64(new Uint8Array(cipherBuffer)),
                senderKeyVersion: myVer,
                recipientKeyVersion: partnerVer,
                senderKeyFingerprint: identityKeys.fingerprint,
                ...(partnerFp ? { recipientKeyFingerprint: partnerFp } : {})
            }
        };
    }

    const groupEntry = await getGroupRoomKeyEntry(conv, null, true);
    if (!groupEntry?.roomKey) return null;

    const iv = crypto.getRandomValues(new Uint8Array(12));
    const cipherBuffer = await crypto.subtle.encrypt(
        { name: "AES-GCM", iv },
        groupEntry.roomKey,
        new TextEncoder().encode(plaintext)
    );

    return {
        isEncrypted: true,
        encryptedPayload: {
            v: 2,
            alg: "ECDH-P256-AES-GCM-256",
            iv: bytesToBase64(iv),
            ciphertext: bytesToBase64(new Uint8Array(cipherBuffer)),
            groupKeyVersion: groupEntry.keyVersion
        }
    };
}

async function tryDecryptDirectPayload(payload, msg, conv) {
    if (!identityKeyring || !conv) return null;

    const ivBytes = base64ToBytes(payload.iv);
    const cipherBytes = base64ToBytes(payload.ciphertext);
    const saltInfo = `dm-${conv.conversationId}`;
    const isSentByMe = Number(msg.senderId) === Number(currentUser.id);

    const hintedMyVer = isSentByMe ? payload.senderKeyVersion : payload.recipientKeyVersion;
    const hintedPeerVer = isSentByMe ? payload.recipientKeyVersion : payload.senderKeyVersion;
    const hintedPeerFp = isSentByMe ? payload.recipientKeyFingerprint : payload.senderKeyFingerprint;

    const attempt = async (myVer, peerJwk) => {
        if (!myVer || !peerJwk || !identityKeyring.keys[String(myVer)]) return null;
        try {
            const aesKey = await deriveDirectAesKey(saltInfo, peerJwk, myVer);
            if (!aesKey) return null;
            const plainBuffer = await crypto.subtle.decrypt(
                { name: "AES-GCM", iv: ivBytes },
                aesKey,
                cipherBytes
            );
            return new TextDecoder().decode(plainBuffer);
        } catch {
            return null;
        }
    };

    // Fast path: active key / conversation partner key
    if (conv.partnerPublicKeyJwk) {
        const directText = await attempt(hintedMyVer || identityKeyring.activeVersion, conv.partnerPublicKeyJwk);
        if (directText !== null) return directText;
    }

    // Load historical keys for this conversation and try hinted then exhaustive combinations
    const historyMap = await getConversationKeyHistoryMap(conv.conversationId);
    const partnerHist = historyMap.get(Number(conv.partnerId));
    const partnerCandidates = [];
    if (partnerHist) {
        if (hintedPeerVer && partnerHist.has(Number(hintedPeerVer))) {
            partnerCandidates.push(partnerHist.get(Number(hintedPeerVer)).jwk);
        }
        if (hintedPeerFp) {
            for (const entry of partnerHist.values()) {
                if (entry.fingerprint === hintedPeerFp) partnerCandidates.push(entry.jwk);
            }
        }
        for (const entry of partnerHist.values()) {
            partnerCandidates.push(entry.jwk);
        }
    }
    if (conv.partnerPublicKeyJwk) {
        partnerCandidates.push(conv.partnerPublicKeyJwk);
    }

    const myVersions = [];
    if (hintedMyVer && identityKeyring.keys[String(hintedMyVer)]) {
        myVersions.push(Number(hintedMyVer));
    }
    myVersions.push(identityKeyring.activeVersion);
    for (const vStr of Object.keys(identityKeyring.keys)) {
        const vNum = Number(vStr);
        if (!myVersions.includes(vNum)) myVersions.push(vNum);
    }

    for (const myVer of myVersions) {
        for (const pJwk of partnerCandidates) {
            const plain = await attempt(myVer, pJwk);
            if (plain !== null) return plain;
        }
    }

    return null;
}

async function decryptMessageRecord(msg, conv) {
    if (!msg || !msg.isEncrypted || msg.isDeleted || !msg.encryptedPayload) {
        return msg;
    }

    if (!identityKeyring) {
        msg.text = "🔒 Encrypted message (open ⚙️ Settings to restore your key)";
        return msg;
    }

    try {
        const payload = typeof msg.encryptedPayload === "string"
            ? JSON.parse(msg.encryptedPayload)
            : msg.encryptedPayload;

        if (!payload?.iv || !payload?.ciphertext) {
            msg.text = "🔒 Unable to decrypt message on this browser";
            return msg;
        }

        if (conv?.isGroup) {
            const targetVer = Number(payload.groupKeyVersion) || null;
            const entry = await getGroupRoomKeyEntry(conv, targetVer, false);
            if (!entry?.roomKey) {
                msg.text = "🔒 Encrypted message (waiting for group key)";
                return msg;
            }
            const plainBuffer = await crypto.subtle.decrypt(
                { name: "AES-GCM", iv: base64ToBytes(payload.iv) },
                entry.roomKey,
                base64ToBytes(payload.ciphertext)
            );
            msg.text = new TextDecoder().decode(plainBuffer);
            return msg;
        }

        const directPlain = await tryDecryptDirectPayload(payload, msg, conv);
        if (directPlain !== null) {
            msg.text = directPlain;
            return msg;
        }

        msg.text = "🔒 Unable to decrypt message on this browser";
    } catch {
        msg.text = "🔒 Unable to decrypt message on this browser";
    }
    return msg;
}

async function decryptMessagesList(messages, conv) {
    if (!Array.isArray(messages) || messages.length === 0) return messages;
    if (conv && identityKeyring) {
        if (conv.isGroup) {
            await getGroupRoomKeyEntry(conv, null, false);
        } else {
            await getConversationKeyHistoryMap(conv.conversationId);
        }
    }
    await Promise.all(messages.map(msg => decryptMessageRecord(msg, conv)));
    return messages;
}

async function decryptSidebarPreviews(convs) {
    if (!Array.isArray(convs) || convs.length === 0 || !identityKeyring) return;
    await Promise.all(convs.map(async (conv) => {
        if (!conv.lastIsEncrypted || conv.lastIsDeleted || !conv.lastEncryptedPayload) return;
        const syntheticMsg = {
            senderId: conv.lastSenderId || currentUser?.id,
            isEncrypted: true,
            isDeleted: false,
            encryptedPayload: conv.lastEncryptedPayload
        };
        await decryptMessageRecord(syntheticMsg, conv);
        if (syntheticMsg.text && !syntheticMsg.text.startsWith("🔒 ")) {
            conv.lastMessage = syntheticMsg.text;
        }
    }));
}

function isConversationE2eeReady(conv) {
    if (!conv || !identityKeys) return false;
    if (!conv.isGroup) {
        return Boolean(conv.partnerPublicKeyJwk);
    }
    return (conv.members || []).every(m => Boolean(m.publicKeyJwk));
}

function openE2eeModal() {
    const active = getActiveConversation();
    if (!active) return;

    const ready = isConversationE2eeReady(active);
    e2eeModalSummary.textContent = ready
        ? "Messages in this conversation are encrypted end-to-end in your browser using ECDH P-256 + HKDF-SHA-256 + AES-GCM-256. The server stores only ciphertext."
        : "Waiting for all participants to publish an ECDH P-256 public key. Open Settings if your account needs key restoration.";

    e2eeFingerprints.innerHTML = "";

    const myBox = document.createElement("div");
    myBox.className = "fingerprint-box";
    const myTitle = document.createElement("strong");
    myTitle.textContent = `${currentUser.username} (You · Key v${identityKeyring?.activeVersion || 1})`;
    const myCode = document.createElement("code");
    myCode.textContent = identityKeys?.fingerprint || "Missing key — open Settings to restore or generate";
    myBox.appendChild(myTitle);
    myBox.appendChild(myCode);
    e2eeFingerprints.appendChild(myBox);

    if (!active.isGroup) {
        const peerBox = document.createElement("div");
        peerBox.className = "fingerprint-box";
        const peerTitle = document.createElement("strong");
        peerTitle.textContent = active.partnerName || "Partner";
        const peerCode = document.createElement("code");
        peerCode.textContent = active.partnerKeyFingerprint || "Not published yet";
        peerBox.appendChild(peerTitle);
        peerBox.appendChild(peerCode);
        e2eeFingerprints.appendChild(peerBox);
    } else {
        (active.members || []).forEach(member => {
            if (Number(member.id) === Number(currentUser.id)) return;
            const box = document.createElement("div");
            box.className = "fingerprint-box";
            const title = document.createElement("strong");
            title.textContent = member.username;
            const code = document.createElement("code");
            code.textContent = member.keyFingerprint || "Not published yet";
            box.appendChild(title);
            box.appendChild(code);
            e2eeFingerprints.appendChild(box);
        });
    }

    e2eeModal.classList.remove("hidden");
}


// =====================================
// 5. SIDEBAR LIST (CHATS, STATUS, CONTACTS, ARCHIVED)
// =====================================

function renderSidebarList() {
    const filterText = searchInput.value.trim().toLowerCase();
    conversationsList.innerHTML = "";

    if (currentNavTab === "contacts") {
        listHeading.textContent = "Contacts";
        searchInput.placeholder = "Search contacts...";
        renderContactsDirectoryList(filterText);
        return;
    }

    if (currentNavTab === "status") {
        listHeading.textContent = "Status";
        searchInput.placeholder = "Search status updates...";
        renderStatusList(filterText);
        return;
    }

    const showArchived = currentNavTab === "archived";
    listHeading.textContent = showArchived ? "Archived" : "Messages";
    searchInput.placeholder = "Search conversations...";

    const visibleConversations = conversations.filter(conv => {
        if (Boolean(conv.isArchived) !== showArchived) return false;
        if (!filterText) return true;
        const title = getConversationTitle(conv).toLowerCase();
        const preview = (conv.lastMessage || "").toLowerCase();
        return title.includes(filterText) || preview.includes(filterText);
    });

    if (visibleConversations.length === 0) {
        const empty = document.createElement("div");
        empty.className = "empty-conversations";
        if (showArchived) {
            empty.textContent = "No archived conversations. Open a chat and click ⋮ to archive it.";
        } else {
            empty.textContent = "No active conversations yet. Click + above to start a private or group chat.";
        }
        conversationsList.appendChild(empty);
        return;
    }

    visibleConversations.forEach(conv => {
        const title = getConversationTitle(conv);
        const typingLabel = getTypingLabel(conv.conversationId);
        let previewText = "Start a conversation";
        if (typingLabel) {
            previewText = typingLabel + "...";
        } else if (conv.lastIsDeleted) {
            previewText = "This message was deleted";
        } else if (conv.lastMessage) {
            previewText = conv.isGroup && conv.lastSenderName
                ? `${conv.lastSenderName}: ${conv.lastMessage}`
                : conv.lastMessage;
        } else if (conv.lastMessageType && conv.lastMessageType !== "text") {
            const mediaPreview = getPreviewFallback(conv.lastMessageType, conv.lastFileName);
            previewText = conv.isGroup && conv.lastSenderName
                ? `${conv.lastSenderName}: ${mediaPreview}`
                : mediaPreview;
        }

        const online = isConversationOnline(conv);

        const card = document.createElement("div");
        card.className = "conversation";
        if (conv.conversationId === activeConversationId) {
            card.classList.add("active");
        }
        card.dataset.conversationId = String(conv.conversationId);

        const avatarWrapper = document.createElement("div");
        avatarWrapper.className = "avatar-wrapper";

        const avatar = document.createElement("div");
        avatar.className = conv.isGroup ? "chat-avatar group-avatar" : "chat-avatar";
        avatar.textContent = title.charAt(0).toUpperCase();

        const dot = document.createElement("span");
        dot.className = `status-dot ${online ? "online" : "offline"}`;

        avatarWrapper.appendChild(avatar);
        avatarWrapper.appendChild(dot);

        const details = document.createElement("div");
        details.className = "conversation-details";

        const titleRow = document.createElement("div");
        titleRow.className = "conversation-title-row";

        const heading = document.createElement("h3");
        heading.textContent = title;
        titleRow.appendChild(heading);

        if (conv.isGroup) {
            const pill = document.createElement("span");
            pill.className = "group-pill";
            pill.textContent = "Group";
            titleRow.appendChild(pill);
        }

        const preview = document.createElement("p");
        preview.textContent = previewText;
        if (typingLabel) {
            preview.classList.add("typing-preview");
        }

        details.appendChild(titleRow);
        details.appendChild(preview);

        const meta = document.createElement("div");
        meta.className = "conversation-meta";

        const time = document.createElement("span");
        time.className = "chat-time";
        time.textContent = conv.lastMessageTime || "";
        meta.appendChild(time);

        const unread = unreadCounts[conv.conversationId] || 0;
        if (unread > 0) {
            const badge = document.createElement("span");
            badge.className = "unread-badge";
            badge.textContent = String(unread);
            meta.appendChild(badge);
        }

        card.appendChild(avatarWrapper);
        card.appendChild(details);
        card.appendChild(meta);

        conversationsList.appendChild(card);
    });
}

function renderStatusList(filterText) {
    const postBtn = document.createElement("button");
    postBtn.type = "button";
    postBtn.className = "post-status-btn";
    postBtn.textContent = "+ Post 24h Status Update";
    postBtn.addEventListener("click", openCreateStatusModal);
    conversationsList.appendChild(postBtn);

    const filtered = statusesCache.filter(status =>
        !filterText ||
        status.username.toLowerCase().includes(filterText) ||
        (status.content || "").toLowerCase().includes(filterText)
    );

    if (filtered.length === 0) {
        const empty = document.createElement("div");
        empty.className = "empty-conversations";
        empty.textContent = "No active status updates right now. Post one above!";
        conversationsList.appendChild(empty);
        return;
    }

    filtered.forEach(status => {
        const isMine = Number(status.userId) === Number(currentUser.id);
        const card = document.createElement("div");
        card.className = "conversation";
        card.dataset.statusId = String(status.id);

        const avatarWrapper = document.createElement("div");
        avatarWrapper.className = "avatar-wrapper";

        const avatar = document.createElement("div");
        avatar.className = `chat-avatar ${status.viewedByMe || isMine ? "status-ring-viewed" : "status-ring-unviewed"}`;
        avatar.textContent = status.username.charAt(0).toUpperCase();
        avatarWrapper.appendChild(avatar);

        const details = document.createElement("div");
        details.className = "conversation-details";

        const titleRow = document.createElement("div");
        titleRow.className = "conversation-title-row";

        const heading = document.createElement("h3");
        heading.textContent = isMine ? "My Status" : status.username;
        titleRow.appendChild(heading);

        const preview = document.createElement("p");
        if (status.mediaType === "image") {
            preview.textContent = status.content ? `📷 ${status.content}` : "📷 Photo status";
        } else if (status.mediaType === "video") {
            preview.textContent = status.content ? `🎥 ${status.content}` : "🎥 Video status";
        } else {
            preview.textContent = status.content || "Status update";
        }

        details.appendChild(titleRow);
        details.appendChild(preview);

        const meta = document.createElement("div");
        meta.className = "conversation-meta";

        const time = document.createElement("span");
        time.className = "chat-time";
        time.textContent = status.time;
        meta.appendChild(time);

        card.appendChild(avatarWrapper);
        card.appendChild(details);
        card.appendChild(meta);

        conversationsList.appendChild(card);
    });
}

function renderContactsDirectoryList(filterText) {
    const filtered = contactsCache.filter(user =>
        !filterText || user.username.toLowerCase().includes(filterText)
    );

    if (filtered.length === 0) {
        const empty = document.createElement("div");
        empty.className = "empty-conversations";
        empty.textContent = contactsCache.length === 0
            ? "No other registered users yet."
            : "No matching contacts found.";
        conversationsList.appendChild(empty);
        return;
    }

    filtered.forEach(user => {
        const online = isUserOnline(user.id) || user.online;

        const card = document.createElement("div");
        card.className = "conversation";
        card.dataset.contactId = String(user.id);

        const avatarWrapper = document.createElement("div");
        avatarWrapper.className = "avatar-wrapper";

        const avatar = document.createElement("div");
        avatar.className = "chat-avatar";
        avatar.textContent = user.username.charAt(0).toUpperCase();

        const dot = document.createElement("span");
        dot.className = `status-dot ${online ? "online" : "offline"}`;

        avatarWrapper.appendChild(avatar);
        avatarWrapper.appendChild(dot);

        const details = document.createElement("div");
        details.className = "conversation-details";

        const titleRow = document.createElement("div");
        titleRow.className = "conversation-title-row";

        const heading = document.createElement("h3");
        heading.textContent = user.username;
        titleRow.appendChild(heading);

        const preview = document.createElement("p");
        preview.textContent = online ? "Online · Tap to message" : "Offline · Tap to message";

        details.appendChild(titleRow);
        details.appendChild(preview);

        card.appendChild(avatarWrapper);
        card.appendChild(details);

        conversationsList.appendChild(card);
    });
}

function updateChatHeader() {
    const active = getActiveConversation();

    if (!active) {
        chatHeaderName.textContent = "Select a conversation";
        headerAvatar.textContent = "V";
        headerAvatar.className = "chat-avatar";
        chatHeaderStatus.textContent = "Click + to start a private or group chat";
        chatHeaderStatus.className = "offline";
        headerStatusDot.className = "status-dot offline";
        typingIndicator.classList.add("hidden");
        menuGroupInfoBtn.classList.add("hidden");
        voiceCallBtn.classList.add("hidden");
        videoCallBtn.classList.add("hidden");
        e2eePill.classList.add("hidden");
        menuArchiveBtn.textContent = "Archive chat";
        return;
    }

    const title = getConversationTitle(active);
    chatHeaderName.textContent = title;
    headerAvatar.textContent = title.charAt(0).toUpperCase();
    headerAvatar.className = active.isGroup ? "chat-avatar group-avatar" : "chat-avatar";

    const online = isConversationOnline(active);
    const typingLabel = getTypingLabel(active.conversationId);

    headerStatusDot.className = `status-dot ${online ? "online" : "offline"}`;
    menuGroupInfoBtn.classList.toggle("hidden", !active.isGroup);
    voiceCallBtn.classList.toggle("hidden", active.isGroup);
    videoCallBtn.classList.toggle("hidden", active.isGroup);

    const e2eeReady = isConversationE2eeReady(active);
    e2eePill.classList.remove("hidden");
    e2eePill.className = `e2ee-pill ${e2eeReady ? "encrypted" : "pending"}`;
    e2eePill.textContent = e2eeReady ? "🔒 E2EE" : "🔓 Standard";

    menuArchiveBtn.textContent = active.isArchived ? "Unarchive chat" : "Archive chat";

    if (typingLabel) {
        chatHeaderStatus.textContent = `${typingLabel}...`;
        chatHeaderStatus.className = "typing";
        typingText.textContent = typingLabel;
        typingIndicator.classList.remove("hidden");
    } else if (active.isGroup) {
        const members = active.members || [];
        const onlineCount = members.filter(m => isUserOnline(m.id)).length;
        chatHeaderStatus.textContent = `${members.length} members · ${onlineCount} online`;
        chatHeaderStatus.className = onlineCount > 0 ? "online" : "offline";
        typingIndicator.classList.add("hidden");
    } else if (online) {
        chatHeaderStatus.textContent = "Online";
        chatHeaderStatus.className = "online";
        typingIndicator.classList.add("hidden");
    } else {
        chatHeaderStatus.textContent = "Offline";
        chatHeaderStatus.className = "offline";
        typingIndicator.classList.add("hidden");
    }
}

function renderMessageAttachment(msg) {
    if (!msg.fileUrl || msg.isDeleted) return null;

    if (msg.messageType === "image") {
        const img = document.createElement("img");
        img.className = "message-image";
        img.src = msg.fileUrl;
        img.alt = msg.fileName || "Shared image";
        img.loading = "lazy";
        img.addEventListener("click", () => {
            lightboxImage.src = msg.fileUrl;
            imageLightbox.classList.remove("hidden");
        });
        return img;
    }

    if (msg.messageType === "video") {
        const video = document.createElement("video");
        video.className = "message-video";
        video.src = msg.fileUrl;
        video.controls = true;
        video.playsInline = true;
        return video;
    }

    if (msg.messageType === "audio") {
        const wrapper = document.createElement("div");
        wrapper.className = "message-audio-box";

        const label = document.createElement("span");
        label.className = "message-audio-label";
        label.textContent = "🎤 Voice note";

        const audio = document.createElement("audio");
        audio.className = "message-audio";
        audio.src = msg.fileUrl;
        audio.controls = true;

        wrapper.appendChild(label);
        wrapper.appendChild(audio);
        return wrapper;
    }

    const link = document.createElement("a");
    link.className = "message-file-card";
    link.href = msg.fileUrl;
    link.download = msg.fileName || "attachment";
    link.target = "_blank";
    link.rel = "noopener noreferrer";

    const icon = document.createElement("span");
    icon.className = "file-card-icon";
    icon.textContent = "📄";

    const info = document.createElement("div");
    info.className = "file-card-info";

    const name = document.createElement("span");
    name.className = "file-card-name";
    name.textContent = msg.fileName || "Document";

    const meta = document.createElement("span");
    meta.className = "file-card-meta";
    meta.textContent = `${formatFileSize(msg.fileSize)} · Download`;

    info.appendChild(name);
    info.appendChild(meta);
    link.appendChild(icon);
    link.appendChild(info);
    return link;
}

function renderMessages({ preserveScroll = false } = {}) {
    const prevScrollTop = messagesContainer.scrollTop;
    messagesContainer.innerHTML = "";

    const active = getActiveConversation();
    if (!active) {
        const empty = document.createElement("div");
        empty.className = "empty-messages";
        empty.textContent = "Welcome to Vynk! Select a conversation or click + to start a private or group chat.";
        messagesContainer.appendChild(empty);
        return;
    }

    const messages = messagesByConversation[active.conversationId] || [];
    if (messages.length === 0) {
        const empty = document.createElement("div");
        empty.className = "empty-messages";
        empty.textContent = `No messages in ${getConversationTitle(active)} yet. Say hello or share a file!`;
        messagesContainer.appendChild(empty);
        return;
    }

    const otherMaxReadId = Number(active.otherMaxReadId) || 0;

    messages.forEach(msg => {
        const isSent = Number(msg.senderId) === Number(currentUser.id);
        const wrapper = document.createElement("div");
        wrapper.className = `message-wrapper ${isSent ? "sent" : "received"}`;
        wrapper.dataset.messageId = String(msg.id);

        const bubbleRow = document.createElement("div");
        bubbleRow.className = "message-bubble-row";

        const messageDiv = document.createElement("div");
        messageDiv.classList.add("message", isSent ? "sent" : "received");
        if (msg.isDeleted) {
            messageDiv.classList.add("deleted");
        }
        if (msg.messageType === "call") {
            messageDiv.classList.add("call-event");
            if ((msg.text || "").toLowerCase().includes("missed") || (msg.text || "").toLowerCase().includes("declined")) {
                messageDiv.classList.add("missed");
            }
        }

        if (active.isGroup && !isSent && msg.senderUsername && !msg.isDeleted) {
            const senderLabel = document.createElement("div");
            senderLabel.className = "message-sender";
            senderLabel.textContent = msg.senderUsername;
            messageDiv.appendChild(senderLabel);
        }

        if (msg.isDeleted) {
            const deletedText = document.createElement("p");
            deletedText.textContent = "🚫 This message was deleted";
            messageDiv.appendChild(deletedText);
        } else if (msg.messageType === "call") {
            const callLabel = document.createElement("div");
            callLabel.className = "call-event-label";
            const lowerText = (msg.text || "").toLowerCase();
            const icon = lowerText.includes("missed") || lowerText.includes("declined")
                ? "📵"
                : (lowerText.includes("video") ? "📹" : "📞");
            callLabel.textContent = `${icon} ${msg.text || "Call"}`;
            messageDiv.appendChild(callLabel);
        } else if (editingMessageId === msg.id) {
            const editForm = document.createElement("form");
            editForm.className = "message-edit-form";

            const editInput = document.createElement("input");
            editInput.type = "text";
            editInput.maxLength = MAX_MESSAGE_LENGTH;
            editInput.value = msg.text || "";

            const btnRow = document.createElement("div");
            btnRow.className = "message-edit-buttons";

            const cancelBtn = document.createElement("button");
            cancelBtn.type = "button";
            cancelBtn.className = "edit-cancel-btn";
            cancelBtn.textContent = "Cancel";
            cancelBtn.addEventListener("click", () => {
                editingMessageId = null;
                renderMessages({ preserveScroll: true });
            });

            const saveBtn = document.createElement("button");
            saveBtn.type = "submit";
            saveBtn.className = "edit-save-btn";
            saveBtn.textContent = "Save";

            btnRow.appendChild(cancelBtn);
            btnRow.appendChild(saveBtn);
            editForm.appendChild(editInput);
            editForm.appendChild(btnRow);

            editForm.addEventListener("submit", (event) => {
                event.preventDefault();
                submitMessageEdit(msg.id, editInput.value);
            });

            editInput.addEventListener("keydown", (event) => {
                if (event.key === "Escape") {
                    editingMessageId = null;
                    renderMessages({ preserveScroll: true });
                }
            });

            messageDiv.appendChild(editForm);
            queueMicrotask(() => editInput.focus());
        } else {
            const mediaElement = renderMessageAttachment(msg);
            if (mediaElement) {
                messageDiv.appendChild(mediaElement);
            }

            if (msg.text) {
                const messageText = document.createElement("p");
                messageText.textContent = msg.text;
                messageDiv.appendChild(messageText);
            }
        }

        const footer = document.createElement("div");
        footer.className = "message-footer";

        if (msg.isEncrypted && !msg.isDeleted) {
            const lockTag = document.createElement("span");
            lockTag.className = "message-lock-tag";
            lockTag.title = "End-to-end encrypted";
            lockTag.textContent = "🔒";
            footer.appendChild(lockTag);
        }

        if (msg.editedAt && !msg.isDeleted) {
            const editedTag = document.createElement("span");
            editedTag.className = "message-edited-tag";
            editedTag.textContent = "Edited";
            footer.appendChild(editedTag);
        }

        const messageTime = document.createElement("span");
        messageTime.className = "message-time";
        messageTime.textContent = msg.time;
        footer.appendChild(messageTime);

        if (isSent && !msg.isDeleted) {
            const receipt = document.createElement("span");
            const isSeen = Number(msg.id) <= otherMaxReadId;
            receipt.className = `read-receipt ${isSeen ? "seen" : ""}`;
            receipt.title = isSeen ? "Read" : "Sent";
            receipt.textContent = isSeen ? "✓✓" : "✓";
            footer.appendChild(receipt);
        }

        messageDiv.appendChild(footer);
        bubbleRow.appendChild(messageDiv);

        if (editingMessageId !== msg.id) {
            const actions = document.createElement("div");
            actions.className = "message-hover-actions";

            if (!msg.isDeleted) {
                const reactBtn = document.createElement("button");
                reactBtn.type = "button";
                reactBtn.className = "msg-action-btn";
                reactBtn.title = "React";
                reactBtn.textContent = "😊";
                reactBtn.addEventListener("click", (event) => {
                    event.stopPropagation();
                    openReactionPickerMessageId = openReactionPickerMessageId === msg.id ? null : msg.id;
                    renderMessages({ preserveScroll: true });
                });
                actions.appendChild(reactBtn);

                if (isSent && msg.messageType === "text") {
                    const editBtn = document.createElement("button");
                    editBtn.type = "button";
                    editBtn.className = "msg-action-btn";
                    editBtn.title = "Edit message";
                    editBtn.textContent = "✏️";
                    editBtn.addEventListener("click", () => {
                        openReactionPickerMessageId = null;
                        editingMessageId = msg.id;
                        renderMessages({ preserveScroll: true });
                    });
                    actions.appendChild(editBtn);
                }
            }

            const deleteBtn = document.createElement("button");
            deleteBtn.type = "button";
            deleteBtn.className = "msg-action-btn";
            deleteBtn.title = "Delete message";
            deleteBtn.textContent = "🗑️";
            deleteBtn.addEventListener("click", (event) => {
                event.stopPropagation();
                openReactionPickerMessageId = null;
                openDeleteMessageModal(msg);
            });
            actions.appendChild(deleteBtn);

            bubbleRow.appendChild(actions);
        }

        wrapper.appendChild(bubbleRow);

        if (openReactionPickerMessageId === msg.id && !msg.isDeleted) {
            const picker = document.createElement("div");
            picker.className = "reaction-picker";
            REACTION_EMOJIS.forEach(emoji => {
                const emojiBtn = document.createElement("button");
                emojiBtn.type = "button";
                emojiBtn.textContent = emoji;
                emojiBtn.addEventListener("click", () => {
                    openReactionPickerMessageId = null;
                    toggleMessageReaction(msg.id, emoji);
                });
                picker.appendChild(emojiBtn);
            });
            wrapper.appendChild(picker);
        }

        const reactions = Array.isArray(msg.reactions) ? msg.reactions : [];
        if (reactions.length > 0 && !msg.isDeleted) {
            const reactionsRow = document.createElement("div");
            reactionsRow.className = "message-reactions";
            reactions.forEach(r => {
                const userIds = Array.isArray(r.userIds) ? r.userIds : [];
                const reactedByMe = userIds.some(id => Number(id) === Number(currentUser.id));

                const chip = document.createElement("button");
                chip.type = "button";
                chip.className = `reaction-chip ${reactedByMe ? "reacted" : ""}`;
                chip.textContent = `${r.emoji} ${r.count}`;
                chip.addEventListener("click", () => toggleMessageReaction(msg.id, r.emoji));
                reactionsRow.appendChild(chip);
            });
            wrapper.appendChild(reactionsRow);
        }

        messagesContainer.appendChild(wrapper);
    });

    if (preserveScroll) {
        messagesContainer.scrollTop = prevScrollTop;
    } else {
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }
}

async function markConversationAsRead(conversationId) {
    if (!conversationId || !authToken || document.hidden) return;
    try {
        await apiRequest(`/api/conversations/${conversationId}/read`, { method: "POST" });
    } catch {
        // Non-critical read-receipt error
    }
}

async function loadConversations() {
    try {
        const data = await apiRequest("/api/conversations");
        conversations = data.conversations || [];
        await decryptSidebarPreviews(conversations);

        conversations.forEach(conv => {
            (conv.members || []).forEach(member => {
                if (member.online) {
                    onlineUserIds.add(Number(member.id));
                }
            });
        });

        const activePool = conversations.filter(c => !c.isArchived);
        if (activeConversationId && conversations.some(c => c.conversationId === activeConversationId)) {
            await selectConversation(activeConversationId, false);
        } else if (activePool.length > 0) {
            await selectConversation(activePool[0].conversationId, false);
        } else {
            activeConversationId = null;
            renderSidebarList();
            updateChatHeader();
            renderMessages();
        }
    } catch (err) {
        if (err.status === 401) {
            clearSession();
            return;
        }
        showToast(err.message);
    }
}

async function loadContacts() {
    try {
        const data = await apiRequest("/api/users");
        contactsCache = data.users || [];
        contactsCache.forEach(user => {
            if (user.online) {
                onlineUserIds.add(Number(user.id));
            }
        });
    } catch (err) {
        showToast(err.message);
    }
}

async function loadStatuses() {
    try {
        const data = await apiRequest("/api/statuses");
        statusesCache = data.statuses || [];
        if (currentNavTab === "status") {
            renderSidebarList();
        }
    } catch (err) {
        showToast(err.message);
    }
}

async function selectConversation(conversationId, openMobileView = true) {
    if (activeConversationId && activeConversationId !== conversationId) {
        stopTypingSignal();
        closeMessageSearch();
        aiAssistOutput.innerHTML = "";
        aiAssistOutput.classList.add("hidden");
        editingMessageId = null;
        openReactionPickerMessageId = null;
    }

    activeConversationId = conversationId;
    unreadCounts[conversationId] = 0;
    updateDocumentTitleBadge();

    renderSidebarList();
    updateChatHeader();

    if (openMobileView) {
        appContainer.classList.add("chat-open");
    }

    try {
        const data = await apiRequest(`/api/conversations/${conversationId}/messages`);
        const conv = conversations.find(c => c.conversationId === conversationId);
        const list = data.messages || [];
        await decryptMessagesList(list, conv);
        messagesByConversation[conversationId] = list;
        if (conv && list.length > 0 && list.at(-1).isEncrypted && list.at(-1).text) {
            conv.lastMessage = list.at(-1).text;
            renderSidebarList();
        }
        renderMessages();
        markConversationAsRead(conversationId);
    } catch (err) {
        showToast(err.message || "Failed to load message history.");
    }
}


// =====================================
// 6. STATUS UPDATES (PHASE 7)
// =====================================

function openCreateStatusModal() {
    statusTextInput.value = "";
    statusMediaInput.value = "";
    selectedStatusColor = "#7661e8";
    statusColorSwatches.querySelectorAll(".color-swatch").forEach(btn => {
        btn.classList.toggle("active", btn.dataset.color === selectedStatusColor);
    });
    createStatusModal.classList.remove("hidden");
    statusTextInput.focus();
}

function closeCreateStatusModal() {
    createStatusModal.classList.add("hidden");
}

async function openStatusViewer(statusId) {
    const status = statusesCache.find(s => Number(s.id) === Number(statusId));
    if (!status) return;

    activeViewingStatusId = status.id;
    const isMine = Number(status.userId) === Number(currentUser.id);

    viewStatusAuthor.textContent = isMine ? "My Status" : status.username;
    viewStatusTime.textContent = status.time;
    deleteStatusBtn.classList.toggle("hidden", !isMine);

    statusViewerBody.innerHTML = "";
    statusViewerBody.style.background = status.mediaType === "text" ? (status.backgroundColor || "#7661e8") : "#12121f";

    if (status.mediaType === "image" && status.mediaUrl) {
        const img = document.createElement("img");
        img.src = status.mediaUrl;
        img.alt = "Status image";
        statusViewerBody.appendChild(img);
    } else if (status.mediaType === "video" && status.mediaUrl) {
        const video = document.createElement("video");
        video.src = status.mediaUrl;
        video.controls = true;
        video.autoplay = true;
        statusViewerBody.appendChild(video);
    }

    if (status.content) {
        const p = document.createElement("p");
        p.textContent = status.content;
        statusViewerBody.appendChild(p);
    }

    statusViewerFooter.textContent = isMine
        ? `👁️ ${status.viewCount} view${status.viewCount === 1 ? "" : "s"}`
        : "Expires in 24 hours";

    viewStatusModal.classList.remove("hidden");

    if (!isMine && !status.viewedByMe) {
        try {
            await apiRequest(`/api/statuses/${status.id}/view`, { method: "POST" });
            status.viewedByMe = true;
            if (currentNavTab === "status") {
                renderSidebarList();
            }
        } catch {
            // Ignore non-critical view recording errors
        }
    }
}

function closeStatusViewer() {
    activeViewingStatusId = null;
    statusViewerBody.innerHTML = "";
    viewStatusModal.classList.add("hidden");
}


// =====================================
// 7. REACTIONS, EDIT, DELETE & SEARCH (PHASE 6)
// =====================================

async function submitMessageEdit(messageId, rawText) {
    const text = rawText.trim();
    if (!text) {
        showToast("Edited message cannot be empty.");
        return;
    }

    const active = getActiveConversation();
    const list = messagesByConversation[activeConversationId] || [];
    const target = list.find(m => Number(m.id) === Number(messageId));
    const shouldEncrypt = Boolean(target?.isEncrypted || (active && isConversationE2eeReady(active)));

    try {
        let bodyPayload = { text };
        if (shouldEncrypt && active) {
            const encrypted = await encryptTextForConversation(active, text);
            if (encrypted) {
                bodyPayload = encrypted;
            }
        }
        const updatedRes = await apiRequest(`/api/messages/${messageId}`, {
            method: "PATCH",
            body: JSON.stringify(bodyPayload)
        });
        if ((!socket || !socket.connected) && target && updatedRes?.message) {
            target.text = text;
            target.isEncrypted = Boolean(updatedRes.message.isEncrypted);
            target.encryptedPayload = updatedRes.message.encryptedPayload || null;
            target.editedAt = updatedRes.message.editedAt;
        }
        editingMessageId = null;
        renderMessages({ preserveScroll: true });
    } catch (err) {
        showToast(err.message);
    }
}

let pendingDeleteMessage = null;

function openDeleteMessageModal(msg) {
    if (!msg) return;
    pendingDeleteMessage = msg;
    const canDeleteForEveryone = Number(msg.senderId) === Number(currentUser?.id) && !msg.isDeleted;
    deleteForEveryoneBtn.classList.toggle("hidden", !canDeleteForEveryone);
    deleteModalSubtitle.textContent = canDeleteForEveryone
        ? "Choose whether to remove this message only from your view or for everyone in the chat."
        : "This removes the message only from your chat view. Other participants will still see it.";
    deleteMessageModal.classList.remove("hidden");
}

function closeDeleteMessageModal() {
    pendingDeleteMessage = null;
    deleteMessageModal.classList.add("hidden");
}

function removeHiddenMessageFromState(convId, msgId) {
    const existingList = messagesByConversation[convId] || [];
    const filtered = existingList.filter(m => Number(m.id) !== Number(msgId));
    if (filtered.length !== existingList.length) {
        messagesByConversation[convId] = filtered;
    }

    const conv = conversations.find(c => Number(c.conversationId) === Number(convId));
    if (conv) {
        const last = filtered.at(-1) || null;
        if (!last) {
            conv.lastMessage = "";
            conv.lastIsDeleted = false;
            conv.lastIsEncrypted = false;
            conv.lastMessageType = "text";
            conv.lastFileName = null;
            conv.lastSenderName = "";
            conv.lastMessageAt = null;
        } else {
            conv.lastIsDeleted = Boolean(last.isDeleted);
            conv.lastIsEncrypted = Boolean(last.isEncrypted);
            conv.lastMessageType = last.messageType || "text";
            conv.lastFileName = last.fileName || null;
            conv.lastSenderName = last.senderUsername || "";
            conv.lastMessage = last.isDeleted ? "This message was deleted" : (last.text || "");
            conv.lastMessageAt = last.createdAt || conv.lastMessageAt;
        }
        renderSidebarList();
    }

    if (Number(convId) === Number(activeConversationId)) {
        if (Number(editingMessageId) === Number(msgId)) editingMessageId = null;
        if (Number(openReactionPickerMessageId) === Number(msgId)) openReactionPickerMessageId = null;
        renderMessages({ preserveScroll: true });
    }
}

async function deleteMessageById(messageId, scope = "everyone", conversationId = null) {
    try {
        await apiRequest(`/api/messages/${messageId}?scope=${encodeURIComponent(scope)}`, {
            method: "DELETE"
        });
        if (scope === "me" && conversationId) {
            removeHiddenMessageFromState(Number(conversationId), Number(messageId));
        } else if ((!socket || !socket.connected) && scope === "everyone") {
            const convId = Number(conversationId || activeConversationId);
            const list = messagesByConversation[convId] || [];
            const target = list.find(m => Number(m.id) === Number(messageId));
            if (target) {
                target.isDeleted = true;
                target.text = "";
                target.fileUrl = null;
                target.fileName = null;
                target.reactions = [];
            }
            renderMessages({ preserveScroll: true });
        }
    } catch (err) {
        showToast(err.message);
    }
}

async function toggleMessageReaction(messageId, emoji) {
    try {
        const res = await apiRequest(`/api/messages/${messageId}/reactions`, {
            method: "POST",
            body: JSON.stringify({ emoji })
        });
        if ((!socket || !socket.connected) && activeConversationId && res?.reactions) {
            const list = messagesByConversation[activeConversationId] || [];
            const target = list.find(m => Number(m.id) === Number(messageId));
            if (target) {
                target.reactions = res.reactions;
                renderMessages({ preserveScroll: true });
            }
        }
    } catch (err) {
        showToast(err.message);
    }
}

function openMessageSearch() {
    if (!activeConversationId) {
        appContainer.classList.remove("chat-open");
        searchInput.focus();
        return;
    }
    messageSearchBar.classList.remove("hidden");
    messageSearchInput.focus();
}

function closeMessageSearch() {
    messageSearchBar.classList.add("hidden");
    messageSearchInput.value = "";
    messageSearchStatus.textContent = "";
    messageSearchResults.innerHTML = "";
    messageSearchResults.classList.add("hidden");
}

function scrollToAndHighlightMessage(messageId) {
    const wrapper = messagesContainer.querySelector(`[data-message-id="${messageId}"]`);
    if (!wrapper) {
        showToast("Message is outside the recent loaded history.");
        return;
    }
    const bubble = wrapper.querySelector(".message");
    wrapper.scrollIntoView({ behavior: "smooth", block: "center" });
    if (bubble) {
        bubble.classList.add("highlight");
        setTimeout(() => bubble.classList.remove("highlight"), 1600);
    }
}

async function runMessageSearch(queryText) {
    if (!activeConversationId) return;
    const trimmed = queryText.trim();

    if (!trimmed) {
        messageSearchStatus.textContent = "";
        messageSearchResults.innerHTML = "";
        messageSearchResults.classList.add("hidden");
        return;
    }

    try {
        const data = await apiRequest(
            `/api/conversations/${activeConversationId}/messages/search?q=${encodeURIComponent(trimmed)}`
        );
        const serverResults = data.results || [];
        const needle = trimmed.toLowerCase();
        const localEncryptedMatches = (messagesByConversation[activeConversationId] || [])
            .filter(m => !m.isDeleted && m.isEncrypted && (m.text || "").toLowerCase().includes(needle))
            .map(m => ({
                id: m.id,
                senderUsername: m.senderUsername,
                text: m.text,
                fileName: m.fileName,
                time: m.time
            }));

        const seenIds = new Set(localEncryptedMatches.map(r => r.id));
        const results = [
            ...localEncryptedMatches.reverse(),
            ...serverResults.filter(r => !seenIds.has(r.id))
        ];

        messageSearchStatus.textContent = `${results.length} match${results.length === 1 ? "" : "es"}`;
        messageSearchResults.innerHTML = "";

        if (results.length === 0) {
            messageSearchResults.classList.add("hidden");
            return;
        }

        results.forEach(item => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "search-result-item";

            const textSpan = document.createElement("span");
            textSpan.className = "search-result-text";
            textSpan.textContent = `${item.senderUsername}: ${item.text || item.fileName || "Attachment"}`;

            const metaSpan = document.createElement("span");
            metaSpan.className = "search-result-meta";
            metaSpan.textContent = item.time;

            btn.appendChild(textSpan);
            btn.appendChild(metaSpan);

            btn.addEventListener("click", () => {
                scrollToAndHighlightMessage(item.id);
            });
            messageSearchResults.appendChild(btn);
        });

        messageSearchResults.classList.remove("hidden");
    } catch (err) {
        showToast(err.message);
    }
}


// =====================================
// 8. SOCKET.IO & SERVERLESS SYNC
// =====================================

function stopServerlessSync() {
    if (serverlessPollTimer) {
        clearInterval(serverlessPollTimer);
        serverlessPollTimer = null;
    }
}

async function pollServerlessUpdates() {
    if (!authToken || document.hidden || !isServerlessRuntime || isServerlessPolling) return;
    isServerlessPolling = true;
    try {
        const convData = await apiRequest("/api/conversations");
        conversations = convData.conversations || [];
        await decryptSidebarPreviews(conversations);
        if (activeConversationId && conversations.some(c => c.conversationId === activeConversationId)) {
            const msgData = await apiRequest(`/api/conversations/${activeConversationId}/messages`);
            const conv = conversations.find(c => c.conversationId === activeConversationId);
            const list = msgData.messages || [];
            await decryptMessagesList(list, conv);
            messagesByConversation[activeConversationId] = list;
            if (conv && list.length > 0 && list.at(-1).isEncrypted && list.at(-1).text) {
                conv.lastMessage = list.at(-1).text;
            }
            if (editingMessageId === null && openReactionPickerMessageId === null) {
                renderMessages({ preserveScroll: true });
            }
            updateChatHeader();
        }
        renderSidebarList();
        if (currentNavTab === "status") {
            await loadStatuses();
        }
    } catch {
        // Silent background sync retry
    } finally {
        isServerlessPolling = false;
    }
}

function startServerlessSync() {
    stopServerlessSync();
    isConnected = true;
    setConnectionBanner("HTTP sync active (serverless deployment). Messaging, E2EE & statuses sync automatically.");
    serverlessPollTimer = setInterval(pollServerlessUpdates, 3000);
}

async function probeRuntimeCapabilities() {
    try {
        const response = await fetch("/api/health");
        const data = await response.json().catch(() => ({}));
        isServerlessRuntime = Boolean(data.serverless);
        if (Number.isFinite(Number(data.maxUploadBytes)) && Number(data.maxUploadBytes) > 0) {
            maxUploadBytes = Number(data.maxUploadBytes);
        }
        if (data.status === "misconfigured") {
            const missing = Array.isArray(data.missingEnv) && data.missingEnv.length > 0
                ? data.missingEnv.join(", ")
                : "DATABASE_URL and JWT_SECRET";
            showAuthError(`Server deployment setup incomplete. Configure environment variables: ${missing}.`);
        }
        return data;
    } catch {
        return null;
    }
}

async function handleIncomingMessage(msg) {
    if (!msg || !msg.conversationId) return;

    const convId = Number(msg.conversationId);
    let conv = conversations.find(c => c.conversationId === convId);

    if (!conv) {
        await loadConversations();
        conv = conversations.find(c => c.conversationId === convId);
    }

    await decryptMessageRecord(msg, conv);

    const existingConvIndex = conversations.findIndex(c => c.conversationId === convId);
    if (existingConvIndex !== -1) {
        const targetConv = conversations[existingConvIndex];
        targetConv.lastMessage = msg.text || "";
        targetConv.lastIsEncrypted = Boolean(msg.isEncrypted);
        targetConv.lastMessageType = msg.messageType || "text";
        targetConv.lastFileName = msg.fileName || null;
        targetConv.lastIsDeleted = Boolean(msg.isDeleted);
        targetConv.lastSenderName = msg.senderUsername;
        targetConv.lastMessageTime = msg.time;
        conversations.splice(existingConvIndex, 1);
        conversations.unshift(targetConv);
    }

    if (!messagesByConversation[convId]) {
        messagesByConversation[convId] = [];
    }

    if (!messagesByConversation[convId].some(existing => existing.id === msg.id)) {
        messagesByConversation[convId].push(msg);
    }

    const isFromMe = Number(msg.senderId) === Number(currentUser.id);
    if (!isFromMe && typingByConversation.has(convId)) {
        typingByConversation.get(convId).delete(Number(msg.senderId));
    }

    if (convId === activeConversationId) {
        renderMessages();
        updateChatHeader();
        if (!isFromMe && !document.hidden) {
            markConversationAsRead(convId);
        }
    } else if (!isFromMe) {
        unreadCounts[convId] = (unreadCounts[convId] || 0) + 1;
        updateDocumentTitleBadge();
    }

    if (!isFromMe) {
        const title = conv?.isGroup
            ? `${msg.senderUsername} in ${getConversationTitle(conv)}`
            : msg.senderUsername;
        const preview = msg.text || getPreviewFallback(msg.messageType, msg.fileName);
        triggerIncomingNotification(title, preview, convId);
    }

    renderSidebarList();
}

async function connectSocket() {
    await probeRuntimeCapabilities();

    if (isServerlessRuntime || typeof io === "undefined") {
        startServerlessSync();
        return;
    }

    stopServerlessSync();
    if (socket) {
        socket.disconnect();
    }

    socket = io({
        auth: {
            token: authToken
        }
    });

    socket.on("connect", () => {
        isConnected = true;
        setConnectionBanner("");
    });

    socket.on("disconnect", () => {
        isConnected = false;
        onlineUserIds.clear();
        typingByConversation.clear();
        renderSidebarList();
        updateChatHeader();
        setConnectionBanner("Disconnected from server. Trying to reconnect...");
    });

    socket.on("connect_error", (err) => {
        isConnected = false;
        if (err.message && /(auth|invalid|expired|signed out|invalidated|verification)/i.test(err.message)) {
            clearSession();
            showAuthError(err.message.includes("verification") ? err.message : "Your session expired. Please sign in again.");
            return;
        }
        setConnectionBanner("Unable to reach server. Make sure the server is running.");
    });

    socket.on("presence_update", (payload) => {
        const ids = Array.isArray(payload?.onlineUserIds) ? payload.onlineUserIds : [];
        onlineUserIds = new Set(ids.map(Number));
        renderSidebarList();
        updateChatHeader();
    });

    socket.on("conversation_updated", async (payload) => {
        if (payload?.conversationId) {
            const targetId = Number(payload.conversationId);
            for (const cacheKey of Array.from(groupRoomKeyCache.keys())) {
                if (cacheKey.startsWith(`${targetId}:`)) {
                    groupRoomKeyCache.delete(cacheKey);
                }
            }
            conversationKeyHistoryCache.delete(targetId);
        }
        await loadConversations();
    });

    socket.on("status_updated", async () => {
        if (currentNavTab === "status") {
            await loadStatuses();
        }
    });

    socket.on("messages_read", (payload) => {
        const convId = Number(payload?.conversationId);
        const lastReadId = Number(payload?.lastReadMessageId) || 0;
        const conv = conversations.find(c => c.conversationId === convId);
        if (conv && lastReadId > (conv.otherMaxReadId || 0)) {
            conv.otherMaxReadId = lastReadId;
            if (convId === activeConversationId) {
                renderMessages({ preserveScroll: true });
            }
        }
    });

    socket.on("user_typing", (payload) => {
        const convId = Number(payload?.conversationId);
        const userId = Number(payload?.userId);
        const username = payload?.username || "Someone";
        if (!convId || !userId) return;

        if (!typingByConversation.has(convId)) {
            typingByConversation.set(convId, new Map());
        }
        const map = typingByConversation.get(convId);

        if (payload.isTyping) {
            map.set(userId, username);
        } else {
            map.delete(userId);
        }

        renderSidebarList();
        updateChatHeader();
    });

    socket.on("keys_updated", (payload) => {
        const updatedUserId = Number(payload?.userId);
        if (!updatedUserId || !payload?.publicKeyJwk) return;

        conversationKeyHistoryCache.clear();
        conversations.forEach(conv => {
            if (!conv.isGroup && Number(conv.partnerId) === updatedUserId) {
                conv.partnerPublicKeyJwk = payload.publicKeyJwk;
                conv.partnerKeyFingerprint = payload.keyFingerprint || null;
                if (payload.keyVersion) {
                    conv.partnerKeyVersion = Number(payload.keyVersion);
                }
            }
            (conv.members || []).forEach(member => {
                if (Number(member.id) === updatedUserId) {
                    member.publicKeyJwk = payload.publicKeyJwk;
                    member.keyFingerprint = payload.keyFingerprint || null;
                    if (payload.keyVersion) {
                        member.keyVersion = Number(payload.keyVersion);
                    }
                }
            });
        });

        if (activeConversationId) {
            updateChatHeader();
        }
    });

    socket.on("receive_message", handleIncomingMessage);

    socket.on("message_edited", async (payload) => {
        const convId = Number(payload?.conversationId);
        const msgId = Number(payload?.id);
        const conv = conversations.find(c => c.conversationId === convId);
        const list = messagesByConversation[convId] || [];
        const target = list.find(m => Number(m.id) === msgId);

        let displayText = payload.text || "";
        if (payload.isEncrypted && payload.encryptedPayload) {
            const decrypted = await decryptMessageRecord({
                isEncrypted: true,
                encryptedPayload: payload.encryptedPayload,
                isDeleted: false
            }, conv);
            displayText = decrypted.text;
        }

        if (target) {
            target.text = displayText;
            target.isEncrypted = Boolean(payload.isEncrypted);
            target.encryptedPayload = payload.encryptedPayload || null;
            target.editedAt = payload.editedAt;
        }

        if (conv && list.at(-1)?.id === msgId) {
            conv.lastMessage = displayText;
            renderSidebarList();
        }

        if (convId === activeConversationId) {
            if (Number(editingMessageId) === msgId) {
                editingMessageId = null;
            }
            renderMessages({ preserveScroll: true });
        }
    });

    socket.on("message_deleted", (payload) => {
        const convId = Number(payload?.conversationId);
        const msgId = Number(payload?.id);
        const list = messagesByConversation[convId] || [];
        const target = list.find(m => Number(m.id) === msgId);
        if (target) {
            target.isDeleted = true;
            target.text = "";
            target.fileUrl = null;
            target.fileName = null;
            target.reactions = [];
        }

        const conv = conversations.find(c => c.conversationId === convId);
        if (conv && list.at(-1)?.id === msgId) {
            conv.lastIsDeleted = true;
            conv.lastMessage = "This message was deleted";
            renderSidebarList();
        }

        if (convId === activeConversationId) {
            if (editingMessageId === msgId) editingMessageId = null;
            if (openReactionPickerMessageId === msgId) openReactionPickerMessageId = null;
            renderMessages({ preserveScroll: true });
        }
    });

    socket.on("message_hidden", (payload) => {
        const convId = Number(payload?.conversationId);
        const msgId = Number(payload?.id);
        if (!convId || !msgId) return;
        removeHiddenMessageFromState(convId, msgId);
    });

    socket.on("message_reacted", (payload) => {
        const convId = Number(payload?.conversationId);
        const msgId = Number(payload?.messageId);
        const list = messagesByConversation[convId] || [];
        const target = list.find(m => Number(m.id) === msgId);
        if (target) {
            target.reactions = Array.isArray(payload.reactions) ? payload.reactions : [];
            if (convId === activeConversationId) {
                renderMessages({ preserveScroll: true });
            }
        }
    });

    socket.on("incoming_call", (payload) => {
        if (!payload || !payload.offer) return;

        if (activeCall || pendingIncomingCall) {
            socket.emit("call_reject", {
                conversationId: payload.conversationId,
                targetUserId: payload.callerId,
                reason: "busy"
            });
            return;
        }

        pendingIncomingCall = payload;
        incomingCallerAvatar.textContent = (payload.callerUsername || "V").charAt(0).toUpperCase();
        incomingCallerName.textContent = payload.callerUsername || "Incoming Call";
        incomingCallTypeEl.textContent = payload.callType === "video" ? "Incoming video call..." : "Incoming voice call...";
        incomingCallModal.classList.remove("hidden");
        playNotificationChime();
    });

    socket.on("call_answered", async (payload) => {
        if (!peerConnection || !payload?.answer) return;
        try {
            await peerConnection.setRemoteDescription(new RTCSessionDescription(payload.answer));
            await flushPendingIceCandidates();
            callStatusTextEl.textContent = "Connected";
            startCallTimer();
        } catch (err) {
            showToast("Failed to establish call connection.");
            endActiveCall();
        }
    });

    socket.on("call_ice_candidate", async (payload) => {
        if (!payload?.candidate) return;
        const candidate = new RTCIceCandidate(payload.candidate);
        if (peerConnection && peerConnection.remoteDescription) {
            await peerConnection.addIceCandidate(candidate).catch(() => {});
        } else {
            pendingIceCandidates.push(candidate);
        }
    });

    socket.on("call_rejected", (payload) => {
        cleanupCallState();
        const reason = payload?.reason === "busy" ? "User is busy on another call." : "Call was declined.";
        showToast(reason);
    });

    socket.on("call_ended", (payload) => {
        const hadCall = Boolean(activeCall || pendingIncomingCall);
        cleanupCallState();
        if (hadCall) {
            showToast(payload?.reason === "disconnected" ? "Call ended (user disconnected)." : "Call ended.");
        }
    });

    socket.on("missed_calls", (payload) => {
        const calls = Array.isArray(payload?.calls) ? payload.calls : [];
        if (calls.length === 0) return;

        calls.forEach(call => {
            const convId = Number(call.conversationId);
            if (convId && convId !== activeConversationId) {
                unreadCounts[convId] = (unreadCounts[convId] || 0) + 1;
            }
        });

        updateDocumentTitleBadge();
        renderSidebarList();

        const latest = calls[0];
        const callWord = latest.callType === "video" ? "video call" : "voice call";
        const summary = calls.length === 1
            ? `📵 Missed ${callWord} from ${latest.callerUsername} at ${latest.time}`
            : `📵 You have ${calls.length} missed calls (latest from ${latest.callerUsername})`;

        showToast(summary);
        triggerIncomingNotification("Missed Call on Vynk", summary, Number(latest.conversationId));
    });

    socket.on("error_message", (payload) => {
        if (payload?.error) {
            showToast(payload.error);
        }
    });
}


// =====================================
// 8B. WEBRTC VOICE & VIDEO CALLS (PHASE 8)
// =====================================

function startCallTimer() {
    if (callTimerInterval) return;
    callSeconds = 0;
    callTimerEl.textContent = "00:00";
    callTimerInterval = setInterval(() => {
        callSeconds += 1;
        const mins = String(Math.floor(callSeconds / 60)).padStart(2, "0");
        const secs = String(callSeconds % 60).padStart(2, "0");
        callTimerEl.textContent = `${mins}:${secs}`;
    }, 1000);
}

function cleanupCallState() {
    if (offlineCallTimeout) {
        clearTimeout(offlineCallTimeout);
        offlineCallTimeout = null;
    }
    if (callTimerInterval) {
        clearInterval(callTimerInterval);
        callTimerInterval = null;
    }
    callSeconds = 0;
    callTimerEl.textContent = "00:00";

    if (peerConnection) {
        peerConnection.onicecandidate = null;
        peerConnection.ontrack = null;
        peerConnection.onconnectionstatechange = null;
        peerConnection.close();
        peerConnection = null;
    }

    if (localCallStream) {
        localCallStream.getTracks().forEach(track => track.stop());
        localCallStream = null;
    }

    localVideo.srcObject = null;
    remoteVideo.srcObject = null;
    activeCall = null;
    pendingIncomingCall = null;
    pendingIceCandidates = [];
    toggleMicBtn.classList.remove("off");
    toggleCamBtn.classList.remove("off");

    incomingCallModal.classList.add("hidden");
    activeCallModal.classList.add("hidden");
}

async function flushPendingIceCandidates() {
    if (!peerConnection || !peerConnection.remoteDescription) return;
    while (pendingIceCandidates.length > 0) {
        const candidate = pendingIceCandidates.shift();
        await peerConnection.addIceCandidate(candidate).catch(() => {});
    }
}

function createCallPeerConnection(conversationId, targetUserId) {
    const pc = new RTCPeerConnection(ICE_CONFIG);

    pc.onicecandidate = (event) => {
        if (event.candidate && socket && socket.connected) {
            socket.emit("call_ice_candidate", {
                conversationId,
                targetUserId,
                candidate: event.candidate
            });
        }
    };

    pc.ontrack = (event) => {
        if (event.streams && event.streams[0]) {
            remoteVideo.srcObject = event.streams[0];
        }
    };

    pc.onconnectionstatechange = () => {
        if (pc.connectionState === "connected") {
            callStatusTextEl.textContent = "Connected";
            startCallTimer();
        } else if (pc.connectionState === "failed" || pc.connectionState === "closed") {
            endActiveCall();
        }
    };

    return pc;
}

function openCallOverlay(peerName, callType, statusText) {
    callPeerNameEl.textContent = peerName;
    callStatusTextEl.textContent = statusText;
    callAvatarLg.textContent = (peerName || "V").charAt(0).toUpperCase();
    callAudioLabel.textContent = callType === "video" ? "Connecting video..." : "Voice Call";

    const isAudioOnly = callType !== "video";
    callAudioPlaceholder.classList.toggle("hidden", !isAudioOnly);
    localVideo.classList.toggle("hidden", isAudioOnly);
    toggleCamBtn.classList.toggle("hidden", isAudioOnly);

    activeCallModal.classList.remove("hidden");
}

async function startCall(callType) {
    const active = getActiveConversation();
    if (!active || active.isGroup) {
        showToast("Voice and video calls are supported in 1-to-1 private chats.");
        return;
    }

    if (isServerlessRuntime) {
        showToast("Voice & video calls require a WebSocket server (not supported on Vercel serverless).");
        return;
    }

    if (!socket || !isConnected) {
        showToast("Not connected to server.");
        return;
    }

    if (activeCall) {
        showToast("You are already in a call.");
        return;
    }

    const partnerOnline = isUserOnline(active.partnerId);

    try {
        let offer = null;
        const canUseMedia = Boolean(
            navigator.mediaDevices &&
            navigator.mediaDevices.getUserMedia &&
            typeof RTCPeerConnection !== "undefined"
        );

        if (canUseMedia) {
            try {
                localCallStream = await navigator.mediaDevices.getUserMedia({
                    audio: true,
                    video: callType === "video"
                });
            } catch (mediaErr) {
                if (partnerOnline) {
                    throw mediaErr;
                }
                localCallStream = null;
            }
        } else if (partnerOnline) {
            showToast("WebRTC calling is not supported in this browser.");
            return;
        }

        activeCall = {
            conversationId: active.conversationId,
            targetUserId: active.partnerId,
            peerName: getConversationTitle(active),
            callType
        };

        if (localCallStream) {
            localVideo.srcObject = localCallStream;
            peerConnection = createCallPeerConnection(active.conversationId, active.partnerId);
            localCallStream.getTracks().forEach(track => peerConnection.addTrack(track, localCallStream));
            offer = await peerConnection.createOffer();
            await peerConnection.setLocalDescription(offer);
        }

        openCallOverlay(
            activeCall.peerName,
            callType,
            partnerOnline ? "Calling..." : "Calling (offline)..."
        );

        socket.emit("call_initiate", {
            conversationId: active.conversationId,
            callType,
            offer
        }, (ack) => {
            if (!ack || !ack.ok) {
                showToast(ack?.error || "Could not place call.");
                cleanupCallState();
                return;
            }

            if (ack.targetOffline) {
                callStatusTextEl.textContent = "User is offline — Missed call recorded";
                offlineCallTimeout = setTimeout(() => {
                    cleanupCallState();
                    showToast(`Missed ${callType === "video" ? "video" : "voice"} call sent to ${activeCall?.peerName || "user"}.`);
                }, 2600);
            }
        });
    } catch (err) {
        cleanupCallState();
        showToast("Camera or microphone access denied/unavailable.");
    }
}

async function acceptIncomingCall() {
    if (!pendingIncomingCall || !socket || !isConnected) {
        cleanupCallState();
        return;
    }

    const callData = pendingIncomingCall;
    pendingIncomingCall = null;
    incomingCallModal.classList.add("hidden");

    try {
        localCallStream = await navigator.mediaDevices.getUserMedia({
            audio: true,
            video: callData.callType === "video"
        });

        activeCall = {
            conversationId: callData.conversationId,
            targetUserId: callData.callerId,
            peerName: callData.callerUsername,
            callType: callData.callType
        };

        localVideo.srcObject = localCallStream;
        openCallOverlay(callData.callerUsername, callData.callType, "Connecting...");

        peerConnection = createCallPeerConnection(callData.conversationId, callData.callerId);
        localCallStream.getTracks().forEach(track => peerConnection.addTrack(track, localCallStream));

        await peerConnection.setRemoteDescription(new RTCSessionDescription(callData.offer));
        await flushPendingIceCandidates();

        const answer = await peerConnection.createAnswer();
        await peerConnection.setLocalDescription(answer);

        socket.emit("call_answer", {
            conversationId: callData.conversationId,
            targetUserId: callData.callerId,
            answer
        });
    } catch (err) {
        socket.emit("call_reject", {
            conversationId: callData.conversationId,
            targetUserId: callData.callerId,
            reason: "media-error"
        });
        cleanupCallState();
        showToast("Could not access microphone/camera to answer call.");
    }
}

function declineIncomingCall() {
    if (pendingIncomingCall && socket && socket.connected) {
        socket.emit("call_reject", {
            conversationId: pendingIncomingCall.conversationId,
            targetUserId: pendingIncomingCall.callerId,
            reason: "declined"
        });
    }
    cleanupCallState();
}

function endActiveCall() {
    if (activeCall && socket && socket.connected) {
        socket.emit("call_end", {
            conversationId: activeCall.conversationId,
            targetUserId: activeCall.targetUserId
        });
    }
    cleanupCallState();
}


// =====================================
// 9. SEND MESSAGE, ATTACHMENTS & VOICE NOTES
// =====================================

function stopTypingSignal() {
    if (typingStopTimer) {
        clearTimeout(typingStopTimer);
        typingStopTimer = null;
    }

    if (isTypingSent && socket && socket.connected && activeConversationId) {
        socket.emit("typing", {
            conversationId: activeConversationId,
            isTyping: false
        });
    }
    isTypingSent = false;
}

function clearStagedAttachment() {
    stagedFile = null;
    fileInput.value = "";
    attachmentPreview.classList.add("hidden");
}

function stageSelectedFile(file) {
    if (!file) return;
    if (file.size > maxUploadBytes) {
        const maxMb = Math.round(maxUploadBytes / (1024 * 1024));
        showToast(`File is too large (maximum ${maxMb} MB).`);
        fileInput.value = "";
        return;
    }

    stagedFile = file;
    attachmentPreviewIcon.textContent = getFileIcon(file.type);
    attachmentPreviewName.textContent = file.name;
    attachmentPreviewSize.textContent = formatFileSize(file.size);
    attachmentPreview.classList.remove("hidden");
    messageInput.focus();
}

async function uploadAttachment(file, caption = "", kind = "file") {
    if (!activeConversationId) {
        showToast("Select a conversation first.");
        return;
    }

    const formData = new FormData();
    formData.append("file", file);
    if (caption) {
        formData.append("caption", caption);
    }
    if (kind) {
        formData.append("kind", kind);
    }

    sendButton.disabled = true;
    try {
        const res = await apiRequest(`/api/conversations/${activeConversationId}/attachments`, {
            method: "POST",
            body: formData
        });
        clearStagedAttachment();
        messageInput.value = "";
        if ((!socket || !socket.connected) && res?.message) {
            await handleIncomingMessage(res.message);
        }
    } catch (err) {
        showToast(err.message || "Failed to upload file.");
    } finally {
        sendButton.disabled = false;
    }
}

async function sendMessage() {
    if (!activeConversationId) {
        showToast("Select or start a conversation first.");
        return;
    }

    const text = messageInput.value.trim();

    if (text.length > MAX_MESSAGE_LENGTH) {
        showToast(`Message is too long (max ${MAX_MESSAGE_LENGTH} characters).`);
        return;
    }

    if (stagedFile) {
        stopTypingSignal();
        await uploadAttachment(stagedFile, text, "file");
        return;
    }

    if (!text) return;

    if (!isConnected && !isServerlessRuntime) {
        showToast("Not connected to server. Please wait.");
        return;
    }

    stopTypingSignal();

    const conversationId = activeConversationId;
    const activeConv = getActiveConversation();
    messageInput.value = "";

    let emitPayload = { conversationId, text };
    try {
        const encrypted = await encryptTextForConversation(activeConv, text);
        if (encrypted) {
            emitPayload = {
                conversationId,
                isEncrypted: true,
                encryptedPayload: encrypted.encryptedPayload
            };
        }
    } catch {
        // Fallback if encryption key setup fails
    }

    if (socket && socket.connected && !isServerlessRuntime) {
        socket.emit("send_message", emitPayload, (ack) => {
            if (!ack || !ack.ok) {
                showToast(ack?.error || "Failed to send message.");
                if (!messageInput.value) {
                    messageInput.value = text;
                }
            }
        });
        return;
    }

    try {
        const res = await apiRequest(`/api/conversations/${conversationId}/messages`, {
            method: "POST",
            body: JSON.stringify(emitPayload)
        });
        if (res?.message) {
            await handleIncomingMessage(res.message);
        }
    } catch (err) {
        showToast(err.message || "Failed to send message.");
        if (!messageInput.value) {
            messageInput.value = text;
        }
    }
}

function formatDuration(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = String(seconds % 60).padStart(2, "0");
    return `${mins}:${secs}`;
}

function cleanupVoiceRecorder() {
    if (recordingTimerInterval) {
        clearInterval(recordingTimerInterval);
        recordingTimerInterval = null;
    }
    if (recordingStream) {
        recordingStream.getTracks().forEach(track => track.stop());
        recordingStream = null;
    }
    mediaRecorder = null;
    recordedChunks = [];
    recordingSeconds = 0;
    voiceRecordBtn.classList.remove("recording");
    voiceRecordingBar.classList.add("hidden");
}

function cancelVoiceRecording() {
    if (mediaRecorder && mediaRecorder.state !== "inactive") {
        mediaRecorder.onstop = null;
        mediaRecorder.stop();
    }
    cleanupVoiceRecorder();
}

async function startVoiceRecording() {
    if (!activeConversationId) {
        showToast("Select a conversation first.");
        return;
    }

    if (mediaRecorder && mediaRecorder.state === "recording") {
        sendVoiceRecording();
        return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === "undefined") {
        showToast("Voice recording is not supported in this browser.");
        return;
    }

    try {
        recordingStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        recordedChunks = [];

        const preferredMime = MediaRecorder.isTypeSupported("audio/webm")
            ? "audio/webm"
            : (MediaRecorder.isTypeSupported("audio/ogg") ? "audio/ogg" : "");

        mediaRecorder = preferredMime
            ? new MediaRecorder(recordingStream, { mimeType: preferredMime })
            : new MediaRecorder(recordingStream);

        mediaRecorder.ondataavailable = (event) => {
            if (event.data && event.data.size > 0) {
                recordedChunks.push(event.data);
            }
        };

        mediaRecorder.start();
        recordingSeconds = 0;
        recordingTimerEl.textContent = "0:00";
        voiceRecordBtn.classList.add("recording");
        voiceRecordingBar.classList.remove("hidden");

        recordingTimerInterval = setInterval(() => {
            recordingSeconds += 1;
            recordingTimerEl.textContent = formatDuration(recordingSeconds);
        }, 1000);
    } catch (err) {
        cleanupVoiceRecorder();
        showToast("Microphone permission denied or unavailable.");
    }
}

function sendVoiceRecording() {
    if (!mediaRecorder || mediaRecorder.state === "inactive") {
        cleanupVoiceRecorder();
        return;
    }

    const mimeType = mediaRecorder.mimeType || "audio/webm";
    const ext = mimeType.includes("ogg") ? "ogg" : "webm";

    mediaRecorder.onstop = async () => {
        const blob = new Blob(recordedChunks, { type: mimeType });
        cleanupVoiceRecorder();

        if (blob.size === 0) {
            showToast("Recorded audio was empty.");
            return;
        }

        const voiceFile = new File([blob], `voice-note-${Date.now()}.${ext}`, {
            type: mimeType
        });
        await uploadAttachment(voiceFile, "", "voice");
    };

    mediaRecorder.stop();
}


// =====================================
// 10. NEW CHAT / GROUP MODAL & GROUP INFO
// =====================================

function switchNewChatMode(mode) {
    modalTabs.forEach(tab => {
        tab.classList.toggle("active", tab.dataset.chatMode === mode);
    });

    if (mode === "group") {
        directChatPanel.classList.add("hidden");
        newGroupForm.classList.remove("hidden");
        groupNameInput.focus();
    } else {
        newGroupForm.classList.add("hidden");
        directChatPanel.classList.remove("hidden");
    }
}

async function openNewChatModal(defaultMode = "direct") {
    newChatUsernameInput.value = "";
    groupNameInput.value = "";
    usersDirectory.innerHTML = "<div class=\"directory-empty\">Loading users...</div>";
    groupMembersDirectory.innerHTML = "<div class=\"directory-empty\">Loading users...</div>";

    switchNewChatMode(defaultMode);
    newChatModal.classList.remove("hidden");

    await loadContacts();

    usersDirectory.innerHTML = "";
    groupMembersDirectory.innerHTML = "";

    if (contactsCache.length === 0) {
        const emptyHtml = "<div class=\"directory-empty\">No other registered users yet. Register a second account in another tab!</div>";
        usersDirectory.innerHTML = emptyHtml;
        groupMembersDirectory.innerHTML = emptyHtml;
        return;
    }

    contactsCache.forEach(user => {
        const online = isUserOnline(user.id) || user.online;

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "directory-user-btn";

        const avatar = document.createElement("div");
        avatar.className = "chat-avatar";
        avatar.textContent = user.username.charAt(0).toUpperCase();

        const nameSpan = document.createElement("span");
        nameSpan.className = "directory-user-name";
        nameSpan.textContent = user.username;

        const statusSpan = document.createElement("span");
        statusSpan.className = `directory-user-status ${online ? "online" : ""}`;
        statusSpan.textContent = online ? "Online" : "Offline";

        btn.appendChild(avatar);
        btn.appendChild(nameSpan);
        btn.appendChild(statusSpan);

        btn.addEventListener("click", () => {
            startConversationWith({ recipientId: user.id });
        });
        usersDirectory.appendChild(btn);

        const label = document.createElement("label");
        label.className = "directory-user-btn";

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.className = "directory-checkbox";
        checkbox.value = String(user.id);

        const gAvatar = document.createElement("div");
        gAvatar.className = "chat-avatar";
        gAvatar.textContent = user.username.charAt(0).toUpperCase();

        const gName = document.createElement("span");
        gName.className = "directory-user-name";
        gName.textContent = user.username;

        const gStatus = document.createElement("span");
        gStatus.className = `directory-user-status ${online ? "online" : ""}`;
        gStatus.textContent = online ? "Online" : "Offline";

        label.appendChild(checkbox);
        label.appendChild(gAvatar);
        label.appendChild(gName);
        label.appendChild(gStatus);
        groupMembersDirectory.appendChild(label);
    });
}

function closeNewChatModal() {
    newChatModal.classList.add("hidden");
}

async function startConversationWith(payload) {
    try {
        const data = await apiRequest("/api/conversations", {
            method: "POST",
            body: JSON.stringify(payload)
        });

        const conv = data.conversation;
        closeNewChatModal();

        const existingIndex = conversations.findIndex(c => c.conversationId === conv.conversationId);
        if (existingIndex === -1) {
            conversations.unshift(conv);
        }

        switchNavTab("chats");
        await selectConversation(conv.conversationId, true);
    } catch (err) {
        showToast(err.message);
    }
}

async function openGroupInfoModal() {
    const active = getActiveConversation();
    if (!active || !active.isGroup) return;

    chatOptionsMenu.classList.add("hidden");
    groupInfoTitle.textContent = getConversationTitle(active);
    groupInfoSubtitle.textContent = "Loading members...";
    groupMembersList.innerHTML = "";
    addMemberInput.value = "";
    addMemberForm.classList.toggle("hidden", active.myRole !== "admin");
    groupInfoModal.classList.remove("hidden");

    try {
        const data = await apiRequest(`/api/conversations/${active.conversationId}/members`);
        renderGroupMembersList(data.members || []);
    } catch (err) {
        groupInfoSubtitle.textContent = "Could not load members.";
        showToast(err.message);
    }
}

function renderGroupMembersList(members) {
    groupInfoSubtitle.textContent = `${members.length} member${members.length === 1 ? "" : "s"} in this group`;
    groupMembersList.innerHTML = "";

    members.forEach(member => {
        const online = isUserOnline(member.id) || member.online;

        const row = document.createElement("div");
        row.className = "directory-member-row";

        const avatar = document.createElement("div");
        avatar.className = "chat-avatar";
        avatar.textContent = member.username.charAt(0).toUpperCase();

        const nameSpan = document.createElement("span");
        nameSpan.className = "directory-user-name";
        nameSpan.textContent = Number(member.id) === Number(currentUser.id)
            ? `${member.username} (You)`
            : member.username;

        row.appendChild(avatar);
        row.appendChild(nameSpan);

        if (member.role === "admin") {
            const roleBadge = document.createElement("span");
            roleBadge.className = "role-badge";
            roleBadge.textContent = "Admin";
            row.appendChild(roleBadge);
        }

        const statusSpan = document.createElement("span");
        statusSpan.className = `directory-user-status ${online ? "online" : ""}`;
        statusSpan.textContent = online ? "Online" : "Offline";
        row.appendChild(statusSpan);

        groupMembersList.appendChild(row);
    });
}

function closeGroupInfoModal() {
    groupInfoModal.classList.add("hidden");
}

function switchNavTab(tabName) {
    currentNavTab = tabName;
    navLinks.forEach(item => {
        item.classList.toggle("active", item.dataset.tab === tabName);
    });
    mobileNavTabs.forEach(item => {
        item.classList.toggle("active", item.dataset.tab === tabName);
    });
    renderSidebarList();
}


// =====================================
// 11. EVENT LISTENERS
// =====================================

let pendingAuthPassword = "";

function openSettingsModal() {
    if (!currentUser || !settingsModal) return;
    settingsUsernameEl.textContent = currentUser.username || "User";
    settingsEmailEl.textContent = currentUser.email || "";
    settingsVerifiedBadge.textContent = currentUser.emailVerified ? "Verified" : "Unverified";
    settingsKeyVersionEl.textContent = identityKeys
        ? `E2EE Key: v${identityKeyring?.activeVersion || 1}`
        : "E2EE Key: Not unlocked on this browser";
    settingsKeyFingerprintEl.textContent = identityKeys?.fingerprint
        || currentUser.keyFingerprint
        || "Not generated yet";
    if (setupDeviceKeyBox) {
        setupDeviceKeyBox.classList.toggle("hidden", Boolean(identityKeys));
        if (setupDeviceKeyForm) setupDeviceKeyForm.reset();
    }
    recoveryKeyDisplay.classList.add("hidden");
    recoveryKeyCode.textContent = "";
    recoveryStatusText.textContent = currentUser.recoveryKeyBundle
        ? "A recovery backup is saved on your account. You can generate a new recovery key anytime or restore old keys below."
        : "No recovery key created yet. Generate one now so you can unlock old messages after a password reset or on new devices.";
    changePasswordForm.reset();
    restoreRecoveryForm.reset();
    settingsModal.classList.remove("hidden");
}

function closeSettingsModal() {
    if (!settingsModal) return;
    settingsModal.classList.add("hidden");
}

function formatRecoveryCode(bytes) {
    const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let raw = "";
    for (let i = 0; i < bytes.length; i += 1) {
        raw += alphabet[bytes[i] % alphabet.length];
    }
    return raw.match(/.{1,4}/g).join("-");
}

authTabs.forEach(tab => {
    tab.addEventListener("click", () => {
        pendingAuthPassword = "";
        switchAuthTab(tab.dataset.mode);
    });
});

forgotPasswordLink.addEventListener("click", () => {
    pendingAuthEmail = loginIdentifierInput.value.includes("@") ? loginIdentifierInput.value.trim().toLowerCase() : "";
    switchAuthTab("forgot");
});

backToLoginFromVerifyBtn.addEventListener("click", () => {
    pendingAuthPassword = "";
    switchAuthTab("login");
});

backToLoginFromForgotBtn.addEventListener("click", () => {
    switchAuthTab("login");
});

backToLoginFromResetBtn.addEventListener("click", () => {
    switchAuthTab("login");
});

loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    showAuthError("");
    showAuthInfo("");

    const identifier = loginIdentifierInput.value.trim();
    const password = loginPasswordInput.value;

    loginSubmitBtn.disabled = true;
    try {
        const data = await apiRequest("/api/auth/login", {
            method: "POST",
            body: JSON.stringify({ identifier, password })
        });
        loginForm.reset();
        await completeSignIn(data.token, data.user, password);
    } catch (err) {
        if (err.status === 403 && err.requiresVerification) {
            pendingAuthEmail = err.email || (identifier.includes("@") ? identifier.toLowerCase() : "");
            pendingAuthPassword = password;
            switchAuthTab("verify", { keepInfo: true });
            showAuthInfo(err.message);
            return;
        }
        showAuthError(err.message);
    } finally {
        loginSubmitBtn.disabled = false;
    }
});

registerForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    showAuthError("");
    showAuthInfo("");

    const username = registerUsernameInput.value.trim();
    const email = registerEmailInput.value.trim().toLowerCase();
    const password = registerPasswordInput.value;

    registerSubmitBtn.disabled = true;
    try {
        let initialKeyPayload = {};
        if (window.crypto?.subtle) {
            const pair = await generateExportableIdentityPair();
            const tempKeyring = {
                activeVersion: 1,
                keys: {
                    "1": {
                        publicJwk: pair.publicJwk,
                        privateJwk: pair.privateJwk,
                        fingerprint: pair.fingerprint
                    }
                }
            };
            const encryptedKeyBundle = await wrapKeyringWithSecret(tempKeyring, password);
            initialKeyPayload = {
                publicKeyJwk: pair.publicJwk,
                encryptedKeyBundle
            };
        }

        const data = await apiRequest("/api/auth/register", {
            method: "POST",
            body: JSON.stringify({
                username,
                email,
                password,
                ...initialKeyPayload
            })
        });
        registerForm.reset();
        pendingAuthEmail = data.email || email;
        pendingAuthPassword = password;
        switchAuthTab("verify", { keepInfo: true });
        showAuthInfo(data.message || "Enter the 6-digit verification code sent to your email.");
        startResendCooldown(60);
    } catch (err) {
        showAuthError(err.message);
    } finally {
        registerSubmitBtn.disabled = false;
    }
});

verifyEmailForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    showAuthError("");
    showAuthInfo("");

    const code = verifyCodeInput.value.trim();
    if (!pendingAuthEmail) {
        showAuthError("Session email missing. Go back to Sign In or Register.");
        return;
    }

    verifySubmitBtn.disabled = true;
    try {
        const data = await apiRequest("/api/auth/verify-email", {
            method: "POST",
            body: JSON.stringify({
                email: pendingAuthEmail,
                code
            })
        });
        const unlockSecret = pendingAuthPassword;
        pendingAuthPassword = "";
        pendingAuthEmail = "";
        verifyEmailForm.reset();
        await completeSignIn(data.token, data.user, unlockSecret);
        showToast(`Email verified! Welcome to Vynk, ${data.user.username}!`);
    } catch (err) {
        showAuthError(err.message);
    } finally {
        verifySubmitBtn.disabled = false;
    }
});

resendCodeBtn.addEventListener("click", async () => {
    if (!pendingAuthEmail || resendCooldownSeconds > 0) return;
    showAuthError("");
    resendCodeBtn.disabled = true;
    try {
        const data = await apiRequest("/api/auth/resend-verification", {
            method: "POST",
            body: JSON.stringify({ email: pendingAuthEmail })
        });
        showAuthInfo(data.message || "A new verification code has been sent.");
        startResendCooldown(60);
    } catch (err) {
        showAuthError(err.message);
        resendCodeBtn.disabled = false;
    }
});

forgotPasswordForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    showAuthError("");
    showAuthInfo("");

    const email = forgotEmailInput.value.trim().toLowerCase();
    forgotSubmitBtn.disabled = true;
    try {
        const data = await apiRequest("/api/auth/forgot-password", {
            method: "POST",
            body: JSON.stringify({ email })
        });
        pendingAuthEmail = email;
        forgotPasswordForm.reset();
        switchAuthTab("reset", { keepInfo: true });
        showAuthInfo(data.message || "Check your email for the 6-digit password reset code.");
    } catch (err) {
        showAuthError(err.message);
    } finally {
        forgotSubmitBtn.disabled = false;
    }
});

resetPasswordForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    showAuthError("");
    showAuthInfo("");

    const email = pendingAuthEmail;
    const code = resetCodeInput.value.trim();
    const newPassword = resetNewPasswordInput.value;

    resetSubmitBtn.disabled = true;
    try {
        const data = await apiRequest("/api/auth/reset-password", {
            method: "POST",
            body: JSON.stringify({ email, code, newPassword })
        });
        resetPasswordForm.reset();
        switchAuthTab("login", { keepInfo: true });
        if (email) {
            loginIdentifierInput.value = email;
        }
        pendingAuthEmail = "";
        showAuthInfo(data.message || "Password reset complete. Sign in with your new password.");
    } catch (err) {
        showAuthError(err.message);
    } finally {
        resetSubmitBtn.disabled = false;
    }
});

if (settingsButton) {
    settingsButton.addEventListener("click", openSettingsModal);
}
if (mobileSettingsButton) {
    mobileSettingsButton.addEventListener("click", openSettingsModal);
}
if (closeSettingsModalBtn) {
    closeSettingsModalBtn.addEventListener("click", closeSettingsModal);
}
if (settingsModal) {
    settingsModal.addEventListener("click", (event) => {
        if (event.target === settingsModal) {
            closeSettingsModal();
        }
    });
}

if (setupDeviceKeyForm) {
    setupDeviceKeyForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        const syncSecret = setupKeyPasswordInput?.value || "";
        setupDeviceKeyBtn.disabled = true;
        try {
            await rotateIdentityKeyPair(syncSecret || null);
            openSettingsModal();
            updateChatHeader();
            await loadConversations();
            showToast(syncSecret
                ? "New E2EE device key activated and backed up for your account!"
                : "New E2EE device key activated on this browser!");
        } catch (err) {
            showToast(err.message || "Failed to activate E2EE key.");
        } finally {
            setupDeviceKeyBtn.disabled = false;
        }
    });
}

if (changePasswordForm) {
    changePasswordForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        const currentPassword = currentPasswordInput.value;
        const newPassword = newPasswordInput.value;

        changePasswordSubmitBtn.disabled = true;
        try {
            let encryptedKeyBundle;
            if (identityKeyring) {
                encryptedKeyBundle = await wrapKeyringWithSecret(identityKeyring, newPassword);
            }
            const data = await apiRequest("/api/auth/change-password", {
                method: "POST",
                body: JSON.stringify({
                    currentPassword,
                    newPassword,
                    ...(encryptedKeyBundle ? { encryptedKeyBundle } : {})
                })
            });
            authToken = data.token;
            currentUser = data.user || currentUser;
            sessionStorage.setItem(TOKEN_STORAGE_KEY, data.token);
            changePasswordForm.reset();
            showToast("Password updated and encryption backup re-sealed.");
        } catch (err) {
            showToast(err.message);
        } finally {
            changePasswordSubmitBtn.disabled = false;
        }
    });
}

if (generateRecoveryBtn) {
    generateRecoveryBtn.addEventListener("click", async () => {
        if (!identityKeyring) {
            showToast("No unlocked identity key to back up yet.");
            return;
        }
        generateRecoveryBtn.disabled = true;
        try {
            const rawBytes = crypto.getRandomValues(new Uint8Array(24));
            const formattedCode = formatRecoveryCode(rawBytes);
            const normalizedCode = formattedCode.replace(/-/g, "");
            const recoveryKeyBundle = await wrapKeyringWithSecret(identityKeyring, normalizedCode);
            await apiRequest("/api/keys/recovery", {
                method: "PUT",
                body: JSON.stringify({ recoveryKeyBundle })
            });
            currentUser.recoveryKeyBundle = recoveryKeyBundle;
            recoveryKeyCode.textContent = formattedCode;
            recoveryKeyDisplay.classList.remove("hidden");
            recoveryStatusText.textContent = "Save this recovery key in a safe place. It will not be shown again once you close Settings.";
            showToast("Recovery key generated and saved.");
        } catch (err) {
            showToast(err.message || "Failed to generate recovery key.");
        } finally {
            generateRecoveryBtn.disabled = false;
        }
    });
}

if (copyRecoveryBtn) {
    copyRecoveryBtn.addEventListener("click", async () => {
        const text = recoveryKeyCode.textContent.trim();
        if (!text) return;
        await navigator.clipboard?.writeText(text).catch(() => {});
        showToast("Recovery key copied to clipboard.");
    });
}

if (restoreRecoveryForm) {
    restoreRecoveryForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        const code = recoveryCodeInput.value.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
        if (!code) {
            showToast("Paste your recovery key first.");
            return;
        }
        if (!currentUser?.recoveryKeyBundle) {
            showToast("No recovery backup exists for this account.");
            return;
        }

        restoreRecoveryBtn.disabled = true;
        try {
            const restoredRaw = await unwrapKeyringWithSecret(currentUser.recoveryKeyBundle, code);
            if (!restoredRaw?.keys) {
                throw new Error("Invalid recovery key.");
            }
            const existingRaw = identityKeyring ? serializeKeyringData(identityKeyring) : { activeVersion: 1, keys: {} };
            const merged = {
                activeVersion: Number(currentUser.keyVersion) || Number(restoredRaw.activeVersion) || 1,
                keys: {
                    ...restoredRaw.keys,
                    ...existingRaw.keys
                }
            };
            identityKeyring = await buildImportedKeyring(merged);
            identityKeys = identityKeyring?.keys?.[String(identityKeyring.activeVersion)] || null;
            if (identityKeyring) {
                persistKeyringToStorage(currentUser.id, identityKeyring);
                derivedKeyCache.clear();
                groupRoomKeyCache.clear();
                conversationKeyHistoryCache.clear();
            }
            restoreRecoveryForm.reset();
            openSettingsModal();
            showToast("E2EE identity keys restored! Refreshing chats...");
            await loadConversations();
            showToast("E2EE identity keys restored!");
        } catch {
            showToast("Recovery key did not match this account.");
        } finally {
            restoreRecoveryBtn.disabled = false;
        }
    });
}

if (logoutAllBtn) {
    logoutAllBtn.addEventListener("click", async () => {
        logoutAllBtn.disabled = true;
        try {
            await apiRequest("/api/auth/logout-all", { method: "POST" });
            clearSession();
            showAuthInfo("Signed out of all devices.");
        } catch (err) {
            showToast(err.message);
        } finally {
            logoutAllBtn.disabled = false;
        }
    });
}

logoutButton.addEventListener("click", clearSession);
mobileLogoutButton.addEventListener("click", clearSession);

notificationsButton.addEventListener("click", async () => {
    if (!notificationsEnabled) {
        notificationsEnabled = true;
        localStorage.setItem(NOTIF_STORAGE_KEY, "true");
        if ("Notification" in window && Notification.permission === "default") {
            await Notification.requestPermission().catch(() => {});
        }
        updateNotificationButtonUI();
        showToast("Notifications enabled.");
        return;
    }

    if ("Notification" in window && Notification.permission === "default") {
        const perm = await Notification.requestPermission().catch(() => "default");
        if (perm === "granted") {
            showToast("Desktop notifications enabled.");
            return;
        }
    }

    notificationsEnabled = false;
    localStorage.setItem(NOTIF_STORAGE_KEY, "false");
    updateNotificationButtonUI();
    showToast("Notifications muted.");
});

document.addEventListener("visibilitychange", () => {
    if (!document.hidden && activeConversationId) {
        unreadCounts[activeConversationId] = 0;
        updateDocumentTitleBadge();
        markConversationAsRead(activeConversationId);
    }
});

sendButton.addEventListener("click", sendMessage);

messageInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        event.preventDefault();
        sendMessage();
    }
});

messageInput.addEventListener("input", () => {
    if (!socket || !socket.connected || !activeConversationId) {
        return;
    }

    const hasText = messageInput.value.trim().length > 0;
    if (hasText && !isTypingSent) {
        isTypingSent = true;
        socket.emit("typing", {
            conversationId: activeConversationId,
            isTyping: true
        });
    }

    if (typingStopTimer) {
        clearTimeout(typingStopTimer);
    }

    if (hasText) {
        typingStopTimer = setTimeout(() => {
            stopTypingSignal();
        }, 1500);
    } else {
        stopTypingSignal();
    }
});

attachmentButton.addEventListener("click", () => {
    if (!activeConversationId) {
        showToast("Select a conversation first.");
        return;
    }
    fileInput.click();
});

fileInput.addEventListener("change", () => {
    const file = fileInput.files?.[0];
    if (file) {
        stageSelectedFile(file);
    }
});

clearAttachmentBtn.addEventListener("click", clearStagedAttachment);

voiceRecordBtn.addEventListener("click", startVoiceRecording);
cancelRecordingBtn.addEventListener("click", cancelVoiceRecording);
sendRecordingBtn.addEventListener("click", sendVoiceRecording);

closeLightboxBtn.addEventListener("click", () => {
    imageLightbox.classList.add("hidden");
    lightboxImage.src = "";
});

imageLightbox.addEventListener("click", (event) => {
    if (event.target === imageLightbox) {
        imageLightbox.classList.add("hidden");
        lightboxImage.src = "";
    }
});

conversationsList.addEventListener("click", (event) => {
    const card = event.target.closest(".conversation");
    if (!card) return;

    if (card.dataset.statusId) {
        openStatusViewer(Number(card.dataset.statusId));
        return;
    }

    if (card.dataset.contactId) {
        startConversationWith({ recipientId: Number(card.dataset.contactId) });
        return;
    }

    const conversationId = Number(card.dataset.conversationId);
    if (conversationId) {
        selectConversation(conversationId, true);
    }
});

searchInput.addEventListener("input", renderSidebarList);

headerSearchButton.addEventListener("click", openMessageSearch);
closeMessageSearchBtn.addEventListener("click", closeMessageSearch);

messageSearchInput.addEventListener("input", () => {
    if (searchDebounceTimer) {
        clearTimeout(searchDebounceTimer);
    }
    searchDebounceTimer = setTimeout(() => {
        runMessageSearch(messageSearchInput.value);
    }, 220);
});

newChatButton.addEventListener("click", () => openNewChatModal("direct"));
closeNewChatModalBtn.addEventListener("click", closeNewChatModal);

modalTabs.forEach(tab => {
    tab.addEventListener("click", () => {
        switchNewChatMode(tab.dataset.chatMode);
    });
});

newChatModal.addEventListener("click", (event) => {
    if (event.target === newChatModal) {
        closeNewChatModal();
    }
});

newChatForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const username = newChatUsernameInput.value.trim();
    if (!username) {
        showToast("Enter a username or email.");
        return;
    }
    startConversationWith({ username });
});

newGroupForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const name = groupNameInput.value.trim();
    const checkedBoxes = groupMembersDirectory.querySelectorAll("input[type='checkbox']:checked");
    const memberIds = Array.from(checkedBoxes).map(box => Number(box.value));

    if (name.length < 2) {
        showToast("Group name must be at least 2 characters.");
        return;
    }

    if (memberIds.length === 0) {
        showToast("Select at least 1 member for the group.");
        return;
    }

    createGroupSubmitBtn.disabled = true;
    try {
        const data = await apiRequest("/api/conversations/group", {
            method: "POST",
            body: JSON.stringify({ name, memberIds })
        });

        const groupConv = data.conversation;
        closeNewChatModal();

        const exists = conversations.some(c => c.conversationId === groupConv.conversationId);
        if (!exists) {
            conversations.unshift(groupConv);
        }

        switchNavTab("chats");
        await selectConversation(groupConv.conversationId, true);
        if (identityKeys) {
            await syncGroupKeyToMembers(groupConv);
        }
        showToast(`Group "${groupConv.title}" created!`);
    } catch (err) {
        showToast(err.message);
    } finally {
        createGroupSubmitBtn.disabled = false;
    }
});

statusColorSwatches.addEventListener("click", (event) => {
    const btn = event.target.closest(".color-swatch");
    if (!btn) return;
    selectedStatusColor = btn.dataset.color || "#7661e8";
    statusColorSwatches.querySelectorAll(".color-swatch").forEach(item => {
        item.classList.toggle("active", item === btn);
    });
});

closeCreateStatusModalBtn.addEventListener("click", closeCreateStatusModal);
createStatusModal.addEventListener("click", (event) => {
    if (event.target === createStatusModal) {
        closeCreateStatusModal();
    }
});

createStatusForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const content = statusTextInput.value.trim();
    const file = statusMediaInput.files?.[0];

    if (!content && !file) {
        showToast("Enter status text or select an image/video.");
        return;
    }

    postStatusSubmitBtn.disabled = true;
    try {
        const formData = new FormData();
        formData.append("content", content);
        formData.append("backgroundColor", selectedStatusColor);
        if (file) {
            formData.append("file", file);
        }

        await apiRequest("/api/statuses", {
            method: "POST",
            body: formData
        });
        closeCreateStatusModal();
        await loadStatuses();
        showToast("Status posted for 24 hours!");
    } catch (err) {
        showToast(err.message);
    } finally {
        postStatusSubmitBtn.disabled = false;
    }
});

closeViewStatusModalBtn.addEventListener("click", closeStatusViewer);
viewStatusModal.addEventListener("click", (event) => {
    if (event.target === viewStatusModal) {
        closeStatusViewer();
    }
});

deleteStatusBtn.addEventListener("click", async () => {
    if (!activeViewingStatusId) return;
    try {
        await apiRequest(`/api/statuses/${activeViewingStatusId}`, { method: "DELETE" });
        closeStatusViewer();
        await loadStatuses();
        showToast("Status deleted.");
    } catch (err) {
        showToast(err.message);
    }
});

headerMoreButton.addEventListener("click", (event) => {
    event.stopPropagation();
    if (!activeConversationId) {
        showToast("Select a conversation first.");
        return;
    }
    chatOptionsMenu.classList.toggle("hidden");
});

document.addEventListener("click", (event) => {
    if (!chatOptionsMenu.classList.contains("hidden") && !event.target.closest(".options-menu-wrapper")) {
        chatOptionsMenu.classList.add("hidden");
    }
    if (openReactionPickerMessageId !== null && !event.target.closest(".message-wrapper")) {
        openReactionPickerMessageId = null;
        renderMessages({ preserveScroll: true });
    }
});

menuGroupInfoBtn.addEventListener("click", openGroupInfoModal);

menuArchiveBtn.addEventListener("click", async () => {
    const active = getActiveConversation();
    chatOptionsMenu.classList.add("hidden");
    if (!active) return;

    const nextArchived = !active.isArchived;
    try {
        await apiRequest(`/api/conversations/${active.conversationId}/archive`, {
            method: "PATCH",
            body: JSON.stringify({ isArchived: nextArchived })
        });
        active.isArchived = nextArchived;
        updateChatHeader();
        renderSidebarList();
        showToast(nextArchived ? "Conversation archived." : "Conversation moved back to Chats.");
    } catch (err) {
        showToast(err.message);
    }
});

closeGroupInfoModalBtn.addEventListener("click", closeGroupInfoModal);
groupInfoModal.addEventListener("click", (event) => {
    if (event.target === groupInfoModal) {
        closeGroupInfoModal();
    }
});

addMemberForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const active = getActiveConversation();
    if (!active || !active.isGroup) return;

    const username = addMemberInput.value.trim();
    if (!username) {
        showToast("Enter a username or email to add.");
        return;
    }

    try {
        const data = await apiRequest(`/api/conversations/${active.conversationId}/members`, {
            method: "POST",
            body: JSON.stringify({ username })
        });
        addMemberInput.value = "";
        active.members = data.members || active.members;
        renderGroupMembersList(active.members);
        updateChatHeader();
        if (identityKeys) {
            await syncGroupKeyToMembers(active);
        }
        showToast("Member added to group.");
    } catch (err) {
        showToast(err.message);
    }
});

leaveGroupBtn.addEventListener("click", async () => {
    const active = getActiveConversation();
    if (!active || !active.isGroup) return;

    try {
        await apiRequest(`/api/conversations/${active.conversationId}/members/me`, {
            method: "DELETE"
        });
        closeGroupInfoModal();
        delete messagesByConversation[active.conversationId];
        activeConversationId = null;
        await loadConversations();
        showToast("You left the group.");
    } catch (err) {
        showToast(err.message);
    }
});

backToChatsButton.addEventListener("click", () => {
    appContainer.classList.remove("chat-open");
});

navLinks.forEach(link => {
    link.addEventListener("click", async (event) => {
        event.preventDefault();
        const tab = link.dataset.tab || "chats";
        if (tab === "contacts") {
            await loadContacts();
        } else if (tab === "status") {
            await loadStatuses();
        }
        switchNavTab(tab);
    });
});

voiceCallBtn.addEventListener("click", () => startCall("audio"));
videoCallBtn.addEventListener("click", () => startCall("video"));
acceptCallBtn.addEventListener("click", acceptIncomingCall);
declineCallBtn.addEventListener("click", declineIncomingCall);
hangupCallBtn.addEventListener("click", endActiveCall);

toggleMicBtn.addEventListener("click", () => {
    if (!localCallStream) return;
    const audioTracks = localCallStream.getAudioTracks();
    const nextEnabled = !audioTracks[0]?.enabled;
    audioTracks.forEach(t => { t.enabled = nextEnabled; });
    toggleMicBtn.classList.toggle("off", !nextEnabled);
});

toggleCamBtn.addEventListener("click", () => {
    if (!localCallStream) return;
    const videoTracks = localCallStream.getVideoTracks();
    const nextEnabled = !videoTracks[0]?.enabled;
    videoTracks.forEach(t => { t.enabled = nextEnabled; });
    toggleCamBtn.classList.toggle("off", !nextEnabled);
});


e2eePill.addEventListener("click", openE2eeModal);
closeE2eeModalBtn.addEventListener("click", () => e2eeModal.classList.add("hidden"));
e2eeModal.addEventListener("click", (event) => {
    if (event.target === e2eeModal) {
        e2eeModal.classList.add("hidden");
    }
});

closeDeleteModalBtn.addEventListener("click", closeDeleteMessageModal);
cancelDeleteBtn.addEventListener("click", closeDeleteMessageModal);
deleteMessageModal.addEventListener("click", (event) => {
    if (event.target === deleteMessageModal) {
        closeDeleteMessageModal();
    }
});
deleteForMeBtn.addEventListener("click", async () => {
    if (!pendingDeleteMessage) return;
    const { id, conversationId } = pendingDeleteMessage;
    closeDeleteMessageModal();
    await deleteMessageById(id, "me", conversationId);
});
deleteForEveryoneBtn.addEventListener("click", async () => {
    if (!pendingDeleteMessage) return;
    const { id, conversationId } = pendingDeleteMessage;
    closeDeleteMessageModal();
    await deleteMessageById(id, "everyone", conversationId);
});

// =====================================
// 11B. AI ASSISTANT (PHASE 10)
// =====================================

function getRecentPlaintextContext() {
    if (!activeConversationId) return [];
    const list = messagesByConversation[activeConversationId] || [];
    return list
        .filter(m => !m.isDeleted && m.text)
        .slice(-15)
        .map(m => ({
            sender: m.senderUsername || "User",
            text: m.text
        }));
}

async function runAiAction(action, tone = "professional") {
    if (!activeConversationId) {
        showToast("Select a conversation first.");
        return;
    }

    aiAssistOutput.classList.remove("hidden");
    aiAssistOutput.textContent = "Thinking...";

    try {
        const result = await apiRequest("/api/ai/assist", {
            method: "POST",
            body: JSON.stringify({
                action,
                tone,
                messages: getRecentPlaintextContext(),
                draft: messageInput.value
            })
        });

        aiProviderBadge.textContent = result.provider === "local-assistant"
            ? "Smart Assist (local)"
            : `Gemini (${result.provider})`;
        aiAssistOutput.innerHTML = "";

        if (action === "smart_replies" && Array.isArray(result.suggestions)) {
            result.suggestions.forEach(text => {
                const chip = document.createElement("button");
                chip.type = "button";
                chip.className = "ai-reply-chip";
                chip.textContent = text;
                chip.addEventListener("click", () => {
                    messageInput.value = text;
                    messageInput.focus();
                });
                aiAssistOutput.appendChild(chip);
            });
            return;
        }

        if (action === "summarize") {
            aiAssistOutput.textContent = result.summary || "No summary available.";
            return;
        }

        if (action === "rewrite" && result.rewritten) {
            messageInput.value = result.rewritten;
            messageInput.focus();
            aiAssistOutput.textContent = `Draft updated (${tone}): ${result.rewritten}`;
        }
    } catch (err) {
        aiAssistOutput.textContent = err.message || "AI request failed.";
    }
}

aiAssistBtn.addEventListener("click", () => {
    const isHidden = aiAssistPanel.classList.toggle("hidden");
    aiAssistBtn.classList.toggle("active", !isHidden);
    if (!isHidden && !aiAssistOutput.textContent) {
        runAiAction("smart_replies");
    }
});

closeAiPanelBtn.addEventListener("click", () => {
    aiAssistPanel.classList.add("hidden");
    aiAssistBtn.classList.remove("active");
});

aiRepliesBtn.addEventListener("click", () => runAiAction("smart_replies"));
aiSummarizeBtn.addEventListener("click", () => runAiAction("summarize"));
aiRewriteProBtn.addEventListener("click", () => runAiAction("rewrite", "professional"));
aiRewriteFriendlyBtn.addEventListener("click", () => runAiAction("rewrite", "friendly"));

mobileNavTabs.forEach(tab => {
    tab.addEventListener("click", async () => {
        const tabName = tab.dataset.tab || "chats";
        if (tabName === "contacts") {
            await loadContacts();
        } else if (tabName === "status") {
            await loadStatuses();
        }
        switchNavTab(tabName);
    });
});

document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;

    chatOptionsMenu.classList.add("hidden");
    if (!newChatModal.classList.contains("hidden")) closeNewChatModal();
    if (!groupInfoModal.classList.contains("hidden")) closeGroupInfoModal();
    if (!createStatusModal.classList.contains("hidden")) closeCreateStatusModal();
    if (!viewStatusModal.classList.contains("hidden")) closeStatusViewer();
    if (!e2eeModal.classList.contains("hidden")) e2eeModal.classList.add("hidden");
    if (!deleteMessageModal.classList.contains("hidden")) closeDeleteMessageModal();
    if (settingsModal && !settingsModal.classList.contains("hidden")) closeSettingsModal();
    if (!imageLightbox.classList.contains("hidden")) {
        imageLightbox.classList.add("hidden");
        lightboxImage.src = "";
    }
    if (!messageSearchBar.classList.contains("hidden")) closeMessageSearch();
    if (!aiAssistPanel.classList.contains("hidden")) {
        aiAssistPanel.classList.add("hidden");
        aiAssistBtn.classList.remove("active");
    }
});

// =====================================
// 12. INITIALIZE APPLICATION
// =====================================

async function bootstrap() {
    if (!authToken) {
        showAuthScreen();
        probeRuntimeCapabilities();
        return;
    }

    try {
        const [, data] = await Promise.all([
            probeRuntimeCapabilities(),
            apiRequest("/api/auth/me")
        ]);
        await completeSignIn(authToken, data.user);
    } catch (err) {
        clearSession();
    }
}

const googleFontsLink = document.getElementById("google-fonts-css");
if (googleFontsLink) {
    googleFontsLink.addEventListener("load", () => {
        googleFontsLink.media = "all";
    });
    if (googleFontsLink.sheet) {
        googleFontsLink.media = "all";
    }
}

bootstrap();
