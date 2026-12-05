import { View, type ViewProps, StyleSheet } from 'react-native';

import { Text } from '@/ui/text';
import { useUiTheme } from '@/ui/use-ui-theme';
import { uiRadius } from '@/ui/theme';

export function Card({ style, ...props }: ViewProps) {
  const { colors } = useUiTheme();
  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
        },
        style,
      ]}
      {...props}
    />
  );
}

export function CardHeader({ style, ...props }: ViewProps) {
  return <View style={[styles.header, style]} {...props} />;
}

export function CardTitle({
  style,
  ...props
}: React.ComponentProps<typeof Text>) {
  return <Text variant="h4" style={style} {...props} />;
}

export function CardDescription({
  style,
  ...props
}: React.ComponentProps<typeof Text>) {
  return <Text variant="muted" style={style} {...props} />;
}

export function CardContent({ style, ...props }: ViewProps) {
  return <View style={[styles.content, style]} {...props} />;
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: uiRadius.lg,
    overflow: 'hidden',
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
    gap: 4,
  },
  content: {
    padding: 16,
    paddingTop: 8,
    gap: 12,
  },
});
