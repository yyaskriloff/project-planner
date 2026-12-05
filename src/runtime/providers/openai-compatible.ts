import { RuntimeError } from '@/runtime/errors';
import { openaiChatCompletionsUrl } from '@/runtime/providers/openai-base-url';
import type { ChatMessage, CompletionRequest, CompletionResult } from '@/runtime/types';

type OpenAIResponse = {
  choices?: { message?: { role?: string; content?: string | null } }[];
  model?: string;
  usage?: { prompt_tokens?: number; completion_tokens?: number };
  error?: { message?: string };
};

export async function completeOpenAICompatible(
  request: CompletionRequest,
): Promise<CompletionResult> {
  const url = openaiChatCompletionsUrl(request.baseUrl);

  let response: Response;
  try {
    response = await fetch(url, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        authorization: `Bearer ${request.apiKey}`,
      },
      body: JSON.stringify({
        model: request.model,
        messages: request.messages,
      }),
    });
  } catch (cause) {
    throw new RuntimeError('Failed to reach OpenAI-compatible API', { cause });
  }

  const raw = await response.text();
  let data: OpenAIResponse;
  try {
    data = JSON.parse(raw) as OpenAIResponse;
  } catch {
    throw new RuntimeError('OpenAI-compatible API returned non-JSON', {
      status: response.status,
      body: raw,
    });
  }

  if (!response.ok) {
    throw new RuntimeError(
      data.error?.message ?? `OpenAI-compatible error ${response.status}`,
      { status: response.status, body: raw },
    );
  }

  const content = data.choices?.[0]?.message?.content ?? '';
  const message: ChatMessage = { role: 'assistant', content };
  return {
    message,
    model: data.model ?? request.model,
    usage: {
      inputTokens: data.usage?.prompt_tokens,
      outputTokens: data.usage?.completion_tokens,
    },
  };
}
