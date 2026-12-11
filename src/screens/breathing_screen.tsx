import * as Haptics from 'expo-haptics';
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { Platform, Pressable, SafeAreaView, ScrollView, StatusBar, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  interpolate,
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Defs, Path, RadialGradient, Stop } from 'react-native-svg';

import { AppButton } from '../components/app_button';
import { breathingContent as content } from '../data/today_content';
import { fonts, motion, radii, space, type, useTheme } from '../styles/design_tokens';

type BreathingScreenProps = {
  onClose: () => void;
};

type PresetKey = (typeof content.presets)[number]['key'];

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const ease = Easing.inOut(Easing.sin);
const RING_RADIUS = 70;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

function formatElapsed(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

// Bài thở dịu nhẹ: chuyển chữ hít/thở mượt mà, vòng tiến độ và đếm giây theo nhịp, chạm vào vòng sáng để tạm dừng/tiếp tục.
export function BreathingScreen({ onClose }: BreathingScreenProps) {
  const { colors, isDark } = useTheme();
  const { fontScale, width } = useWindowDimensions();
  const reduceMotion = useReducedMotion();

  const [presetKey, setPresetKey] = useState<PresetKey>('calm');
  const [isPaused, setIsPaused] = useState(false);
  const [phase, setPhase] = useState<'exhale' | 'inhale'>('inhale');
  const [phaseSecond, setPhaseSecond] = useState(1);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [cycles, setCycles] = useState(0);

  const preset = content.presets.find((item) => item.key === presetKey) ?? content.presets[0];
  const { exhaleMs, inhaleMs } = preset;
  const totalCycleMs = inhaleMs + exhaleMs;

  const breath = useSharedValue(0);
  const phaseBlend = useSharedValue(1);
  const activeBlend = useSharedValue(1);
  const pressScale = useSharedValue(1);

  const cycleElapsedRef = useRef(0);
  const sessionMsRef = useRef(0);
  const lastTickRef = useRef(Date.now());

  const stageSize = Math.min(width * 0.72, 288);
  const scale = Math.min(fontScale, 2);
  const scaledType = (style: (typeof type)[keyof typeof type]) => ({
    ...style,
    fontSize: style.fontSize * scale,
    lineHeight: style.lineHeight * scale,
  });

  const auraId = `b_aura_${useId().replace(/[^a-zA-Z0-9_]/g, '')}`;
  const coreId = `b_core_${useId().replace(/[^a-zA-Z0-9_]/g, '')}`;

  const startLoopFromExhale = useCallback(
    (fromValue: number) => {
      const remaining = Math.max(200, Math.round(fromValue * exhaleMs));

      breath.value = withTiming(0, { duration: remaining, easing: ease }, (finished) => {
        if (!finished) {
          return;
        }

        breath.value = withRepeat(
          withSequence(withTiming(1, { duration: inhaleMs, easing: ease }), withTiming(0, { duration: exhaleMs, easing: ease })),
          -1,
        );
      });
    },
    [breath, exhaleMs, inhaleMs],
  );

  const startLoopFromInhale = useCallback(
    (fromValue: number) => {
      const remaining = Math.max(200, Math.round((1 - fromValue) * inhaleMs));

      breath.value = withTiming(1, { duration: remaining, easing: ease }, (finished) => {
        if (!finished) {
          return;
        }

        breath.value = withTiming(0, { duration: exhaleMs, easing: ease }, (doneExhale) => {
          if (!doneExhale) {
            return;
          }

          breath.value = withRepeat(
            withSequence(withTiming(1, { duration: inhaleMs, easing: ease }), withTiming(0, { duration: exhaleMs, easing: ease })),
            -1,
          );
        });
      });
    },
    [breath, exhaleMs, inhaleMs],
  );

  // Đồng bộ hiệu ứng thở trên UI thread theo trạng thái tạm dừng và nhịp đang chọn.
  useEffect(() => {
    if (isPaused) {
      cancelAnimation(breath);
      return;
    }

    const cycleElapsed = cycleElapsedRef.current;

    if (cycleElapsed < inhaleMs) {
      startLoopFromInhale(breath.value);
    } else {
      startLoopFromExhale(breath.value);
    }

    return () => cancelAnimation(breath);
  }, [breath, inhaleMs, isPaused, presetKey, startLoopFromExhale, startLoopFromInhale]);

  // Đồng hồ nhịp thở & tổng thời gian: cập nhật state khi qua giây mới để không render thừa.
  useEffect(() => {
    if (isPaused) {
      return;
    }

    lastTickRef.current = Date.now();

    const interval = setInterval(() => {
      const now = Date.now();
      const delta = Math.max(0, now - lastTickRef.current);

      lastTickRef.current = now;
      sessionMsRef.current += delta;

      const prevCycleMs = cycleElapsedRef.current;
      const rawNext = prevCycleMs + delta;
      const completedNow = Math.floor(rawNext / totalCycleMs);
      const nextCycleMs = rawNext % totalCycleMs;

      cycleElapsedRef.current = nextCycleMs;

      const nextPhase = nextCycleMs < inhaleMs ? 'inhale' : 'exhale';
      const maxSecond = nextPhase === 'inhale' ? Math.round(inhaleMs / 1000) : Math.round(exhaleMs / 1000);
      const phaseProgressMs = nextPhase === 'inhale' ? nextCycleMs : nextCycleMs - inhaleMs;
      const nextSecond = Math.min(maxSecond, Math.floor(phaseProgressMs / 1000) + 1);
      const nextElapsed = Math.floor(sessionMsRef.current / 1000);

      setPhase((current) => (current === nextPhase ? current : nextPhase));
      setPhaseSecond((current) => (current === nextSecond ? current : nextSecond));
      setElapsedSeconds((current) => (current === nextElapsed ? current : nextElapsed));
      if (completedNow > 0) {
        setCycles((current) => current + completedNow);
      }
    }, 100);

    return () => clearInterval(interval);
  }, [exhaleMs, inhaleMs, isPaused, totalCycleMs]);

  // Chuyển chữ Hít vào <-> Thở ra mượt mà (crossfade đồng thời, không giật dòng).
  useEffect(() => {
    phaseBlend.value = withTiming(phase === 'inhale' ? 1 : 0, { duration: 600, easing: ease });
  }, [phase, phaseBlend]);

  useEffect(() => {
    activeBlend.value = withTiming(isPaused ? 0 : 1, { duration: 320, easing: ease });
  }, [activeBlend, isPaused]);

  const togglePause = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft).catch(() => undefined);
    setIsPaused((current) => !current);
  };

  const selectPreset = (nextKey: PresetKey) => {
    if (nextKey === presetKey) {
      return;
    }

    Haptics.selectionAsync().catch(() => undefined);
    cycleElapsedRef.current = 0;
    breath.value = 0;
    setPhase('inhale');
    setPhaseSecond(1);
    setIsPaused(false);
    setPresetKey(nextKey);
  };

  const stagePressStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pressScale.value }],
  }));

  const auraStyle = useAnimatedStyle(() => ({
    opacity: interpolate(breath.value, [0, 1], [0.42, 0.95]),
    transform: [{ scale: reduceMotion ? 1 : interpolate(breath.value, [0, 1], [0.76, 1.06]) }],
  }));

  const ringsStyle = useAnimatedStyle(() => ({
    opacity: interpolate(breath.value, [0, 1], [0.35, 0.85]),
    transform: [{ scale: reduceMotion ? 1 : interpolate(breath.value, [0, 1], [0.7, 1]) }],
  }));

  const coreStyle = useAnimatedStyle(() => ({
    opacity: reduceMotion ? interpolate(breath.value, [0, 1], [0.48, 1]) : interpolate(breath.value, [0, 1], [0.86, 1]),
    transform: [{ scale: reduceMotion ? 1 : interpolate(breath.value, [0, 1], [0.64, 0.96]) }],
  }));

  const ringProps = useAnimatedProps(() => ({
    strokeDashoffset: RING_CIRCUMFERENCE * (1 - breath.value),
  }));

  const inhaleTextStyle = useAnimatedStyle(() => ({
    opacity: phaseBlend.value * activeBlend.value,
    transform: reduceMotion
      ? []
      : [{ translateY: (1 - phaseBlend.value) * 8 }, { scale: 0.96 + 0.04 * phaseBlend.value }],
  }));

  const exhaleTextStyle = useAnimatedStyle(() => ({
    opacity: (1 - phaseBlend.value) * activeBlend.value,
    transform: reduceMotion
      ? []
      : [{ translateY: -phaseBlend.value * 8 }, { scale: 0.96 + 0.04 * (1 - phaseBlend.value) }],
  }));

  const pausedTextStyle = useAnimatedStyle(() => ({
    opacity: 1 - activeBlend.value,
  }));

  const orbTextColor = isDark ? colors.onBrand : colors.ink;
  const sessionMeta =
    cycles > 0
      ? `${formatElapsed(elapsedSeconds)} · ${cycles} ${content.cycleUnit}`
      : formatElapsed(elapsedSeconds);

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.canvas }]}>
      <View style={styles.header}>
        <Text accessibilityRole="header" allowFontScaling={false} style={[scaledType(type.title), styles.centered, { color: colors.ink }]}>
          {content.title}
        </Text>
        <Text allowFontScaling={false} style={[scaledType(type.caption), styles.timerText, { color: colors.inkSoft }]}>
          {isPaused ? `${content.paused} · ${sessionMeta}` : sessionMeta}
        </Text>
        <View accessibilityLabel={content.title} accessibilityRole="radiogroup" style={styles.presets}>
          {content.presets.map((option) => {
            const isSelected = option.key === presetKey;

            return (
              <Pressable
                accessibilityLabel={option.label}
                accessibilityRole="radio"
                accessibilityState={{ checked: isSelected }}
                key={option.key}
                onPress={() => selectPreset(option.key)}
                style={[styles.presetChip, isSelected && { backgroundColor: colors.brandSoft }]}
              >
                <Text
                  allowFontScaling={false}
                  style={[
                    scaledType(type.caption),
                    { color: isSelected ? colors.brand : colors.inkSoft, fontFamily: isSelected ? fonts.semibold : fonts.medium },
                  ]}
                >
                  {option.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <ScrollView bounces={false} contentContainerStyle={styles.center} showsVerticalScrollIndicator={false}>
        <Animated.View style={stagePressStyle}>
          <Pressable
            accessibilityHint={isPaused ? content.hintPaused : content.hint}
            accessibilityLabel={isPaused ? content.paused : `${phase === 'inhale' ? content.inhale : content.exhale}, ${phaseSecond}`}
            accessibilityRole="button"
            onPress={togglePause}
            onPressIn={() => {
              if (!reduceMotion) {
                pressScale.value = withTiming(0.96, { duration: motion.press });
              }
            }}
            onPressOut={() => {
              pressScale.value = withTiming(1, { duration: motion.press });
            }}
            style={[styles.stage, { height: stageSize, width: stageSize }]}
          >
            <Animated.View pointerEvents="none" style={[styles.layer, auraStyle]}>
              <Svg height="100%" viewBox="0 0 280 280" width="100%">
                <Defs>
                  <RadialGradient id={auraId} cx="0.5" cy="0.5" r="0.5">
                    <Stop offset="0" stopColor={colors.dawn} stopOpacity={isDark ? '0.22' : '0.34'} />
                    <Stop offset="0.55" stopColor={colors.brandSoft} stopOpacity={isDark ? '0.18' : '0.42'} />
                    <Stop offset="1" stopColor={colors.canvas} stopOpacity="0" />
                  </RadialGradient>
                </Defs>
                <Circle cx="140" cy="140" fill={`url(#${auraId})`} r="140" />
              </Svg>
            </Animated.View>

            <Animated.View pointerEvents="none" style={[styles.layer, ringsStyle]}>
              <Svg height="100%" viewBox="0 0 280 280" width="100%">
                <Circle cx="140" cy="140" fill="none" opacity={isDark ? 0.35 : 0.75} r="124" stroke={colors.brandSoft} strokeWidth={1.25} />
                <Circle cx="140" cy="140" fill="none" opacity={isDark ? 0.28 : 0.38} r="102" stroke={colors.brandMid} strokeWidth={1.25} />
                <Circle cx="140" cy="140" fill="none" opacity={isDark ? 0.42 : 0.55} r="80" stroke={colors.brandMid} strokeWidth={1.5} />
              </Svg>
            </Animated.View>

            <Animated.View pointerEvents="none" style={[styles.layer, coreStyle]}>
              <Svg height="100%" viewBox="0 0 280 280" width="100%">
                <Defs>
                  <RadialGradient id={coreId} cx="0.45" cy="0.4" r="0.58">
                    <Stop offset="0" stopColor={isDark ? colors.brandMid : colors.brandSoft} stopOpacity="0.96" />
                    <Stop offset="0.58" stopColor={colors.brandMid} stopOpacity="0.92" />
                    <Stop offset="1" stopColor={isDark ? colors.brandSoft : colors.brandMid} stopOpacity="0.82" />
                  </RadialGradient>
                </Defs>
                <Circle
                  cx="140"
                  cy="140"
                  fill="none"
                  opacity={isDark ? 0.28 : 0.38}
                  r={RING_RADIUS}
                  stroke={colors.dawn}
                  strokeWidth={2}
                />
                <AnimatedCircle
                  animatedProps={ringProps}
                  cx="140"
                  cy="140"
                  fill="none"
                  opacity={0.9}
                  r={RING_RADIUS}
                  stroke={colors.dawn}
                  strokeDasharray={RING_CIRCUMFERENCE}
                  strokeLinecap="round"
                  strokeWidth={2.5}
                  transform="rotate(-90 140 140)"
                />
                <Circle cx="140" cy="140" fill={`url(#${coreId})`} r="62" />
              </Svg>
            </Animated.View>

            <View pointerEvents="none" style={styles.orbCount}>
              {isPaused ? (
                <Svg fill="none" height={28} viewBox="0 0 24 24" width={28}>
                  <Path
                    d="M8.5 6.2a1 1 0 0 1 1.52-.85l9.2 5.8a1 1 0 0 1 0 1.7l-9.2 5.8a1 1 0 0 1-1.52-.85V6.2Z"
                    fill={orbTextColor}
                  />
                </Svg>
              ) : (
                <Text allowFontScaling={false} style={[scaledType(type.display), styles.countNumber, { color: orbTextColor }]}>
                  {phaseSecond}
                </Text>
              )}
            </View>
          </Pressable>
        </Animated.View>

        <View style={styles.copy}>
          <View style={[styles.phaseSlot, { minHeight: scaledType(type.display).lineHeight }]}>
            <Animated.Text
              accessibilityLiveRegion="polite"
              allowFontScaling={false}
              style={[scaledType(type.display), styles.phaseLabel, { color: colors.brand }, inhaleTextStyle]}
            >
              {content.inhale}
            </Animated.Text>
            <Animated.Text
              accessibilityLiveRegion="polite"
              allowFontScaling={false}
              style={[scaledType(type.display), styles.phaseLabel, { color: colors.brand }, exhaleTextStyle]}
            >
              {content.exhale}
            </Animated.Text>
            <Animated.Text
              allowFontScaling={false}
              style={[scaledType(type.display), styles.phaseLabel, { color: colors.inkSoft }, pausedTextStyle]}
            >
              {content.paused}
            </Animated.Text>
          </View>
          <Text allowFontScaling={false} style={[scaledType(type.body), styles.hint, { color: colors.inkSoft }]}>
            {isPaused ? content.hintPaused : content.hint}
          </Text>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <AppButton label={content.done} labelFontScale={scale} onPress={onClose} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', flexGrow: 1, gap: space.lg, justifyContent: 'center', paddingHorizontal: space.screen, paddingVertical: space.md },
  centered: { textAlign: 'center' },
  copy: { alignItems: 'center', gap: space.sm, width: '100%' },
  countNumber: { fontVariant: ['tabular-nums'], textAlign: 'center' },
  footer: { paddingBottom: space.lg, paddingHorizontal: space.screen, paddingTop: space.xs },
  header: {
    alignItems: 'center',
    gap: space.xs,
    paddingHorizontal: space.screen,
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight ?? 0) + space.lg : space.lg,
  },
  hint: { textAlign: 'center' },
  layer: { bottom: 0, left: 0, position: 'absolute', right: 0, top: 0 },
  orbCount: { alignItems: 'center', justifyContent: 'center' },
  phaseLabel: { position: 'absolute', textAlign: 'center' },
  phaseSlot: { alignItems: 'center', justifyContent: 'center', width: '100%' },
  presetChip: { alignItems: 'center', borderRadius: radii.pill, justifyContent: 'center', minHeight: 44, paddingHorizontal: space.md },
  presets: { flexDirection: 'row', gap: space.xs, marginTop: space.xs / 2 },
  screen: { flex: 1 },
  stage: { alignItems: 'center', justifyContent: 'center' },
  timerText: { fontVariant: ['tabular-nums'], textAlign: 'center' },
});
