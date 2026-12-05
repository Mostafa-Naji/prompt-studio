import { ProviderConfigError, ProviderRequestError } from "./errors";

// Keep the model name in one place and overridable via env, so this file
// doesn't need to change when Google ships a newer model.
const DEFAULT_MODEL = "gemini-2.5-flash";

function getModel() {
  return process.env.GEMINI_MODEL || DEFAULT_MODEL;
}

function getEndpoint(model) {
  return `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
}

export async function generateWithGemini(systemInstruction, userInstruction) {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    // Server-side only log — never sent to the client.
    console.error("[gemini] Missing GEMINI_API_KEY environment variable.");
    throw new ProviderConfigError("GEMINI_API_KEY is not configured.");
  }

  const model = getModel();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 25_000);

  let response;
  try {
    response = await fetch(getEndpoint(model), {
      method: "POST",
      redirect: "error",
      headers: {
        "Content-Type": "application/json",
        // Header-based key instead of query string keeps it out of logs/URLs.
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: systemInstruction }],
        },
        contents: [
          {
            role: "user",
            parts: [{ text: userInstruction }],
          },
        ],
        generationConfig: {
          temperature: 0.9,
          topP: 0.95,
          maxOutputTokens: 700,
        },
      }),
      signal: controller.signal,
    });
  } catch (err) {
    if (err.name === "AbortError") {
      throw new ProviderRequestError("Gemini request timed out.", {
        retryable: true,
      });
    }
    console.error("[gemini] Network request failed.");
    throw new ProviderRequestError("Network error contacting Gemini.", {
      retryable: true,
    });
  } finally {
    clearTimeout(timeout);
  }

  if (response.status === 401 || response.status === 403) {
    console.error("[gemini] Auth error, status:", response.status);
    throw new ProviderConfigError("Gemini API key is invalid or unauthorized.");
  }

  if (response.status === 429) {
    throw new ProviderRequestError("Gemini rate limit / quota exceeded.", {
      status: 429,
      retryable: true,
    });
  }

  if (!response.ok) {
    console.error("[gemini] API error:", response.status);
    throw new ProviderRequestError(`Gemini API error (${response.status}).`, {
      status: response.status,
      retryable: response.status >= 500,
    });
  }

  const data = await response.json();

  const candidate = data?.candidates?.[0];
  const finishReason = candidate?.finishReason;

  if (finishReason === "SAFETY" || finishReason === "PROHIBITED_CONTENT") {
    throw new ProviderRequestError("Content blocked by safety filters.", {
      retryable: false,
    });
  }

  const text = candidate?.content?.parts?.map((p) => p.text || "").join("").trim();

  if (!text) {
    console.error("[gemini] No prompt returned.");
    throw new ProviderRequestError("Empty response from Gemini.", {
      retryable: true,
    });
  }

  return text;
}
