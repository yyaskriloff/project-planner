import { RuntimeError } from '@/runtime/errors';
import { completeAnthropic } from '@/runtime/providers/anthropic';
import { completeOpenAICompatible } from '@/runtime/providers/openai-compatible';
import {
  completionRequestSchema,
  type CompletionRequest,
  type CompletionResult,
} from '@/runtime/types';

export async function complete(
  input: CompletionRequest,
): Promise<CompletionResult> {
  const parsed = completionRequestSchema.safeParse(input);
  if (!parsed.success) {
    throw new RuntimeError(parsed.error.issues.map((i) => i.message).join('; '));
  }

  const request = parsed.data;
  switch (request.provider) {
    case 'anthropic':
      return completeAnthropic(request);
    case 'openai-compatible':
      return completeOpenAICompatible(request);
    default: {
      const _exhaustive: never = request.provider;
      throw new RuntimeError(`Unsupported provider: ${_exhaustive}`);
    }
  }
}
