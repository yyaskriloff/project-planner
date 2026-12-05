import { resolveProviderCredentials } from '@/harness/providers/repository';
import {
  ANTHROPIC_MODELS,
  DEFAULT_ANTHROPIC_MODEL,
  listOpenAIModels,
  RuntimeError,
  type ModelOption,
} from '@/runtime';

export { ANTHROPIC_MODELS, DEFAULT_ANTHROPIC_MODEL };

export async function fetchOpenAIModelIds(params: {
  apiKey?: string;
  baseUrl?: string;
  /** When editing, fall back to the vault key if the form key is blank. */
  providerId?: string;
}): Promise<ModelOption[]> {
  let apiKey = params.apiKey?.trim() ?? '';
  let baseUrl = params.baseUrl?.trim() || undefined;

  if (!apiKey && params.providerId) {
    const resolved = await resolveProviderCredentials(params.providerId);
    apiKey = resolved.apiKey;
    baseUrl = baseUrl ?? resolved.profile.baseUrl ?? undefined;
  }

  if (!apiKey) {
    throw new RuntimeError('Enter an API key before loading models');
  }

  return listOpenAIModels({ apiKey, baseUrl });
}
