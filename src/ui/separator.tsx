import { View, type ViewProps, StyleSheet } from 'react-native';

import { useUiTheme } from '@/ui/use-ui-theme';

export type SeparatorProps = ViewProps & {
  orientation?: 'horizontal' | 'vertical';
};

export function Separator({
  orientation = 'horizontal',
  style,
  ...props
}: SeparatorProps) {
  const { colors } = useUiTheme();

  return (
    <View
      style={[
        orientation === 'horizontal' ? styles.horizontal : styles.vertical,
        { backgroundColor: colors.border },
        style,
      ]}
      {...props}
    />
  );
}

const styles = StyleSheet.create({
  horizontal: {
    height: StyleSheet.hairlineWidth,
    width: '100%',
  },
  vertical: {
    width: StyleSheet.hairlineWidth,
    height: '100%',
  },
});
