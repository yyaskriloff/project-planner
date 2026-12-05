import { resolveProviderCredentials } from '@/harness/providers/repository';
import { complete, RuntimeError, type ChatMessage } from '@/runtime';

export async function sendConversationTurn(params: {
  providerId: string;
  messages: ChatMessage[];
}): Promise<ChatMessage> {
  const { profile, apiKey } = await resolveProviderCredentials(params.providerId);

  try {
    const result = await complete({
      provider: profile.kind,
      model: profile.defaultModel,
      apiKey,
      baseUrl: profile.baseUrl ?? undefined,
      messages: params.messages,
    });
    return result.message;
  } catch (error) {
    if (error instanceof RuntimeError) {
      throw error;
    }
    throw new RuntimeError(
      error instanceof Error ? error.message : 'Unknown runtime error',
      { cause: error },
    );
  }
}
