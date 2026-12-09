import { useState } from 'react';
import { Platform, Pressable, SafeAreaView, ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';

import { Illustration } from '../components/illustration';
import { buildMoodInsight, getEntriesForMonth, getMonthRange } from '../data/mood_history_content';
import { reviewContent as content, timePeriodLabels, todayContent } from '../data/today_content';
import { fonts, radii, space, type, useTheme, type ThemeColors } from '../styles/design_tokens';
import type { MoodEntry } from '../types/mood_history';

type ReviewScreenProps = {
  entries: MoodEntry[];
};

const WEEKDAYS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

function levelColor(colors: ThemeColors, pct: number) {
  return pct >= 72 ? colors.dawn : pct >= 50 ? colors.brandMid : colors.brand;
}

export function ReviewScreen({ entries }: ReviewScreenProps) {
  const { colors } = useTheme();
  const [monthOffset, setMonthOffset] = useState(0);
  const { start } = getMonthRange(monthOffset);
  const monthEntries = getEntriesForMonth(entries, monthOffset);
  const daysInMonth = new Date(start.getFullYear(), start.getMonth() + 1, 0).getDate();
  const lead = (start.getDay() + 6) % 7;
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
    return (
      <SafeAreaView style={[styles.screen, { backgroundColor: colors.canvas }]}>
        <View style={styles.emptyWrap}>
          <Text accessibilityRole="header" style={[type.title, { color: colors.ink }]}>{content.title}</Text>
          <View style={styles.emptyArt}>
            <Illustration label="Một người đang viết nhật ký" name="checkin" />
          </View>
          <Text style={[type.body, { color: colors.inkSoft }]}>{content.empty}</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.canvas }]}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text accessibilityRole="header" style={[type.title, { color: colors.ink }]}>{content.title}</Text>
        <Text style={[type.body, { color: colors.inkSoft }]}>{buildMoodInsight(entries)}</Text>

        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.line }]}>
          <View style={styles.monthRow}>
            <Pressable accessibilityLabel="Tháng trước" accessibilityRole="button" onPress={() => setMonthOffset(monthOffset - 1)} style={styles.nav}>
              <Text style={[type.headline, { color: colors.brand }]}>‹</Text>
            </Pressable>
            <Text style={[type.headline, { color: colors.ink }]}>{`Tháng ${start.getMonth() + 1} ${start.getFullYear()}`}</Text>
            <Pressable
              accessibilityLabel="Tháng sau"
              accessibilityRole="button"
              accessibilityState={{ disabled: monthOffset >= 0 }}
              disabled={monthOffset >= 0}
              onPress={() => setMonthOffset(monthOffset + 1)}
              style={[styles.nav, monthOffset >= 0 && { opacity: 0.35 }]}
            >
              <Text style={[type.headline, { color: colors.brand }]}>›</Text>
            </Pressable>
          </View>

          <View>
            <View style={styles.week}>
              {WEEKDAYS.map((day) => (
                <View key={day} style={styles.col}>
                  <Text style={[type.caption, { color: colors.inkSoft }]}>{day}</Text>
                </View>
              ))}
            </View>
            {weeks.map((week, weekIndex) => (
              <View key={weekIndex} style={styles.week}>
                {week.map((day, dayIndex) => {
                  const entry = day ? byDay.get(day) : undefined;

                  return (
                    <View key={dayIndex} style={styles.col}>
                      {day ? (
                        <View
                          accessibilityLabel={entry ? `Ngày ${day}: ${todayContent.sun(entry.who5_pct)}` : `Ngày ${day}: chưa ghi`}
                          accessible
                          style={[
                            styles.day,
                            { backgroundColor: entry ? levelColor(colors, entry.who5_pct) : colors.brandSoft, opacity: entry ? 1 : 0.55 },
                          ]}
                        >
                          <Text style={[type.caption, { color: entry ? colors.onBrand : colors.inkSoft }]}>{day}</Text>
                        </View>
                      ) : null}
                    </View>
                  );
                })}
              </View>
            ))}
          </View>
          <Text style={[type.caption, { color: colors.inkSoft }]}>{content.legend}</Text>
        </View>

        <Text style={[type.headline, { color: colors.ink }]}>{content.recent}</Text>
        {entries.slice(0, 8).map((entry) => {
          const date = new Date(entry.timestamp);

          return (
            <View key={entry.id} style={[styles.row, { backgroundColor: colors.surface, borderColor: colors.line }]}>
              <View style={[styles.dot, { backgroundColor: levelColor(colors, entry.who5_pct) }]} />
              <View style={styles.rowCopy}>
                <Text style={[type.body, { color: colors.ink, fontFamily: fonts.medium }]}>{todayContent.sun(entry.who5_pct)}</Text>
                <Text style={[type.caption, { color: colors.inkSoft }]}>
                  {`${date.getDate()}/${date.getMonth() + 1} · ${timePeriodLabels[entry.timePeriod] ?? ''}`}
                </Text>
              </View>
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radii.card, borderWidth: 1, gap: space.sm, padding: space.md },
  col: { alignItems: 'center', flex: 1, justifyContent: 'center', minHeight: 44 },
  content: {
    gap: space.md,
    paddingBottom: space.lg,
    paddingHorizontal: space.screen,
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight ?? 0) + space.md : space.md,
  },
  day: { alignItems: 'center', borderRadius: 10, height: 38, justifyContent: 'center', width: 38 },
  dot: { borderRadius: 7, height: 14, width: 14 },
  emptyArt: { height: 240, width: '100%' },
  emptyWrap: { flex: 1, gap: space.md, padding: space.screen },
  week: { flexDirection: 'row' },
  monthRow: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' },
  nav: { alignItems: 'center', height: 44, justifyContent: 'center', width: 44 },
  row: { alignItems: 'center', borderRadius: radii.card, borderWidth: 1, flexDirection: 'row', gap: space.sm, padding: space.md },
  rowCopy: { flex: 1, gap: 2 },
  screen: { flex: 1 },
});
