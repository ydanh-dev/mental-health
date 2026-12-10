import * as Haptics from 'expo-haptics';
import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';

import { fonts, motion, radii, space, type, useTheme } from '../styles/design_tokens';

type AppButtonProps = {
  disabled?: boolean;
  icon?: ReactNode;
  label: string;
  loading?: boolean;
  onPress: () => void;
  size?: 'regular' | 'small';
  variant?: 'ghost' | 'primary' | 'secondary';
};

export function AppButton({ disabled = false, icon, label, loading = false, onPress, size = 'regular', variant = 'primary' }: AppButtonProps) {
  const { colors } = useTheme();
  const reduceMotion = useReducedMotion();
  const scale = useSharedValue(1);
  const isPrimary = variant === 'primary';
  const isInactive = disabled || loading;

  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const handlePressIn = () => {
    if (!reduceMotion) {
      scale.value = withTiming(0.97, { duration: motion.press });
    }
  };

  const handlePressOut = () => {
    scale.value = withTiming(1, { duration: motion.press });
  };

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
    onPress();
  };

  return (
    <Animated.View style={[animatedStyle, isInactive && styles.inactive]}>
      <Pressable
        accessibilityLabel={label}
        accessibilityRole="button"
        accessibilityState={{ busy: loading, disabled: isInactive }}
        disabled={isInactive}
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[
          styles.base,
          size === 'small' && styles.small,
          isPrimary && { backgroundColor: colors.brand },
          variant === 'secondary' && { backgroundColor: colors.surface, borderColor: colors.line, borderWidth: 1 },
        ]}
      >
        {loading ? (
          <ActivityIndicator color={isPrimary ? colors.onBrand : colors.brand} />
        ) : (
          <View style={styles.row}>
            {icon}
            <Text style={[type.body, styles.label, { color: isPrimary ? colors.onBrand : variant === 'ghost' ? colors.brand : colors.ink }]}>{label}</Text>
          </View>
        )}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    borderRadius: radii.pill,
    justifyContent: 'center',
    minHeight: 52,
    paddingHorizontal: space.lg,
    paddingVertical: space.sm,
  },
  inactive: { opacity: 0.55 },
  small: { minHeight: 44, paddingVertical: 6 },
  label: { fontFamily: fonts.semibold },
  row: { alignItems: 'center', flexDirection: 'row', gap: space.sm },
});
