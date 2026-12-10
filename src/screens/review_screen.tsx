import { useState } from 'react';
import { Image, Platform, Pressable, SafeAreaView, ScrollView, StatusBar, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { AmbientGlow } from '../components/ambient_glow';
import { Landscape } from '../components/landscape';
import { figureSource, moodFigure } from '../data/home_figures';
import { buildMoodInsight, getEntriesForMonth, getMonthRange } from '../data/mood_history_content';
import { reviewContent as content, timePeriodLabels, todayContent } from '../data/today_content';
import { fonts, radii, space, type, useTheme } from '../styles/design_tokens';
import { zoomIn } from '../styles/motion_presets';
import type { MoodEntry } from '../types/mood_history';

type ReviewScreenProps = {
  entries: MoodEntry[];
};

const WEEKDAYS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

// "Vườn tháng này": mỗi ngày đã ghi là một bé nhỏ có biểu cảm theo ngày đó, ngày chưa ghi chỉ là một chấm mờ. Không thẻ, không viền.
export function ReviewScreen({ entries }: ReviewScreenProps) {
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const [monthOffset, setMonthOffset] = useState(0);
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

  if (entries.length === 0) {
    const heroHeight = width * 0.62;

    return (
      <View style={[styles.screen, { backgroundColor: colors.canvas }]}>
        <Landscape>
          <Image source={figureSource('cloud_calm')} style={styles.emptyFigure} />
        </Landscape>
        <SafeAreaView style={styles.screen}>
          <View style={[styles.emptyWrap, { paddingTop: heroHeight - space.md }]}>
            <Text accessibilityRole="header" style={[type.title, { color: colors.ink }]}>{content.title}</Text>
            <Text style={[type.body, { color: colors.inkSoft }]}>{content.empty}</Text>
          </View>
        </SafeAreaView>
      </View>
    );
  }

  return (
    <View style={[styles.screen, { backgroundColor: colors.canvas }]}>
      <AmbientGlow />
      <SafeAreaView style={styles.screen}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <Text accessibilityRole="header" style={[type.title, { color: colors.ink }]}>{content.title}</Text>
          <Text style={[type.body, { color: colors.inkSoft }]}>{buildMoodInsight(entries)}</Text>

          <View style={styles.month}>
            <View style={styles.monthRow}>
              <Pressable accessibilityLabel="Tháng trước" accessibilityRole="button" onPress={() => setMonthOffset(monthOffset - 1)} style={[styles.nav, { backgroundColor: colors.brandSoft }]}>
                <Chevron color={colors.brand} direction="left" />
              </Pressable>
              <View style={styles.monthCopy}>
                <Text style={[type.headline, { color: colors.ink }]}>{`Tháng ${start.getMonth() + 1}, ${start.getFullYear()}`}</Text>
                <Text style={[type.caption, { color: colors.inkSoft }]}>
                  {byDay.size > 0 ? `Mình gặp bạn ${byDay.size} ngày` : 'Tháng này mình chưa gặp nhau'}
                </Text>
              </View>
              <Pressable
                accessibilityLabel="Tháng sau"
                accessibilityRole="button"
                accessibilityState={{ disabled: monthOffset >= 0 }}
                disabled={monthOffset >= 0}
                onPress={() => setMonthOffset(monthOffset + 1)}
                style={[styles.nav, { backgroundColor: colors.brandSoft }, monthOffset >= 0 && { opacity: 0.4 }]}
              >
                <Chevron color={colors.brand} direction="right" />
              </Pressable>
            </View>

            <View style={styles.week}>
              {WEEKDAYS.map((day) => (
                <View key={day} style={styles.weekday}>
                  <Text style={[type.caption, { color: colors.inkFaint }]}>{day}</Text>
                </View>
              ))}
            </View>
            {weeks.map((week, weekIndex) => (
              <View key={`${monthOffset}-${weekIndex}`} style={styles.week}>
                {week.map((day, dayIndex) => {
                  const entry = day ? byDay.get(day) : undefined;
                  const isToday = day === todayDay;

                  return (
                    <View key={dayIndex} style={styles.col}>
                      {day ? (
                        <View accessibilityLabel={entry ? `Ngày ${day}: ${todayContent.sun(entry.who5_pct)}` : `Ngày ${day}: chưa ghi`} accessible style={styles.cell}>
                          {entry ? (
                            <Animated.View entering={zoomIn(weekIndex * 50 + dayIndex * 10)}>
                              <Image source={moodFigure(entry.who5_pct)} style={styles.figure} />
                            </Animated.View>
                          ) : (
                            <View style={styles.figure}>
                              <View style={[styles.emptyDot, { backgroundColor: isToday ? colors.dawn : colors.line }]} />
                            </View>
                          )}
                          <Text style={[type.caption, { color: isToday ? colors.brand : colors.inkSoft, fontFamily: isToday ? fonts.semibold : fonts.regular }]}>{day}</Text>
                        </View>
                      ) : null}
                    </View>
                  );
                })}
              </View>
            ))}
          </View>

          <Text style={[type.headline, styles.recent, { color: colors.ink }]}>{content.recent}</Text>
          <View style={styles.timeline}>
            <View style={[styles.timelineLine, { backgroundColor: colors.brandSoft }]} />
            {entries.slice(0, 8).map((entry) => {
              const date = new Date(entry.timestamp);

              return (
                <View key={entry.id} style={styles.row}>
                  <View style={[styles.rowFigure, { backgroundColor: colors.canvas }]}>
                    <Image source={moodFigure(entry.who5_pct)} style={styles.rowImage} />
                  </View>
                  <View style={styles.rowCopy}>
                    <Text style={[type.body, { color: colors.ink, fontFamily: fonts.medium }]}>{todayContent.sun(entry.who5_pct)}</Text>
                    <Text style={[type.caption, { color: colors.inkSoft }]}>
                      {`${date.getDate()} tháng ${date.getMonth() + 1} · ${timePeriodLabels[entry.timePeriod] ?? ''}`}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

function Chevron({ color, direction }: { color: string; direction: 'left' | 'right' }) {
  return (
    <Svg fill="none" height={18} viewBox="0 0 24 24" width={18}>
      <Path d={direction === 'left' ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'} stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} />
    </Svg>
  );
}

const styles = StyleSheet.create({
  cell: { alignItems: 'center', gap: 2 },
  col: { alignItems: 'center', flex: 1, justifyContent: 'center' },
  content: {
    gap: space.md,
    paddingBottom: 120,
    paddingHorizontal: space.screen,
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight ?? 0) + space.md : space.md,
  },
  emptyDot: { borderRadius: 3, height: 6, width: 6 },
  emptyFigure: { height: 180, marginTop: -16, width: 180 },
  emptyWrap: { flex: 1, gap: space.sm, paddingHorizontal: space.screen },
  figure: { alignItems: 'center', height: 40, justifyContent: 'center', width: 40 },
  month: { gap: space.xs, marginTop: space.sm },
  monthCopy: { alignItems: 'center', gap: 2 },
  monthRow: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', marginBottom: space.xs },
  nav: { alignItems: 'center', borderRadius: radii.pill, height: 40, justifyContent: 'center', width: 40 },
  recent: { marginTop: space.md },
  row: { alignItems: 'center', flexDirection: 'row', gap: space.sm, paddingVertical: space.xs },
  rowCopy: { flex: 1, gap: 2 },
  rowFigure: { alignItems: 'center', borderRadius: radii.pill, height: 44, justifyContent: 'center', width: 44 },
  rowImage: { height: 44, width: 44 },
  screen: { flex: 1 },
  timeline: { gap: space.xs, position: 'relative' },
  timelineLine: { bottom: 22, left: 21, position: 'absolute', top: 22, width: 2 },
  week: { flexDirection: 'row' },
  weekday: { alignItems: 'center', flex: 1, paddingBottom: 2 },
});
