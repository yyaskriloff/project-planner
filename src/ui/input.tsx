import { TextInput, type TextInputProps, StyleSheet } from 'react-native';

import { useUiTheme } from '@/ui/use-ui-theme';
import { uiFontSize, uiRadius } from '@/ui/theme';

export type InputProps = TextInputProps;

export function Input({ style, placeholderTextColor, ...props }: InputProps) {
  const { colors } = useUiTheme();

  return (
    <TextInput
      placeholderTextColor={placeholderTextColor ?? colors.mutedForeground}
      style={[
        styles.base,
        {
          backgroundColor: colors.background,
          borderColor: colors.input,
          color: colors.foreground,
        },
        style,
      ]}
      {...props}
    />
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 40,
    borderWidth: 1,
    borderRadius: uiRadius.md,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: uiFontSize.sm,
  },
});
