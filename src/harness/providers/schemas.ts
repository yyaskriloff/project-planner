import { z } from 'zod';

const baseFields = {
  name: z.string().trim().min(1, 'Name is required'),
  defaultModel: z.string().trim().min(1, 'Model is required'),
  apiKey: z.string().trim().min(1, 'API key is required'),
};

export const createAnthropicProviderSchema = z.object({
  kind: z.literal('anthropic'),
  ...baseFields,
  baseUrl: z.union([z.literal(''), z.string().trim().url('Must be a valid URL')]).optional(),
});

export const createOpenAIProviderSchema = z.object({
  kind: z.literal('openai-compatible'),
  ...baseFields,
  baseUrl: z.string().trim().url('Base URL is required'),
});

export const createProviderSchema = z.discriminatedUnion('kind', [
  createAnthropicProviderSchema,
  createOpenAIProviderSchema,
]);

export type CreateProviderInput = z.infer<typeof createProviderSchema>;

export const updateProviderSchema = z.discriminatedUnion('kind', [
  createAnthropicProviderSchema.extend({
    id: z.string().min(1),
    apiKey: z.string().trim().optional(),
  }),
  createOpenAIProviderSchema.extend({
    id: z.string().min(1),
    apiKey: z.string().trim().optional(),
  }),
]);

export type UpdateProviderInput = z.infer<typeof updateProviderSchema>;
