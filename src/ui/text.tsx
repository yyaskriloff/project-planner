import { Text as RNText, type TextProps as RNTextProps, StyleSheet } from 'react-native';

import { useUiTheme } from '@/ui/use-ui-theme';
import { uiFontSize } from '@/ui/theme';

type TextVariant = 'default' | 'muted' | 'large' | 'small' | 'h1' | 'h2' | 'h3' | 'h4';

export type TextProps = RNTextProps & {
  variant?: TextVariant;
};

export function Text({ variant = 'default', style, ...props }: TextProps) {
  const { colors } = useUiTheme();

  return (
    <RNText
      style={[
        styles.base,
        { color: colors.foreground },
        variantStyles[variant],
        variant === 'muted' && { color: colors.mutedForeground },
        style,
      ]}
      {...props}
    />
  );
}

const styles = StyleSheet.create({
  base: {
    fontSize: uiFontSize.base,
    lineHeight: 24,
  },
});

const variantStyles = StyleSheet.create({
  default: {},
  muted: {
    fontSize: uiFontSize.sm,
    lineHeight: 20,
  },
  large: {
    fontSize: uiFontSize.lg,
    lineHeight: 28,
    fontWeight: '600',
  },
  small: {
    fontSize: uiFontSize.sm,
    lineHeight: 20,
  },
  h1: {
    fontSize: 32,
    lineHeight: 40,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  h2: {
    fontSize: 24,
    lineHeight: 32,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  h3: {
    fontSize: 20,
    lineHeight: 28,
    fontWeight: '600',
  },
  h4: {
    fontSize: uiFontSize.lg,
    lineHeight: 28,
    fontWeight: '600',
  },
});
