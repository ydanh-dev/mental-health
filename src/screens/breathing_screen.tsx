import { useEffect, useState } from 'react';
import { SafeAreaView, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { AppButton } from '../components/app_button';
import { breathingContent as content } from '../data/today_content';
import { space, type, useTheme } from '../styles/design_tokens';

type BreathingScreenProps = {
  onClose: () => void;
};

const INHALE = 4000;
const EXHALE = 6000;
const ease = Easing.inOut(Easing.sin);

// Bài thở 4 giây vào, 6 giây ra. Do người dùng mở, dừng bất cứ lúc nào. Giảm chuyển động: vòng đứng yên, chỉ đổi chữ.
export function BreathingScreen({ onClose }: BreathingScreenProps) {
  const { colors } = useTheme();
  const reduceMotion = useReducedMotion();
  const scale = useSharedValue(0.62);
  const [phase, setPhase] = useState<'exhale' | 'inhale'>('inhale');

  useEffect(() => {
    if (!reduceMotion) {
      scale.value = withRepeat(
        withSequence(withTiming(1, { duration: INHALE, easing: ease }), withTiming(0.62, { duration: EXHALE, easing: ease })),
        -1,
      );
    }

    let active = true;
    let timer: ReturnType<typeof setTimeout>;
    const tick = (next: 'exhale' | 'inhale') => {
      if (!active) {
        return;
      }

      setPhase(next);
      timer = setTimeout(() => tick(next === 'inhale' ? 'exhale' : 'inhale'), next === 'inhale' ? INHALE : EXHALE);
    };

    tick('inhale');

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [reduceMotion, scale]);

  const circle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.canvas }]}>
      <View style={styles.center}>
        <Text accessibilityRole="header" style={[type.title, { color: colors.ink }]}>{content.title}</Text>
        <View style={styles.stage}>
          <Animated.View style={[styles.halo, { backgroundColor: colors.dawn }, circle]} />
          <Animated.View style={[styles.circle, { backgroundColor: colors.brandMid }, circle]} />
        </View>
        <Text accessibilityLiveRegion="polite" style={[type.display, { color: colors.brand }]}>
          {phase === 'inhale' ? content.inhale : content.exhale}
        </Text>
        <Text style={[type.body, styles.hint, { color: colors.inkSoft }]}>{content.hint}</Text>
      </View>
      <View style={styles.footer}>
        <AppButton label={content.done} onPress={onClose} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', flex: 1, gap: space.lg, justifyContent: 'center', padding: space.screen },
  circle: { borderRadius: 110, height: 220, position: 'absolute', width: 220 },
  footer: { padding: space.screen },
  halo: { borderRadius: 140, height: 280, opacity: 0.18, position: 'absolute', width: 280 },
  hint: { textAlign: 'center' },
  screen: { flex: 1 },
  stage: { alignItems: 'center', height: 280, justifyContent: 'center', width: 280 },
});
