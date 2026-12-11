import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import { Platform, Pressable, SafeAreaView, StatusBar, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { AmbientGlow } from '../components/ambient_glow';
import { Landscape } from '../components/landscape';
import { HeroEdgeFade, TopScrollFade, useHeroScroll } from '../components/scroll_hero';
import { pickFigure } from '../data/home_figures';
import { buildMoodInsight, getEntriesForMonth, getMonthRange } from '../data/mood_history_content';
import { reviewContent as content, timePeriodLabels } from '../data/today_content';
import { fonts, radii, space, type, useTheme, type ThemeColors } from '../styles/design_tokens';
import type { MoodEntry } from '../types/mood_history';

type ReviewScreenProps = {
  entries: MoodEntry[];
};

const WEEKDAYS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

function moodTone(who5Pct: number, colors: ThemeColors, isDark: boolean) {
  if (who5Pct >= 72) {
    return {
      bg: colors.dawn,
      border: colors.dawn,
      text: isDark ? colors.onBrand : colors.ink,
    };
  }

  if (who5Pct >= 50) {
    return {
      bg: colors.brandMid,
      border: colors.brandMid,
      text: isDark ? colors.onBrand : colors.ink,
    };
  }

  return {
    bg: colors.brandSoft,
    border: colors.line,
    text: colors.ink,
  };
}

// "Vườn tháng này": bố cục thoáng trực tiếp trên nền canvas, phân cấp bằng chữ, khoảng cách và thang màu một tông (hạn chế đóng khung và icon thừa).
export function ReviewScreen({ entries }: ReviewScreenProps) {
  const { colors, isDark } = useTheme();
  const { fontScale, width } = useWindowDimensions();
  const emptyHeroHeight = width * 0.62;
  const glowHeight = width * (260 / 360);
  const { heroStyle: emptyHeroStyle, onScroll: onEmptyScroll, scrimStyle: emptyScrimStyle } = useHeroScroll(emptyHeroHeight * 0.65);
  const { heroStyle, onScroll, scrimStyle } = useHeroScroll(glowHeight * 0.65);
  const [monthOffset, setMonthOffset] = useState(0);
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const scale = Math.min(fontScale, 2);
  const scaledType = (style: (typeof type)[keyof typeof type]) => ({
    ...style,
    fontSize: style.fontSize * scale,
    lineHeight: style.lineHeight * scale,
  });

  if (entries.length === 0) {
    return (
      <View style={[styles.screen, { backgroundColor: colors.canvas }]}>
        <Animated.View pointerEvents="none" style={[styles.heroLayer, { height: emptyHeroHeight }, emptyHeroStyle]}>
          <Landscape figure={pickFigure(0.6, isDark, 'cloud')} />
        </Animated.View>
        <SafeAreaView style={styles.screen}>
          <TopScrollFade style={emptyScrimStyle} />
          <Animated.ScrollView
            contentContainerStyle={styles.emptyScroll}
            onScroll={onEmptyScroll}
            scrollEventThrottle={16}
            showsVerticalScrollIndicator={false}
          >
            <View style={{ height: emptyHeroHeight - space.md }} />
            <View style={[styles.emptySheet, { backgroundColor: colors.canvas }]}>
              <HeroEdgeFade height={space.lg} />
              <Text accessibilityRole="header" allowFontScaling={false} style={[scaledType(type.title), { color: colors.ink }]}>
                {content.title}
              </Text>
              <Text allowFontScaling={false} style={[scaledType(type.body), { color: colors.inkSoft }]}>
                {content.empty}
              </Text>
            </View>
          </Animated.ScrollView>
        </SafeAreaView>
      </View>
    );
  }

  const { start } = getMonthRange(monthOffset);
  const monthEntries = getEntriesForMonth(entries, monthOffset);
  const daysInMonth = new Date(start.getFullYear(), start.getMonth() + 1, 0).getDate();
  const lead = (start.getDay() + 6) % 7;
  const today = new Date();
  const todayDay = monthOffset === 0 ? today.getDate() : -1;
  const cells: Array<number | null> = [...Array(lead).fill(null), ...Array.from({ length: daysInMonth }, (_, index) => index + 1)];
  const weeks: Array<Array<number | null>> = [];

  for (let index = 0; index < cells.length; index += 7) {
    const row = cells.slice(index, index + 7);

    weeks.push([...row, ...Array(7 - row.length).fill(null)]);
  }

  const byDay = new Map<number, MoodEntry>();

  for (const entry of [...monthEntries].reverse()) {
    byDay.set(new Date(entry.timestamp).getDate(), entry);
  }

  const latestDayInMonth = monthEntries[0] ? new Date(monthEntries[0].timestamp).getDate() : null;
  const activeDay = selectedDay !== null && byDay.has(selectedDay) ? selectedDay : latestDayInMonth;
  const activeEntry = activeDay !== null ? byDay.get(activeDay) ?? null : null;

  const changeMonth = (delta: number) => {
    Haptics.selectionAsync().catch(() => undefined);
    setSelectedDay(null);
    setMonthOffset((current) => current + delta);
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.canvas }]}>
      <Animated.View pointerEvents="none" style={[styles.heroLayer, { height: glowHeight }, heroStyle]}>
        <AmbientGlow />
      </Animated.View>
      <SafeAreaView style={styles.screen}>
        <TopScrollFade style={scrimStyle} />
        <Animated.ScrollView
          contentContainerStyle={styles.content}
          onScroll={onScroll}
          scrollEventThrottle={16}
          showsVerticalScrollIndicator={false}
        >
        <View style={styles.header}>
          <Text accessibilityRole="header" allowFontScaling={false} style={[scaledType(type.title), { color: colors.ink }]}>
            {content.title}
          </Text>
          <Text allowFontScaling={false} style={[scaledType(type.callout), { color: colors.inkSoft }]}>
            {buildMoodInsight(entries)}
          </Text>
        </View>

        <View style={styles.calendar}>
          <View style={styles.monthRow}>
            <Pressable
              accessibilityLabel={content.prevMonth}
              accessibilityRole="button"
              onPress={() => changeMonth(-1)}
              style={({ pressed }) => [styles.nav, pressed && styles.dimmed]}
            >
              <Chevron color={colors.brand} direction="left" />
            </Pressable>
            <View style={styles.monthCopy}>
              <Text allowFontScaling={false} style={[scaledType(type.headline), { color: colors.ink }]}>
                {`Tháng ${start.getMonth() + 1}, ${start.getFullYear()}`}
              </Text>
              <Text allowFontScaling={false} style={[scaledType(type.caption), { color: colors.inkSoft }]}>
                {content.monthCount(byDay.size)}
              </Text>
            </View>
            <Pressable
              accessibilityLabel={content.nextMonth}
              accessibilityRole="button"
              accessibilityState={{ disabled: monthOffset >= 0 }}
              disabled={monthOffset >= 0}
              onPress={() => changeMonth(1)}
              style={({ pressed }) => [styles.nav, monthOffset >= 0 && styles.navDisabled, pressed && styles.dimmed]}
            >
              <Chevron color={colors.brand} direction="right" />
            </Pressable>
          </View>

          <View style={styles.week}>
            {WEEKDAYS.map((day) => (
              <View key={day} style={styles.weekday}>
                <Text allowFontScaling={false} style={[scaledType(type.caption), { color: colors.inkFaint }]}>
                  {day}
                </Text>
              </View>
            ))}
          </View>

          <View style={styles.grid}>
            {weeks.map((week, weekIndex) => (
              <View key={`${monthOffset}-${weekIndex}`} style={styles.week}>
                {week.map((day, dayIndex) => {
                  const entry = day ? byDay.get(day) : undefined;
                  const isToday = day === todayDay;
                  const isSelected = day !== null && day === activeDay && Boolean(entry);
                  const tone = entry ? moodTone(entry.who5_pct, colors, isDark) : null;

                  return (
                    <View key={dayIndex} style={styles.col}>
                      {day ? (
                        entry && tone ? (
                          <Pressable
                            accessibilityLabel={`Ngày ${day}: ${content.moodLabel(entry.who5_pct)}`}
                            accessibilityRole="button"
                            accessibilityState={{ selected: isSelected }}
                            onPress={() => {
                              Haptics.selectionAsync().catch(() => undefined);
                              setSelectedDay(day);
                            }}
                            style={styles.cellTouch}
                          >
                            <View style={[styles.selectFrame, isSelected && { borderColor: colors.brand }]}>
                              <View
                                style={[
                                  styles.dayTile,
                                  {
                                    backgroundColor: tone.bg,
                                    borderColor: tone.border,
                                    borderWidth: entry.who5_pct < 50 ? 1 : 0,
                                  },
                                ]}
                              >
                                <Text allowFontScaling={false} style={[type.caption, { color: tone.text, fontFamily: fonts.semibold }]}>
                                  {day}
                                </Text>
                                {isToday ? <View style={[styles.todayBar, { backgroundColor: tone.text }]} /> : null}
                              </View>
                            </View>
                          </Pressable>
                        ) : (
                          <View accessibilityLabel={`Ngày ${day}: chưa ghi`} accessible style={styles.cellTouch}>
                            <View style={[styles.dayEmpty, isToday && { backgroundColor: colors.brandSoft }]}>
                              <Text
                                allowFontScaling={false}
                                style={[
                                  type.caption,
                                  {
                                    color: isToday ? colors.brand : colors.inkFaint,
                                    fontFamily: isToday ? fonts.semibold : fonts.regular,
                                  },
                                ]}
                              >
                                {day}
                              </Text>
                            </View>
                          </View>
                        )
                      ) : null}
                    </View>
                  );
                })}
              </View>
            ))}
          </View>

          {activeEntry && activeDay !== null ? (
            <View style={[styles.detailRow, { borderTopColor: colors.line }]}>
              <Text allowFontScaling={false} style={[scaledType(type.caption), { color: colors.inkSoft }]}>
                {`${activeDay} tháng ${start.getMonth() + 1} · ${timePeriodLabels[activeEntry.timePeriod] ?? ''}`}
              </Text>
              <Text allowFontScaling={false} style={[scaledType(type.body), { color: colors.ink, fontFamily: fonts.medium }]}>
                {content.moodLabel(activeEntry.who5_pct)}
              </Text>
            </View>
          ) : (
            <Text allowFontScaling={false} style={[scaledType(type.caption), styles.monthEmpty, { color: colors.inkSoft }]}>
              {content.monthEmpty}
            </Text>
          )}

          <Text allowFontScaling={false} style={[scaledType(type.caption), { color: colors.inkFaint }]}>
            {content.legend}
          </Text>
        </View>

        <View style={styles.recentSection}>
          <Text allowFontScaling={false} style={[scaledType(type.headline), { color: colors.ink }]}>
            {content.recent}
          </Text>

          <View>
            {entries.slice(0, 8).map((entry, index, list) => {
              const date = new Date(entry.timestamp);
              const tone = moodTone(entry.who5_pct, colors, isDark);
              const isLast = index === list.length - 1;

              return (
                <View
                  key={entry.id}
                  style={[
                    styles.recentRow,
                    !isLast && { borderBottomColor: colors.line, borderBottomWidth: StyleSheet.hairlineWidth },
                  ]}
                >
                  <View
                    style={[
                      styles.recentDot,
                      {
                        backgroundColor: tone.bg,
                        borderColor: tone.border,
                        borderWidth: entry.who5_pct < 50 ? 1 : 0,
                      },
                    ]}
                  />
                  <View style={styles.recentCopy}>
                    <Text allowFontScaling={false} style={[scaledType(type.body), { color: colors.ink, fontFamily: fonts.medium }]}>
                      {content.moodLabel(entry.who5_pct)}
                    </Text>
                    <Text allowFontScaling={false} style={[scaledType(type.caption), { color: colors.inkSoft }]}>
                      {`${date.getDate()} tháng ${date.getMonth() + 1} · ${timePeriodLabels[entry.timePeriod] ?? ''}`}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        </View>
      </Animated.ScrollView>
      </SafeAreaView>
    </View>
  );
}

function Chevron({ color, direction }: { color: string; direction: 'left' | 'right' }) {
  return (
    <Svg fill="none" height={20} viewBox="0 0 24 24" width={20}>
      <Path d={direction === 'left' ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'} stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} />
    </Svg>
  );
}

const styles = StyleSheet.create({
  calendar: { gap: space.md },
  cellTouch: { alignItems: 'center', height: 44, justifyContent: 'center', width: 44 },
  col: { alignItems: 'center', flex: 1, justifyContent: 'center' },
  content: {
    gap: space.xl,
    paddingBottom: space.xl,
    paddingHorizontal: space.screen,
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight ?? 0) + space.md : space.md,
  },
  dayEmpty: { alignItems: 'center', borderRadius: radii.field, height: 36, justifyContent: 'center', width: 36 },
  dayTile: { alignItems: 'center', borderRadius: radii.field - 2, height: 36, justifyContent: 'center', width: 36 },
  detailRow: { borderTopWidth: StyleSheet.hairlineWidth, gap: 2, paddingTop: space.sm },
  dimmed: { opacity: 0.55 },
  emptyScroll: { flexGrow: 1 },
  emptySheet: { flex: 1, gap: space.sm, paddingBottom: space.xl, paddingHorizontal: space.screen, paddingTop: space.xs },
  grid: { gap: space.xs / 2 },
  header: { gap: space.xs },
  heroLayer: { left: 0, position: 'absolute', right: 0, top: 0, transformOrigin: '50% 0%' },
  monthCopy: { alignItems: 'center', flex: 1, gap: 2 },
  monthEmpty: { textAlign: 'center' },
  monthRow: { alignItems: 'center', flexDirection: 'row', gap: space.xs, justifyContent: 'space-between' },
  nav: { alignItems: 'center', height: 44, justifyContent: 'center', width: 44 },
  navDisabled: { opacity: 0.3 },
  recentCopy: { flex: 1, gap: 2 },
  recentDot: { borderRadius: radii.pill, height: 10, marginTop: 7, width: 10 },
  recentRow: { alignItems: 'flex-start', flexDirection: 'row', gap: space.sm, paddingVertical: space.md },
  recentSection: { gap: space.xs },
  screen: { flex: 1 },
  selectFrame: { alignItems: 'center', borderColor: 'transparent', borderRadius: radii.field + 1, borderWidth: 1.5, height: 42, justifyContent: 'center', width: 42 },
  todayBar: { borderRadius: radii.pill, bottom: 4, height: 2, position: 'absolute', width: 10 },
  week: { flexDirection: 'row' },
  weekday: { alignItems: 'center', flex: 1, paddingBottom: space.xs / 2 },
});
