let GoogleGenAI = null;
try {
    ({ GoogleGenAI } = require("@google/genai"));
} catch {
    GoogleGenAI = null;
}

const GEMINI_MODEL = "gemini-4-hydrogen";

function parseJsonSafe(rawText) {
    if (typeof rawText !== "string") return null;
    const cleaned = rawText.trim().replace(/^```json\s*/i, "").replace(/^```\s*/i, "").replace(/```$/i, "").trim();
    try {
        return JSON.parse(cleaned);
    } catch {
        return null;
    }
}

function buildLocalSmartReplies(messages) {
    const lastIncoming = [...messages].reverse().find(m => m && m.text) || messages.at(-1);
    const text = (lastIncoming?.text || "").toLowerCase();

    if (!text) {
        return ["Hey! How's it going?", "Got a moment to chat?", "Let me know when you're free."];
    }
    if (text.includes("?") || text.includes("how") || text.includes("what") || text.includes("when")) {
        return ["Let me check and get back to you shortly.", "Sounds good — I can do that!", "Can we go over the details in a bit?"];
    }
    if (text.includes("thank") || text.includes("appreciate")) {
        return ["You're very welcome!", "Happy to help anytime.", "Let me know if you need anything else."];
    }
    if (text.includes("call") || text.includes("meet") || text.includes("tomorrow") || text.includes("today")) {
        return ["That timing works for me!", "Give me 10 minutes and I'll be ready.", "Can we push it slightly later?"];
    }
    return ["Got it, thanks for the update!", "Sounds great to me.", "I'll follow up shortly."];
}

function buildLocalSummary(messages) {
    const valid = messages.filter(m => m && m.text && m.text.trim());
    if (valid.length === 0) {
        return "No recent text messages available to summarize.";
    }
    const speakers = Array.from(new Set(valid.map(m => m.sender || "User")));
    const recent = valid.slice(-4).map(m => `- ${m.sender || "User"}: ${m.text.slice(0, 110)}`);
    return [
        `Summary (${valid.length} recent messages across ${speakers.join(", ")}):`,
        ...recent
    ].join("\n");
}

function buildLocalRewrite(draft, tone) {
    const trimmed = draft.trim().replace(/\s+/g, " ");
    if (!trimmed) return "";

    const capitalized = trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
    const punctuated = /[.!?]$/.test(capitalized) ? capitalized : `${capitalized}.`;

    if (tone === "professional") {
        return `Hello, ${punctuated.charAt(0).toLowerCase()}${punctuated.slice(1)} Please let me know your thoughts.`;
    }
    if (tone === "friendly") {
        return `Hey! ${punctuated} 😊`;
    }
    if (tone === "concise") {
        return punctuated.replace(/\b(just|really|actually|basically|very)\b\s*/gi, "");
    }
    return punctuated;
}

async function runGeminiInteraction(promptText) {
    const apiKey = process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim();
    if (!apiKey || !GoogleGenAI) {
        return null;
    }

    const client = new GoogleGenAI({ apiKey });
    const interaction = await client.interactions.create({
        model: GEMINI_MODEL,
        input: promptText,
        store: false
    });
    return interaction?.output_text || null;
}

async function generateAiAssist({ action, messages = [], draft = "", tone = "professional" }) {
    const sanitizedMessages = (Array.isArray(messages) ? messages : [])
        .slice(-15)
        .map(m => ({
            sender: typeof m?.sender === "string" ? m.sender.slice(0, 40) : "User",
            text: typeof m?.text === "string" ? m.text.slice(0, 400) : ""
        }))
        .filter(m => m.text);

    const transcript = sanitizedMessages
        .map(m => `${m.sender}: ${m.text}`)
        .join("\n");

    if (action === "smart_replies") {
        try {
            const output = await runGeminiInteraction(
                `You are Vynk's concise messaging assistant. Given this recent chat transcript, return ONLY a JSON array of 3 short, natural reply suggestions (under 14 words each).\n\nTranscript:\n${transcript || "(empty)"}`
            );
            const parsed = parseJsonSafe(output);
            if (Array.isArray(parsed) && parsed.length > 0) {
                return {
                    provider: GEMINI_MODEL,
                    suggestions: parsed.slice(0, 3).map(String)
                };
            }
        } catch (err) {
            console.warn("Gemini smart_replies fallback:", err.message);
        }

        return {
            provider: "local-assistant",
            suggestions: buildLocalSmartReplies(sanitizedMessages)
        };
    }

    if (action === "summarize") {
        try {
            const output = await runGeminiInteraction(
                `Summarize this chat transcript in 3 concise bullet points focusing on key points and next steps:\n\n${transcript || "(empty)"}`
            );
            if (output && output.trim()) {
                return {
                    provider: GEMINI_MODEL,
                    summary: output.trim()
                };
            }
        } catch (err) {
            console.warn("Gemini summarize fallback:", err.message);
        }

        return {
            provider: "local-assistant",
            summary: buildLocalSummary(sanitizedMessages)
        };
    }

    if (action === "rewrite") {
        const cleanDraft = typeof draft === "string" ? draft.trim().slice(0, 1500) : "";
        if (!cleanDraft) {
            throw new Error("Type a draft message first so Vynk AI can rewrite it.");
        }

        try {
            const output = await runGeminiInteraction(
                `Rewrite the following chat message to be ${tone}. Return ONLY the rewritten message text with no quotes or explanation:\n\n${cleanDraft}`
            );
            if (output && output.trim()) {
                return {
                    provider: GEMINI_MODEL,
                    rewritten: output.trim()
                };
            }
        } catch (err) {
            console.warn("Gemini rewrite fallback:", err.message);
        }

        return {
            provider: "local-assistant",
            rewritten: buildLocalRewrite(cleanDraft, tone)
        };
    }

    throw new Error("Unsupported AI action.");
}

module.exports = {
    generateAiAssist
};
