import { RuntimeError } from '@/runtime/errors';
import type { ChatMessage, CompletionRequest, CompletionResult } from '@/runtime/types';

const DEFAULT_BASE = 'https://api.anthropic.com';

type AnthropicContentBlock = { type: string; text?: string };
type AnthropicResponse = {
  content?: AnthropicContentBlock[];
  model?: string;
  usage?: { input_tokens?: number; output_tokens?: number };
  error?: { message?: string };
};

export async function completeAnthropic(
  request: CompletionRequest,
): Promise<CompletionResult> {
  const baseUrl = (request.baseUrl ?? DEFAULT_BASE).replace(/\/$/, '');
  const system = request.messages
    .filter((m) => m.role === 'system')
    .map((m) => m.content)
    .join('\n\n');
  const messages = request.messages
    .filter((m) => m.role !== 'system')
    .map((m) => ({ role: m.role as 'user' | 'assistant', content: m.content }));

  let response: Response;
  try {
    response = await fetch(`${baseUrl}/v1/messages`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': request.apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: request.model,
        max_tokens: 4096,
        ...(system ? { system } : {}),
        messages,
      }),
    });
  } catch (cause) {
    throw new RuntimeError('Failed to reach Anthropic API', { cause });
  }

  const raw = await response.text();
  let data: AnthropicResponse;
  try {
    data = JSON.parse(raw) as AnthropicResponse;
  } catch {
    throw new RuntimeError('Anthropic returned non-JSON', {
      status: response.status,
      body: raw,
    });
  }

  if (!response.ok) {
    throw new RuntimeError(data.error?.message ?? `Anthropic error ${response.status}`, {
      status: response.status,
      body: raw,
    });
  }

  const text = (data.content ?? [])
    .filter((block) => block.type === 'text' && typeof block.text === 'string')
    .map((block) => block.text)
    .join('');

  const message: ChatMessage = { role: 'assistant', content: text };
  return {
    message,
    model: data.model ?? request.model,
    usage: {
      inputTokens: data.usage?.input_tokens,
      outputTokens: data.usage?.output_tokens,
    },
  };
}
