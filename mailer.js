const nodemailer = require("nodemailer");

function getEmailProviderName() {
    if (process.env.RESEND_API_KEY && process.env.RESEND_API_KEY.trim()) {
        return "resend";
    }
    if (process.env.SMTP_HOST && process.env.SMTP_HOST.trim()) {
        return "smtp";
    }
    return null;
}

function isEmailConfigured() {
    return Boolean(getEmailProviderName());
}

function getFromAddress() {
    return (process.env.EMAIL_FROM || "").trim() || "Vynk Security <noreply@vynk.app>";
}

function escapeHtml(value) {
    return String(value || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

function buildCodeEmailContent({ username, code, purpose, expiresMinutes = 10 }) {
    const isReset = purpose === "password_reset";
    const subject = isReset
        ? "Vynk Password Reset Code"
        : "Verify Your Vynk Email Address";
    const heading = isReset
        ? "Reset your Vynk password"
        : "Verify your email address";
    const intro = isReset
        ? "We received a request to reset your Vynk account password. Enter the 6-digit verification code below to continue:"
        : "Welcome to Vynk! Enter the 6-digit verification code below to activate your account:";

    const safeName = escapeHtml(username || "there");
    const safeCode = escapeHtml(code);

    const text = [
        `Hi ${username || "there"},`,
        "",
        intro,
        "",
        `Verification Code: ${code}`,
        "",
        `This code expires in ${expiresMinutes} minutes.`,
        "Security notice: Do NOT share this code with anyone. Vynk will never ask you for this code.",
        "",
        "If you did not request this, you can safely ignore this email.",
        "— Vynk Security Team"
    ].join("\n");

    const html = `<!DOCTYPE html>
<html lang="en">
<body style="margin:0;padding:24px;background:#f4f5f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#202334;">
  <div style="max-width:480px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e7e7f0;box-shadow:0 8px 24px rgba(32,35,52,0.06);">
    <div style="background:#7661e8;padding:22px 28px;color:#ffffff;">
      <div style="font-size:24px;font-weight:700;letter-spacing:-0.4px;">Vynk<span style="color:#d9d0ff;">.</span></div>
      <div style="font-size:12px;opacity:0.9;margin-top:4px;">Secure Real-Time Messaging</div>
    </div>
    <div style="padding:28px;">
      <h2 style="margin:0 0 12px;font-size:18px;color:#202334;">${heading}</h2>
      <p style="margin:0 0 16px;font-size:14px;line-height:1.55;color:#55586d;">Hi ${safeName},</p>
      <p style="margin:0 0 20px;font-size:14px;line-height:1.55;color:#55586d;">${intro}</p>
      <div style="background:#f5f3ff;border:1px solid #ded8ff;border-radius:12px;padding:18px;text-align:center;margin:0 0 20px;">
        <div style="font-size:32px;font-weight:700;letter-spacing:8px;color:#523fd1;font-family:monospace;">${safeCode}</div>
      </div>
      <p style="margin:0 0 12px;font-size:13px;line-height:1.5;color:#55586d;">
        This code expires in <strong>${expiresMinutes} minutes</strong>.
      </p>
      <div style="background:#fff7ed;border:1px solid #fed7aa;border-radius:10px;padding:12px 14px;font-size:12px;line-height:1.5;color:#9a3412;">
        <strong>Do not share this code with anyone.</strong> Vynk support will never ask you for your verification or reset code.
      </div>
      <p style="margin:20px 0 0;font-size:12px;color:#8b8ea1;">If you did not request this email, you can safely ignore it.</p>
    </div>
  </div>
</body>
</html>`;

    return { subject, text, html };
}

async function sendViaResend({ to, subject, text, html }) {
    const apiKey = process.env.RESEND_API_KEY.trim();
    const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            from: getFromAddress(),
            to: [to],
            subject,
            text,
            html
        })
    });

    if (!response.ok) {
        const errBody = await response.text().catch(() => "");
        throw new Error(`Email provider rejected request (${response.status}): ${errBody.slice(0, 180)}`);
    }
    return response.json().catch(() => ({ ok: true }));
}

let _smtpTransport = null;

function getSmtpTransport() {
    if (_smtpTransport) return _smtpTransport;
    const host = process.env.SMTP_HOST.trim();
    const port = Number(process.env.SMTP_PORT) || 587;
    const secure = process.env.SMTP_SECURE === "true" || port === 465;
    const user = (process.env.SMTP_USER || "").trim();
    const pass = process.env.SMTP_PASS || "";

    const config = {
        host,
        port,
        secure,
        tls: {
            rejectUnauthorized: process.env.SMTP_TLS_REJECT_UNAUTHORIZED !== "false"
        }
    };
    if (user) {
        config.auth = { user, pass };
    }
    _smtpTransport = nodemailer.createTransport(config);
    return _smtpTransport;
}

async function sendVerificationCodeEmail({ to, username, code, purpose, expiresMinutes = 10 }) {
    const provider = getEmailProviderName();
    if (!provider) {
        const err = new Error("Email delivery is not configured. Set RESEND_API_KEY (recommended) or SMTP_HOST.");
        err.status = 503;
        throw err;
    }

    const { subject, text, html } = buildCodeEmailContent({ username, code, purpose, expiresMinutes });

    if (provider === "resend") {
        await sendViaResend({ to, subject, text, html });
        return { provider: "resend" };
    }

    const transport = getSmtpTransport();
    await transport.sendMail({
        from: getFromAddress(),
        to,
        subject,
        text,
        html
    });
    return { provider: "smtp" };
}

module.exports = {
    isEmailConfigured,
    getEmailProviderName,
    sendVerificationCodeEmail
};
