import { NextResponse } from "next/server";
import { validateGenerateRequest } from "../../../lib/validation";
import { checkRateLimit, getClientKey } from "../../../lib/rateLimit";
import {
  buildSystemInstruction,
  buildUserInstruction,
} from "../../../lib/ai/promptBuilder";
import {
  runAIProvider,
  ProviderConfigError,
  ProviderRequestError,
} from "../../../lib/ai/provider";

export const runtime = "nodejs";

// Friendly, non-leaky error messages per language. Real diagnostics only
// ever go to console.error (server logs), never to the response body.
const MESSAGES = {
  en: {
    EMPTY_IDEA: "Please describe your image idea first.",
    IDEA_TOO_LONG: "That's a bit long — please keep it under 600 characters.",
    INVALID_BODY: "Invalid request.",
    RATE_LIMITED:
      "You're generating a bit too quickly. Please wait a moment and try again.",
    CONFIG_ERROR:
      "The AI service isn't configured yet. Please contact the site owner.",
    GENERIC:
      "Prompt generation is temporarily unavailable. Please try again.",
  },
  ar: {
    EMPTY_IDEA: "يرجى وصف فكرة الصورة أولاً.",
    IDEA_TOO_LONG: "النص طويل جدًا — يرجى ألا يتجاوز 600 حرف.",
    INVALID_BODY: "طلب غير صالح.",
    RATE_LIMITED: "أنت تُرسل الطلبات بسرعة كبيرة. يرجى الانتظار قليلاً ثم المحاولة مرة أخرى.",
    CONFIG_ERROR: "لم يتم تهيئة خدمة الذكاء الاصطناعي بعد. يرجى التواصل مع مالك الموقع.",
    GENERIC: "خدمة إنشاء البرومبت غير متاحة مؤقتًا. يرجى المحاولة مرة أخرى.",
  },
};

function msg(language, key) {
  const lang = language === "ar" ? "ar" : "en";
  return MESSAGES[lang][key] || MESSAGES.en[key];
}

export async function POST(request) {
  if (request.headers.get("sec-fetch-site") === "cross-site") {
    return NextResponse.json({ ok: false, error: "Cross-site request denied." }, { status: 403 });
  }
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return NextResponse.json({ ok: false, error: "Expected JSON." }, { status: 415 });
  }
  let body;
  try {
    const reader = request.body.getReader();
    const decoder = new TextDecoder();
    let bytes = 0;
    let raw = "";
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > 32768) {
        await reader.cancel().catch(() => {});
        return NextResponse.json({ ok: false, error: "Request too large." }, { status: 413 });
      }
      raw += decoder.decode(value, { stream: true });
    }
    body = JSON.parse(raw + decoder.decode());
  } catch {
    return NextResponse.json(
      { ok: false, error: msg("en", "INVALID_BODY") },
      { status: 400 }
    );
  }

  const languageForErrors = body?.language === "ar" ? "ar" : "en";

  // --- Rate limiting (defense-in-depth against free-tier abuse) ---
  const clientKey = getClientKey(request);
  const rate = checkRateLimit(clientKey);
  if (!rate.allowed) {
    return NextResponse.json(
      { ok: false, error: msg(languageForErrors, "RATE_LIMITED") },
      {
        status: 429,
        headers: { "Retry-After": String(Math.ceil(rate.retryAfterMs / 1000)) },
      }
    );
  }

  // --- Validation ---
  const validation = validateGenerateRequest(body);
  if (!validation.ok) {
    const key =
      validation.error === "EMPTY_IDEA"
        ? "EMPTY_IDEA"
        : validation.error === "IDEA_TOO_LONG"
        ? "IDEA_TOO_LONG"
        : "INVALID_BODY";
    return NextResponse.json(
      { ok: false, error: msg(languageForErrors, key) },
      { status: 400 }
    );
  }

  const { idea, language, action, previousPrompt, options } = validation.data;

  if ((action === "regenerate" || action === "improve") && !previousPrompt) {
    return NextResponse.json(
      { ok: false, error: msg(language, "INVALID_BODY") },
      { status: 400 }
    );
  }

  const systemInstruction = buildSystemInstruction();
  const userInstruction = buildUserInstruction({
    idea,
    language,
    action,
    previousPrompt,
    options,
  });

  try {
    const prompt = await runAIProvider(systemInstruction, userInstruction);
    return NextResponse.json({ ok: true, prompt });
  } catch (err) {
    if (err instanceof ProviderConfigError) {
      console.error("[api/generate] Config error:", err.message);
      return NextResponse.json(
        { ok: false, error: msg(language, "CONFIG_ERROR") },
        { status: 500 }
      );
    }
    if (err instanceof ProviderRequestError) {
      console.error(
        "[api/generate] Provider error:",
        err.status,
        err.message
      );
      const status = err.status === 429 ? 429 : 502;
      const key = err.status === 429 ? "RATE_LIMITED" : "GENERIC";
      return NextResponse.json(
        { ok: false, error: msg(language, key) },
        { status }
      );
    }

    console.error("[api/generate] Unexpected server error.");
    return NextResponse.json(
      { ok: false, error: msg(language, "GENERIC") },
      { status: 500 }
    );
  }
}
