import { z } from 'zod';

import { RuntimeError } from '@/runtime/errors';
import { openaiModelsUrl } from '@/runtime/providers/openai-base-url';

export type ModelOption = {
  id: string;
  label: string;
};

/** Current Claude API IDs for the 5 / 5.5 Opus, Sonnet, and Haiku lines. */
export const ANTHROPIC_MODELS = [
  { id: 'claude-opus-5-5', label: 'Claude Opus 5.5' },
  { id: 'claude-opus-5', label: 'Claude Opus 5' },
  { id: 'claude-sonnet-5-5', label: 'Claude Sonnet 5.5' },
  { id: 'claude-sonnet-5', label: 'Claude Sonnet 5' },
  { id: 'claude-haiku-5-5', label: 'Claude Haiku 5.5' },
  { id: 'claude-haiku-5', label: 'Claude Haiku 5' },
] as const satisfies readonly ModelOption[];

export const DEFAULT_ANTHROPIC_MODEL = ANTHROPIC_MODELS[0].id;

const openAIModelsResponseSchema = z.object({
  data: z.array(
    z.object({
      id: z.string(),
    }),
  ),
});

export type ListOpenAIModelsRequest = {
  apiKey: string;
  baseUrl?: string;
};

export async function listOpenAIModels(
  request: ListOpenAIModelsRequest,
): Promise<ModelOption[]> {
  if (!request.apiKey.trim()) {
    throw new RuntimeError('API key is required to list models');
  }

  const url = openaiModelsUrl(request.baseUrl);
  let response: Response;
  try {
    response = await fetch(url, {
      method: 'GET',
      headers: {
        authorization: `Bearer ${request.apiKey}`,
      },
    });
  } catch (cause) {
    throw new RuntimeError('Failed to reach models endpoint', { cause });
  }

  const raw = await response.text();
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new RuntimeError('Models endpoint returned non-JSON', {
      status: response.status,
      body: raw,
    });
  }

  if (!response.ok) {
    const message =
      typeof parsed === 'object' &&
      parsed !== null &&
      'error' in parsed &&
      typeof (parsed as { error?: { message?: string } }).error?.message === 'string'
        ? (parsed as { error: { message: string } }).error.message
        : `Models endpoint error ${response.status}`;
    throw new RuntimeError(message, { status: response.status, body: raw });
  }

  const data = openAIModelsResponseSchema.safeParse(parsed);
  if (!data.success) {
    throw new RuntimeError('Unexpected models response shape', { body: raw });
  }

  return [...new Set(data.data.data.map((m) => m.id))]
    .sort((a, b) => a.localeCompare(b))
    .map((id) => ({ id, label: id }));
}
