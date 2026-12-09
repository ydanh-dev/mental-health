import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { fonts, radii, space, type, useTheme } from '../styles/design_tokens';

type SegmentedControlProps<T extends string> = {
  label: string;
  onChange: (value: T) => void;
  options: Array<{ label: string; value: T }>;
  value: T;
};

export function SegmentedControl<T extends string>({ label, onChange, options, value }: SegmentedControlProps<T>) {
  const { colors } = useTheme();

  return (
    <View accessibilityLabel={label} accessibilityRole="radiogroup" style={[styles.row, { backgroundColor: colors.canvas, borderColor: colors.line }]}>
      {options.map((option) => {
        const isSelected = option.value === value;

        return (
          <Pressable
            accessibilityRole="radio"
            accessibilityState={{ checked: isSelected }}
            key={option.value}
            onPress={() => {
              Haptics.selectionAsync().catch(() => undefined);
              onChange(option.value);
            }}
            style={[styles.item, isSelected && { backgroundColor: colors.brand }]}
          >
            <Text
              style={[
                type.callout,
                { color: isSelected ? colors.onBrand : colors.inkSoft, fontFamily: isSelected ? fonts.semibold : fonts.medium },
              ]}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  item: { alignItems: 'center', borderRadius: radii.pill, flex: 1, justifyContent: 'center', minHeight: 44 },
  row: { borderRadius: radii.pill, borderWidth: 1, flexDirection: 'row', gap: 4, padding: 4 },
});
