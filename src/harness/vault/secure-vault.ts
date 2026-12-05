import * as SecureStore from 'expo-secure-store';

const SECURE_OPTIONS: SecureStore.SecureStoreOptions = {
  keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
};

export async function vaultSet(key: string, value: string): Promise<void> {
  await SecureStore.setItemAsync(key, value, SECURE_OPTIONS);
}

export async function vaultGet(key: string): Promise<string | null> {
  return SecureStore.getItemAsync(key, SECURE_OPTIONS);
}

export async function vaultDelete(key: string): Promise<void> {
  await SecureStore.deleteItemAsync(key, SECURE_OPTIONS);
}

export function makeSecretKey(providerId: string): string {
  return `provider.secret.${providerId}`;
}
