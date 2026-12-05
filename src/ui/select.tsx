import { useState } from 'react';
import { FlatList, Modal, Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text } from '@/ui/text';
import { useUiTheme } from '@/ui/use-ui-theme';
import { uiFontSize, uiRadius } from '@/ui/theme';

export type SelectOption = {
  value: string;
  label: string;
};

export type SelectProps = {
  value: string;
  onValueChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  disabled?: boolean;
  emptyText?: string;
};

export function Select({
  value,
  onValueChange,
  options,
  placeholder = 'Select…',
  disabled = false,
  emptyText = 'No options available',
}: SelectProps) {
  const { colors } = useUiTheme();
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState(false);

  const selected = options.find((option) => option.value === value);

  return (
    <>
      <Pressable
        accessibilityRole="button"
        disabled={disabled}
        onPress={() => setOpen(true)}
        style={[
          styles.trigger,
          {
            backgroundColor: colors.background,
            borderColor: colors.input,
            opacity: disabled ? 0.5 : 1,
          },
        ]}>
        <Text
          style={{
            color: selected ? colors.foreground : colors.mutedForeground,
            fontSize: uiFontSize.sm,
            flex: 1,
          }}
          numberOfLines={1}>
          {selected?.label ?? placeholder}
        </Text>
        <Text style={{ color: colors.mutedForeground }}>▾</Text>
      </Pressable>

      <Modal
        visible={open}
        animationType="slide"
        transparent
        onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)}>
          <Pressable
            style={[
              styles.sheet,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                paddingBottom: Math.max(insets.bottom, 16),
              },
            ]}
            onPress={(e) => e.stopPropagation()}>
            <Text variant="h4" style={styles.sheetTitle}>
              Choose model
            </Text>
            {options.length === 0 ? (
              <Text variant="muted" style={styles.empty}>
                {emptyText}
              </Text>
            ) : (
              <FlatList
                data={options}
                keyExtractor={(item) => item.value}
                style={styles.list}
                renderItem={({ item }) => {
                  const active = item.value === value;
                  return (
                    <Pressable
                      onPress={() => {
                        onValueChange(item.value);
                        setOpen(false);
                      }}
                      style={[
                        styles.option,
                        {
                          backgroundColor: active ? colors.accent : 'transparent',
                        },
                      ]}>
                      <Text
                        style={{
                          color: colors.foreground,
                          fontWeight: active ? '600' : '400',
                        }}>
                        {item.label}
                      </Text>
                    </Pressable>
                  );
                }}
              />
            )}
            <Pressable onPress={() => setOpen(false)} style={styles.cancel}>
              <Text style={{ color: colors.mutedForeground, fontWeight: '600' }}>
                Cancel
              </Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  trigger: {
    minHeight: 40,
    borderWidth: 1,
    borderRadius: uiRadius.md,
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  sheet: {
    maxHeight: '70%',
    borderTopLeftRadius: uiRadius.lg,
    borderTopRightRadius: uiRadius.lg,
    borderWidth: 1,
    paddingTop: 16,
  },
  sheetTitle: {
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  list: {
    flexGrow: 0,
  },
  option: {
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  empty: {
    paddingHorizontal: 16,
    paddingVertical: 24,
  },
  cancel: {
    alignItems: 'center',
    paddingVertical: 14,
  },
});
