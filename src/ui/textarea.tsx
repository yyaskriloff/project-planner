import { StyleSheet } from 'react-native';

import { Input, type InputProps } from '@/ui/input';
import { uiFontSize } from '@/ui/theme';

export type TextareaProps = InputProps;

export function Textarea({ style, ...props }: TextareaProps) {
  return (
    <Input
      multiline
      textAlignVertical="top"
      style={[styles.textarea, style]}
      {...props}
    />
  );
}

const styles = StyleSheet.create({
  textarea: {
    minHeight: 96,
    paddingTop: 10,
    fontSize: uiFontSize.sm,
  },
});
