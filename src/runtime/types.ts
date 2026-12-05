import { z } from 'zod';

export const chatRoleSchema = z.enum(['system', 'user', 'assistant']);
export type ChatRole = z.infer<typeof chatRoleSchema>;

export const chatMessageSchema = z.object({
  role: chatRoleSchema,
  content: z.string(),
});
export type ChatMessage = z.infer<typeof chatMessageSchema>;

export const providerKindSchema = z.enum(['anthropic', 'openai-compatible']);
export type ProviderKind = z.infer<typeof providerKindSchema>;

export const completionRequestSchema = z.object({
  provider: providerKindSchema,
  model: z.string().min(1),
  apiKey: z.string().min(1),
  baseUrl: z.string().url().optional(),
  messages: z.array(chatMessageSchema).min(1),
});
export type CompletionRequest = z.infer<typeof completionRequestSchema>;

export const completionResultSchema = z.object({
  message: chatMessageSchema,
  model: z.string(),
  usage: z
    .object({
      inputTokens: z.number().optional(),
      outputTokens: z.number().optional(),
    })
    .optional(),
});
export type CompletionResult = z.infer<typeof completionResultSchema>;
