import {
  ActivityIndicator,
  Pressable,
  type PressableProps,
  StyleSheet,
  View,
} from 'react-native';

import { Text } from '@/ui/text';
import { useUiTheme } from '@/ui/use-ui-theme';
import { uiFontSize, uiRadius } from '@/ui/theme';

type ButtonVariant = 'default' | 'secondary' | 'outline' | 'destructive' | 'ghost';
type ButtonSize = 'default' | 'sm' | 'lg';

export type ButtonProps = Omit<PressableProps, 'children'> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  children: React.ReactNode;
};

export function Button({
  variant = 'default',
  size = 'default',
  loading = false,
  disabled,
  children,
  style,
  ...props
}: ButtonProps) {
  const { colors } = useUiTheme();
  const isDisabled = disabled || loading;

  const backgroundColor = {
    default: colors.primary,
    secondary: colors.secondary,
    outline: 'transparent',
    destructive: colors.destructive,
    ghost: 'transparent',
  }[variant];

  const foreground = {
    default: colors.primaryForeground,
    secondary: colors.secondaryForeground,
    outline: colors.foreground,
    destructive: colors.destructiveForeground,
    ghost: colors.foreground,
  }[variant];

  const borderColor = variant === 'outline' ? colors.input : 'transparent';

  return (
    <Pressable
      accessibilityRole="button"
      disabled={isDisabled}
      style={(state) => [
        styles.base,
        sizeStyles[size],
        {
          backgroundColor,
          borderColor,
          opacity: isDisabled ? 0.5 : state.pressed ? 0.85 : 1,
        },
        typeof style === 'function' ? style(state) : style,
      ]}
      {...props}>
      <View style={styles.content}>
        {loading ? <ActivityIndicator color={foreground} /> : null}
        {typeof children === 'string' ? (
          <Text style={[styles.label, sizeLabelStyles[size], { color: foreground }]}>
            {children}
          </Text>
        ) : (
          children
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: uiRadius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  label: {
    fontWeight: '600',
  },
});

const sizeStyles = StyleSheet.create({
  default: {
    minHeight: 40,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  sm: {
    minHeight: 36,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  lg: {
    minHeight: 44,
    paddingHorizontal: 24,
    paddingVertical: 10,
  },
});

const sizeLabelStyles = StyleSheet.create({
  default: { fontSize: uiFontSize.sm },
  sm: { fontSize: uiFontSize.sm },
  lg: { fontSize: uiFontSize.base },
});
