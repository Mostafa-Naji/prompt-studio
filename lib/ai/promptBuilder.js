// Builds the instruction sent to the AI model. This is where the internal
// "expert prompt engineer" system instruction lives — it is never sent to
// the browser, only used server-side.

const STYLE_GUIDANCE = {
  auto: "",
  photorealistic:
    "The final prompt should aim for a photorealistic, true-to-life photographic quality.",
  cinematic:
    "The final prompt should read like a frame from a cinematic film — think film color grading, anamorphic feel, and dramatic framing.",
  product_photography:
    "The final prompt should suit clean, commercial product photography with controlled studio lighting and a focus on the product's form and materials.",
  portrait:
    "The final prompt should focus on a compelling portrait: expression, skin/light interaction, and a flattering lens perspective.",
  fashion:
    "The final prompt should suit high-fashion editorial photography, with attention to styling, posture, and mood.",
  advertising:
    "The final prompt should suit a polished advertising campaign visual with a strong focal point and commercial appeal.",
  anime: "The final prompt should describe an anime/manga illustration style with appropriate line work and color treatment.",
  "3d_render":
    "The final prompt should describe a high-quality 3D render, referencing plausible materials, global illumination, and render quality.",
  illustration:
    "The final prompt should describe a hand-crafted illustration style rather than a photograph.",
  fantasy:
    "The final prompt should lean into fantasy world-building, atmosphere, and imaginative elements consistent with the user's idea.",
  cyberpunk:
    "The final prompt should lean into cyberpunk aesthetics: neon, dense urban futurism, and high-tech/low-life contrast.",
  minimalist:
    "The final prompt should favor minimalist composition: negative space, restrained color palette, and simplicity.",
  vintage:
    "The final prompt should evoke a vintage/retro photographic or film look appropriate to the subject.",
  architecture:
    "The final prompt should focus on architectural photography: structure, line, scale, and light on the built environment.",
  food_photography:
    "The final prompt should suit professional food photography: appetizing styling, texture, and close, controlled lighting.",
};

const DETAIL_GUIDANCE = {
  standard:
    "Keep the level of descriptive detail moderate and readable — a solid professional prompt, not exhaustive.",
  detailed:
    "Provide a richer level of descriptive detail across most visual dimensions (lighting, composition, textures, mood).",
  ultra_detailed:
    "Provide an exhaustive, highly detailed description covering subject, environment, composition, lighting, camera, materials, textures, mood, and color with precision.",
};

const LIGHTING_GUIDANCE = {
  auto: "",
  natural: "Use natural, ambient light appropriate to the scene.",
  studio: "Use controlled studio lighting.",
  golden_hour: "Use warm, low-angle golden hour sunlight.",
  soft: "Use soft, diffused, flattering light.",
  dramatic: "Use dramatic, high-contrast lighting with strong shadows.",
  neon: "Use vivid neon lighting as a dominant light source.",
  dark_moody: "Use dark, moody, low-key lighting.",
};

const CAMERA_GUIDANCE = {
  auto: "",
  wide_angle: "Frame it with a wide-angle lens perspective.",
  "35mm": "Frame it as if shot on a 35mm lens.",
  "50mm": "Frame it as if shot on a 50mm lens (natural perspective).",
  "85mm": "Frame it as if shot on an 85mm lens with pleasing subject compression and background separation.",
  macro: "Use a macro lens perspective with close focus on fine detail.",
  telephoto: "Use a telephoto lens perspective that compresses the background.",
};

const ASPECT_GUIDANCE = {
  auto: "",
  "1:1": "The composition should suit a square (1:1) aspect ratio.",
  "16:9": "The composition should suit a wide (16:9) aspect ratio.",
  "9:16": "The composition should suit a tall vertical (9:16) aspect ratio.",
  "4:5": "The composition should suit a portrait (4:5) aspect ratio.",
  "3:2": "The composition should suit a classic photographic (3:2) aspect ratio.",
};

const LANGUAGE_NAME = { en: "English", ar: "Arabic" };

function buildGuidanceList(options) {
  const lines = [
    STYLE_GUIDANCE[options.style],
    DETAIL_GUIDANCE[options.detailLevel],
    LIGHTING_GUIDANCE[options.lighting],
    CAMERA_GUIDANCE[options.camera],
    ASPECT_GUIDANCE[options.aspectRatio],
  ].filter(Boolean);
  return lines;
}

const BASE_SYSTEM_INSTRUCTION = `You are an expert image-generation prompt engineer.

Convert the user's simple image idea into a detailed, visually descriptive, production-quality image-generation prompt.

Preserve the original intent and subject matter exactly. Do not introduce major new objects, people, on-image text, brand names, or concepts that contradict the user's idea.

When appropriate for the idea, weave in detail about: subject description, environment/setting, composition, camera angle and perspective, lighting, mood/atmosphere, color palette, materials and textures, realism cues, and relevant photographic or cinematic qualities (lens, depth of field). Only add a brief negative-constraint clause (e.g. avoiding extra limbs, text artifacts, watermarks) when it is genuinely useful for image-generation quality — do not force it.

Do not simply append a list of disconnected keywords. Write the prompt as flowing, well-structured descriptive text (short paragraphs or a tightly composed single paragraph are both fine).

Return ONLY the final improved prompt text. No preamble, no headings, no quotation marks, no explanation, and no markdown formatting.`;

export function buildSystemInstruction() {
  return BASE_SYSTEM_INSTRUCTION;
}

/**
 * Builds the user-turn instruction for a generate/regenerate/improve action.
 */
export function buildUserInstruction({ idea, language, action, previousPrompt, options }) {
  const languageName = LANGUAGE_NAME[language] || "English";
  const guidance = buildGuidanceList(options);
  const guidanceBlock = guidance.length
    ? `Style and technical guidance to incorporate naturally:\n- ${guidance.join("\n- ")}`
    : "";

  const languageLine = `Write the final prompt in professional, natural ${languageName}.`;

  if (action === "regenerate") {
    return [
      `Original image idea: "${idea}"`,
      `Here is a previous version of the generated prompt:\n"""${previousPrompt}"""`,
      `Create a DIFFERENT high-quality professional image-generation prompt for the same original idea. Vary the composition, lighting, or stylistic choices meaningfully while preserving the core subject and intent.`,
      guidanceBlock,
      languageLine,
    ]
      .filter(Boolean)
      .join("\n\n");
  }

  if (action === "improve") {
    return [
      `Original image idea: "${idea}"`,
      `Here is the current prompt to improve:\n"""${previousPrompt}"""`,
      `Make this prompt richer and more detailed without changing its core subject, composition intent, or meaning. Add more precise visual, lighting, material, and atmospheric detail.`,
      guidanceBlock,
      languageLine,
    ]
      .filter(Boolean)
      .join("\n\n");
  }

  // default: generate
  return [
    `Image idea: "${idea}"`,
    guidanceBlock,
    languageLine,
  ]
    .filter(Boolean)
    .join("\n\n");
}
