import { StyleSheet, type TextProps } from 'react-native';

import { Text } from '@/ui/text';
import { uiFontSize } from '@/ui/theme';

export type LabelProps = TextProps;

export function Label({ style, ...props }: LabelProps) {
  return <Text style={[styles.label, style]} {...props} />;
}

const styles = StyleSheet.create({
  label: {
    fontSize: uiFontSize.sm,
    fontWeight: '500',
    lineHeight: 20,
  },
});
