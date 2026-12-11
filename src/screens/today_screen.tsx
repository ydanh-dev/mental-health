import * as Haptics from 'expo-haptics';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Platform, Pressable, SafeAreaView, StatusBar, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated from 'react-native-reanimated';
import { zoomIn, zoomOut } from '../styles/motion_presets';

import { AppButton } from '../components/app_button';
import { CrisisCard } from '../components/crisis_card';
import { MoodSun } from '../components/mood_sun';
import { HeroEdgeFade, TopScrollFade, useHeroScroll } from '../components/scroll_hero';
import { buildMoodInsight } from '../data/mood_history_content';
import { quoteFor } from '../data/daily_quotes';
import { pickFigure } from '../data/home_figures';
import { useCompanion } from '../styles/companion_preference';
import { todayContent as content } from '../data/today_content';
import { fonts, radii, space, type, useTheme } from '../styles/design_tokens';
import type { MoodEntry } from '../types/mood_history';

type TodayScreenProps = {
  displayName?: string;
  entries: MoodEntry[];
  onBreathe: () => void;
  onCheckIn: () => void;
  onOpenSettings: (origin: { x: number; y: number }) => void;
};

const DAY_MS = 24 * 60 * 60 * 1000;

export function TodayScreen({ displayName, entries, onBreathe, onCheckIn, onOpenSettings }: TodayScreenProps) {
  const { colors, isDark } = useTheme();
  const { width } = useWindowDimensions();
  const sunHeight = width * (340 / 360);
  const { heroStyle, onScroll, scrimStyle } = useHeroScroll(sunHeight * 0.55);
  const latest = entries[0];
  const enter = zoomIn;
  const isToday = latest ? Date.now() - new Date(latest.timestamp).getTime() < DAY_MS : false;
  const showCrisis = Boolean(latest?.isCrisis && isToday);
  const [poke, setPoke] = useState(0);
  // Mỗi lần mở app, và mỗi lần chạm, có thể đổi sang một nhân vật khác.
  const companion = useCompanion();
  const figure = useMemo(() => pickFigure(latest ? latest.who5_pct / 100 : 0.5, isDark, companion), [companion, isDark, latest, poke]);
  const [showNudge, setShowNudge] = useState(false);
  const nudge = showNudge && poke > 0 ? quoteFor(latest?.who5_pct, new Date(), poke - 1) : null;
  useEffect(() => {
    if (poke === 0) {
      return;
    }

    const timer = setTimeout(() => setShowNudge(false), 2600);

    return () => clearTimeout(timer);
  }, [poke]);

  const avatarRef = useRef<View>(null);
  const openSettings = () => {
    avatarRef.current?.measureInWindow((x, y, width, height) => onOpenSettings({ x: x + width / 2, y: y + height / 2 }));
  };
  const initial = (displayName?.trim().charAt(0) || 'S').toUpperCase();

  return (
    <View style={[styles.screen, { backgroundColor: colors.canvas }]}>
      <Animated.View pointerEvents="none" style={[styles.heroLayer, { height: sunHeight }, heroStyle]}>
        <MoodSun figure={figure} label={latest ? content.sun(latest.who5_pct) : content.empty} level={latest ? latest.who5_pct / 100 : 0.5} poke={poke} />
      </Animated.View>
      <SafeAreaView style={styles.screen}>
        <TopScrollFade style={scrimStyle} />
        <Animated.ScrollView contentContainerStyle={styles.content} onScroll={onScroll} scrollEventThrottle={16} showsVerticalScrollIndicator={false}>
          <Animated.View entering={enter(0)} style={styles.header}>
            <Text accessibilityRole="header" style={[type.title, styles.greeting, { color: colors.ink }]}>
              {content.greeting(new Date().getHours(), displayName)}
            </Text>
            <Pressable
              accessibilityLabel={content.settings}
              accessibilityRole="button"
              onPress={openSettings}
              ref={avatarRef}
              style={[styles.avatar, { backgroundColor: colors.brandSoft }]}
            >
              <Text style={[type.headline, { color: colors.brand, fontFamily: fonts.semibold }]}>{initial}</Text>
            </Pressable>
          </Animated.View>

          <Pressable
            accessibilityHint="Chạm để mặt trời nhích lên"
            accessibilityLabel="Mặt trời của bạn"
            accessibilityRole="button"
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft).catch(() => undefined);
              setPoke((value) => value + 1);
              setShowNudge(true);
            }}
            style={styles.sunSpace}
          >
            {nudge ? (
              <Animated.Text
                entering={zoomIn()}
                exiting={zoomOut}
                key={poke}
                style={[type.callout, styles.nudge, { backgroundColor: colors.surface, color: colors.ink }]}
              >
                {nudge}
              </Animated.Text>
            ) : null}
          </Pressable>

          <View style={[styles.sheet, { backgroundColor: colors.canvas }]}>
            <HeroEdgeFade height={space.lg} />
            <Animated.View entering={enter(180)} style={styles.copy}>
              <Text style={[type.headline, { color: colors.ink }]}>{latest ? content.sun(latest.who5_pct) : content.empty}</Text>
              {entries.length > 0 ? (
                <Text style={[type.body, { color: colors.inkSoft }]}>{buildMoodInsight(entries)}</Text>
              ) : null}
            </Animated.View>

            {showCrisis ? <CrisisCard /> : null}

            <Animated.View entering={enter(260)} style={styles.actions}>
              <AppButton label={latest && isToday ? content.checkinAgain : content.checkin} onPress={onCheckIn} />
              <AppButton label={content.breathe} onPress={onBreathe} variant="secondary" />
            </Animated.View>
          </View>
        </Animated.ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  actions: { gap: space.sm },
  avatar: { alignItems: 'center', borderRadius: radii.pill, height: 48, justifyContent: 'center', width: 48 },
  content: {
    gap: space.lg,
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight ?? 0) + space.md : space.md,
  },
  copy: { gap: space.xs },
  greeting: { flex: 1 },
  header: { alignItems: 'center', flexDirection: 'row', gap: space.sm, justifyContent: 'space-between', paddingHorizontal: space.screen },
  heroLayer: { left: 0, position: 'absolute', right: 0, top: 0, transformOrigin: '50% 0%' },
  screen: { flex: 1 },
  sheet: { gap: space.lg, paddingBottom: space.lg, paddingHorizontal: space.screen },
  nudge: { alignSelf: 'center', borderRadius: radii.card, maxWidth: 280, marginBottom: space.lg, overflow: 'hidden', paddingHorizontal: space.md, paddingVertical: space.xs, textAlign: 'center' },
  sunSpace: { height: 180, justifyContent: 'flex-end', paddingHorizontal: space.screen },
});
