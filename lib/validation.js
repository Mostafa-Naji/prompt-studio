const MAX_IDEA_LENGTH = 600;

const ALLOWED_LANGUAGES = new Set(["en", "ar"]);
const ALLOWED_ACTIONS = new Set(["generate", "regenerate", "improve"]);

/**
 * Validates and normalizes an incoming /api/generate request body.
 * Returns { ok: true, data } or { ok: false, error }.
 */
export function validateGenerateRequest(body) {
  if (!body || typeof body !== "object") {
    return { ok: false, error: "INVALID_BODY" };
  }

  const idea = typeof body.idea === "string" ? body.idea.trim() : "";
  if (!idea) {
    return { ok: false, error: "EMPTY_IDEA" };
  }
  if (idea.length > MAX_IDEA_LENGTH) {
    return { ok: false, error: "IDEA_TOO_LONG" };
  }

  const language = ALLOWED_LANGUAGES.has(body.language) ? body.language : "en";
  const action = ALLOWED_ACTIONS.has(body.action) ? body.action : "generate";

  const previousPrompt =
    typeof body.previousPrompt === "string"
      ? body.previousPrompt.slice(0, 4000)
      : "";

  const options = sanitizeOptions(body.options);

  return {
    ok: true,
    data: { idea, language, action, previousPrompt, options },
  };
}

function sanitizeOptions(raw) {
  const opts = raw && typeof raw === "object" ? raw : {};
  const pick = (value, allowed, fallback) =>
    typeof value === "string" && allowed.includes(value) ? value : fallback;

  return {
    style: pick(
      opts.style,
      [
        "auto",
        "photorealistic",
        "cinematic",
        "product_photography",
        "portrait",
        "fashion",
        "advertising",
        "anime",
        "3d_render",
        "illustration",
        "fantasy",
        "cyberpunk",
        "minimalist",
        "vintage",
        "architecture",
        "food_photography",
      ],
      "auto"
    ),
    aspectRatio: pick(
      opts.aspectRatio,
      ["auto", "1:1", "16:9", "9:16", "4:5", "3:2"],
      "auto"
    ),
    detailLevel: pick(
      opts.detailLevel,
      ["standard", "detailed", "ultra_detailed"],
      "standard"
    ),
    lighting: pick(
      opts.lighting,
      [
        "auto",
        "natural",
        "studio",
        "golden_hour",
        "soft",
        "dramatic",
        "neon",
        "dark_moody",
      ],
      "auto"
    ),
    camera: pick(
      opts.camera,
      ["auto", "wide_angle", "35mm", "50mm", "85mm", "macro", "telephoto"],
      "auto"
    ),
  };
}

export { MAX_IDEA_LENGTH };
