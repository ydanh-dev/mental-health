import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';

import { motion, radii, space, type, useTheme } from '../styles/design_tokens';

type OptionTileProps = {
  body?: string;
  isSelected: boolean;
  mode?: 'multi' | 'single';
  onPress: () => void;
  title: string;
};

// Ô lựa chọn: trạng thái chọn thể hiện bằng màu, viền và dấu tích (không chỉ bằng màu).
export function OptionTile({ body, isSelected, mode = 'single', onPress, title }: OptionTileProps) {
  const { colors } = useTheme();
  const reduceMotion = useReducedMotion();
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <Animated.View style={animatedStyle}>
      <Pressable
        accessibilityLabel={body ? `${title}. ${body}` : title}
        accessibilityRole={mode === 'multi' ? 'checkbox' : 'radio'}
        accessibilityState={{ checked: isSelected }}
        onPress={() => {
          Haptics.selectionAsync().catch(() => undefined);
          onPress();
        }}
        onPressIn={() => {
          if (!reduceMotion) {
            scale.value = withTiming(0.98, { duration: motion.press });
          }
        }}
        onPressOut={() => {
          scale.value = withTiming(1, { duration: motion.press });
        }}
        style={[
          styles.tile,
          {
            backgroundColor: isSelected ? colors.brandSoft : colors.surface,
            borderColor: isSelected ? colors.brand : colors.line,
            borderWidth: isSelected ? 2 : 1,
          },
        ]}
      >
        <View style={styles.copy}>
          <Text style={[type.body, { color: colors.ink, fontFamily: type.headline.fontFamily }]}>{title}</Text>
          {body ? <Text style={[type.callout, { color: colors.inkSoft }]}>{body}</Text> : null}
        </View>
        <View
          style={[
            styles.mark,
            mode === 'multi' ? styles.markSquare : styles.markRound,
            { backgroundColor: isSelected ? colors.brand : 'transparent', borderColor: isSelected ? colors.brand : colors.line },
          ]}
        >
          {isSelected ? <Text style={[styles.tick, { color: colors.onBrand }]}>✓</Text> : null}
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  copy: { flex: 1, gap: 2 },
  mark: { alignItems: 'center', borderWidth: 1.5, height: 26, justifyContent: 'center', width: 26 },
  markRound: { borderRadius: 13 },
  markSquare: { borderRadius: 8 },
  tick: { fontSize: 14, lineHeight: 18 },
  tile: {
    alignItems: 'center',
    borderRadius: radii.card,
    flexDirection: 'row',
    gap: space.sm,
    minHeight: 64,
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
  },
});
