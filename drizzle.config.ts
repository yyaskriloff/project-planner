import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  schema: './src/harness/db/schema.ts',
  out: './drizzle',
  dialect: 'sqlite',
  driver: 'expo',
});
