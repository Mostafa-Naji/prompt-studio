// A deterministic-ish fake "AI" used only when AI_PROVIDER=mock.
// This lets the entire app (validation, rate limiting, UI states, history,
// error handling) be exercised end-to-end without a real Gemini key —
// useful for local development, demos, and automated checks.

function extractIdea(userInstruction) {
  const match = userInstruction.match(/"([^"]+)"/);
  return match ? match[1] : userInstruction.slice(0, 80);
}

export async function generateWithMock(systemInstruction, userInstruction) {
  // Simulate network latency so the loading UI can be verified.
  await new Promise((resolve) => setTimeout(resolve, 600));

  const idea = extractIdea(userInstruction);
  const isArabic = /natural Arabic\.$/i.test(userInstruction);
  const variant = Math.random().toString(36).slice(2, 6);

  if (isArabic) {
    return `${idea}. تُصوَّر اللقطة بإضاءة سينمائية دافئة تبرز التفاصيل الدقيقة للمشهد، مع تركيب متوازن يوجه العين نحو الفكرة الأساسية. الألوان غنية ومتناغمة، والملمس واقعي وحيوي، والأجواء العامة غامرة واحترافية تشبه لقطة من إنتاج بصري راقٍ. [تنويع ${variant}]`;
  }

  return `${idea}, captured with cinematic, warm lighting that highlights fine detail across the scene. The composition is balanced and guides the eye toward the central subject, with a rich, harmonious color palette and realistic, tactile textures. The overall atmosphere feels immersive and professionally produced, as if from a high-end visual production. [variant ${variant}]`;
}
