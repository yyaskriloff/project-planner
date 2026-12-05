import { drizzle } from 'drizzle-orm/expo-sqlite';
import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';
import { openDatabaseSync } from 'expo-sqlite';
import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { ActivityIndicator, useColorScheme, View } from 'react-native';

import migrations from '../../drizzle/migrations';
import AppTabs from '@/components/app-tabs';
import { HarnessProvider } from '@/harness';
import { Text } from '@/ui';
import { useUiTheme } from '@/ui/use-ui-theme';

SplashScreen.preventAutoHideAsync();

const expoDb = openDatabaseSync('project-planner.db');
const migrationDb = drizzle(expoDb);

function MigrationGate({ children }: { children: React.ReactNode }) {
  const { success, error } = useMigrations(migrationDb, migrations);
  const { colors } = useUiTheme();

  useEffect(() => {
    if (success || error) {
      void SplashScreen.hideAsync();
    }
  }, [success, error]);

  if (error) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: 24, backgroundColor: colors.background }}>
        <Text variant="h3">Database migration failed</Text>
        <Text variant="muted">{error.message}</Text>
      </View>
    );
  }

  if (!success) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background }}>
        <ActivityIndicator />
      </View>
    );
  }

  return <>{children}</>;
}

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <MigrationGate>
        <HarnessProvider>
          <AppTabs />
        </HarnessProvider>
      </MigrationGate>
    </ThemeProvider>
  );
}
