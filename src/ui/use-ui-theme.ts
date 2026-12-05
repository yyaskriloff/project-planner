import { useColorScheme } from 'react-native';

import { uiColors, type UiColorScheme } from '@/ui/theme';

export function useUiTheme() {
  const scheme = (useColorScheme() ?? 'light') as UiColorScheme;
  const colors = uiColors[scheme === 'dark' ? 'dark' : 'light'];
  return { scheme: scheme === 'dark' ? 'dark' : 'light', colors } as const;
}
