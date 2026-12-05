import { generateWithGemini } from "./gemini";
import { generateWithMock } from "./mockProvider";
import { ProviderConfigError, ProviderRequestError } from "./errors";

// Modular provider registry. To add another AI provider later:
// 1. Create lib/ai/<provider>.js exporting an async generate(systemInstruction, userInstruction) => string
// 2. Register it below.
// 3. Set AI_PROVIDER=<name> in the environment.
const PROVIDERS = {
  gemini: generateWithGemini,
  mock: generateWithMock,
};

export { ProviderConfigError, ProviderRequestError };

function getProviderName() {
  return (process.env.AI_PROVIDER || "gemini").toLowerCase();
}

/**
 * Runs the configured AI provider. Throws ProviderConfigError or
 * ProviderRequestError on failure — callers translate these into safe,
 * user-facing messages. Never leaks provider internals to the caller.
 */
export async function runAIProvider(systemInstruction, userInstruction) {
  const providerName = getProviderName();
  const provider = PROVIDERS[providerName];

  if (!provider) {
    throw new ProviderConfigError(`Unknown AI provider: ${providerName}`);
  }

  return provider(systemInstruction, userInstruction);
}
