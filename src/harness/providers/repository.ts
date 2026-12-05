import { eq } from 'drizzle-orm';

import { db } from '@/harness/db/client';
import { providers, type ProviderRow } from '@/harness/db/schema';
import {
  createProviderSchema,
  updateProviderSchema,
  type CreateProviderInput,
  type UpdateProviderInput,
} from '@/harness/providers/schemas';
import {
  makeSecretKey,
  vaultDelete,
  vaultGet,
  vaultSet,
} from '@/harness/vault/secure-vault';
import type { ProviderKind } from '@/runtime';

function nowIso() {
  return new Date().toISOString();
}

function createId() {
  return `prv_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

export type ProviderProfile = {
  id: string;
  name: string;
  kind: ProviderKind;
  baseUrl: string | null;
  defaultModel: string;
  createdAt: string;
  updatedAt: string;
};

function toProfile(row: ProviderRow): ProviderProfile {
  return {
    id: row.id,
    name: row.name,
    kind: row.kind,
    baseUrl: row.baseUrl,
    defaultModel: row.defaultModel,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export async function listProviders(): Promise<ProviderProfile[]> {
  const rows = await db.select().from(providers);
  return rows
    .map(toProfile)
    .sort((a, b) => a.name.localeCompare(b.name));
}

export async function getProvider(id: string): Promise<ProviderProfile | null> {
  const rows = await db.select().from(providers).where(eq(providers.id, id));
  const row = rows[0];
  return row ? toProfile(row) : null;
}

export async function createProvider(input: CreateProviderInput): Promise<ProviderProfile> {
  const parsed = createProviderSchema.parse(input);
  const id = createId();
  const secretKey = makeSecretKey(id);
  const timestamp = nowIso();

  await vaultSet(secretKey, parsed.apiKey);

  const baseUrl =
    parsed.kind === 'openai-compatible'
      ? parsed.baseUrl
      : parsed.baseUrl
        ? parsed.baseUrl
        : null;

  await db.insert(providers).values({
    id,
    name: parsed.name,
    kind: parsed.kind,
    baseUrl: baseUrl || null,
    defaultModel: parsed.defaultModel,
    secretKey,
    createdAt: timestamp,
    updatedAt: timestamp,
  });

  const created = await getProvider(id);
  if (!created) {
    throw new Error('Failed to create provider');
  }
  return created;
}

export async function updateProvider(input: UpdateProviderInput): Promise<ProviderProfile> {
  const parsed = updateProviderSchema.parse(input);
  const existingRows = await db
    .select()
    .from(providers)
    .where(eq(providers.id, parsed.id));
  const existing = existingRows[0];
  if (!existing) {
    throw new Error('Provider not found');
  }

  if (parsed.apiKey && parsed.apiKey.length > 0) {
    await vaultSet(existing.secretKey, parsed.apiKey);
  }

  const baseUrl =
    parsed.kind === 'openai-compatible'
      ? parsed.baseUrl
      : parsed.baseUrl
        ? parsed.baseUrl
        : null;

  await db
    .update(providers)
    .set({
      name: parsed.name,
      kind: parsed.kind,
      baseUrl: baseUrl || null,
      defaultModel: parsed.defaultModel,
      updatedAt: nowIso(),
    })
    .where(eq(providers.id, parsed.id));

  const updated = await getProvider(parsed.id);
  if (!updated) {
    throw new Error('Failed to update provider');
  }
  return updated;
}

export async function deleteProvider(id: string): Promise<void> {
  const rows = await db.select().from(providers).where(eq(providers.id, id));
  const row = rows[0];
  if (!row) return;

  await vaultDelete(row.secretKey);
  await db.delete(providers).where(eq(providers.id, id));
}

export async function resolveProviderCredentials(id: string): Promise<{
  profile: ProviderProfile;
  apiKey: string;
}> {
  const rows = await db.select().from(providers).where(eq(providers.id, id));
  const row = rows[0];
  if (!row) {
    throw new Error('Provider not found');
  }

  const apiKey = await vaultGet(row.secretKey);
  if (!apiKey) {
    throw new Error('API key missing from secure store');
  }

  return { profile: toProfile(row), apiKey };
}
