import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, spacing, radius } from '../styles/theme';

// Simple mood icons with optional activity tags
const moods = [
  { label: '😀', value: 'happy' },
  { label: '😐', value: 'neutral' },
  { label: '😔', value: 'sad' },
  { label: '😢', value: 'cry' },
  { label: '😡', value: 'angry' },
];

const activities = [
  { label: '🧑‍💼', value: 'work' },
  { label: '💬', value: 'argument' },
  { label: '🛏️', value: 'insomnia' },
];

type MoodCheckInProps = {
  /** called when user confirms a mood (and optional activity) */
  onSelect: (mood: string, activity?: string) => void;
};

export function MoodCheckIn({ onSelect }: MoodCheckInProps) {
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [selectedActivity, setSelectedActivity] = useState<string | null>(null);

  const canContinue = !!selectedMood;

  const handleConfirm = () => {
    if (canContinue) {
      onSelect(selectedMood!, selectedActivity ?? undefined);
      // reset for next use
      setSelectedMood(null);
      setSelectedActivity(null);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Bạn cảm thấy như thế nào?</Text>
      <View style={styles.moodRow}>
        {moods.map(m => (
          <Pressable
            key={m.value}
            accessibilityRole="button"
            accessibilityState={{ selected: selectedMood === m.value }}
            onPress={() => setSelectedMood(m.value)}
            style={({ pressed }) => [
              styles.moodItem,
              selectedMood === m.value && styles.moodSelected,
              pressed && !selectedMood && styles.moodPressed,
            ]}
          >
            <Text style={styles.moodIcon}>{m.label}</Text>
          </Pressable>
        ))}
      </View>

      {selectedMood && (
        <>
          <Text style={styles.subHeader}>Hoạt động (tuỳ chọn)</Text>
          <View style={styles.activityRow}>
            {activities.map(a => (
              <Pressable
                key={a.value}
                accessibilityRole="button"
                accessibilityState={{ selected: selectedActivity === a.value }}
                onPress={() => setSelectedActivity(a.value)}
                style={({ pressed }) => [
                  styles.activityItem,
                  selectedActivity === a.value && styles.activitySelected,
                  pressed && !selectedActivity && styles.activityPressed,
                ]}
              >
                <Text style={styles.activityIcon}>{a.label}</Text>
              </Pressable>
            ))}
          </View>
        </>
      )}

      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: !canContinue }}
        disabled={!canContinue}
        onPress={handleConfirm}
        style={({ pressed }) => [
          styles.confirmBtn,
          canContinue && styles.confirmReady,
          !canContinue && styles.confirmDisabled,
          pressed && canContinue && styles.confirmPressed,
        ]}
      >
        <Text style={[styles.confirmText, canContinue && styles.confirmTextReady]}>Xác nhận</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    gap: spacing.sm,
  },
  header: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  subHeader: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textSecondary,
    marginTop: spacing.sm,
    marginBottom: spacing.xs,
  },
  moodRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: spacing.sm,
  },
  moodItem: {
    padding: spacing.xs,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceMuted,
  },
  moodSelected: {
    backgroundColor: colors.accent,
  },
  moodPressed: {
    opacity: 0.85,
  },
  moodIcon: {
    fontSize: 24,
  },
  activityRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  activityItem: {
    padding: spacing.xs,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceMuted,
  },
  activitySelected: {
    backgroundColor: colors.accent,
  },
  activityPressed: {
    opacity: 0.85,
  },
  activityIcon: {
    fontSize: 20,
  },
  confirmBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.sm,
    paddingVertical: spacing.sm,
    marginTop: spacing.md,
  },
  confirmReady: {
    backgroundColor: colors.accent,
  },
  confirmDisabled: {
    backgroundColor: colors.surfaceMuted,
    opacity: 0.6,
  },
  confirmPressed: {
    opacity: 0.9,
  },
  confirmText: {
    color: colors.onPrimary,
    fontWeight: '600',
  },
  confirmTextReady: {
    color: colors.onPrimary,
  },
});
