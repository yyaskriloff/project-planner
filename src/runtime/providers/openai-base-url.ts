const DEFAULT_BASE = 'https://api.openai.com/v1';

/** Normalize an OpenAI-compatible base into a `/v1`-style root (no trailing slash). */
export function openaiV1Root(baseUrl?: string): string {
  let base = (baseUrl ?? DEFAULT_BASE).replace(/\/$/, '');
  if (base.endsWith('/chat/completions')) {
    base = base.slice(0, -'/chat/completions'.length);
  }
  if (!base.endsWith('/v1')) {
    base = `${base}/v1`;
  }
  return base;
}

export function openaiChatCompletionsUrl(baseUrl?: string): string {
  return `${openaiV1Root(baseUrl)}/chat/completions`;
}

export function openaiModelsUrl(baseUrl?: string): string {
  return `${openaiV1Root(baseUrl)}/models`;
}
