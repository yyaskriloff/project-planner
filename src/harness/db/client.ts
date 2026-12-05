import { drizzle } from 'drizzle-orm/expo-sqlite';
import { openDatabaseSync } from 'expo-sqlite';

import * as schema from '@/harness/db/schema';

const expoDb = openDatabaseSync('project-planner.db');

export const db = drizzle(expoDb, { schema });
