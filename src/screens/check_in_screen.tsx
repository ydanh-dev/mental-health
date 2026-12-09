import { useEffect, useRef, useState } from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';

import { AppButton } from '../components/app_button';
import { CrisisCard } from '../components/crisis_card';
import { OptionTile } from '../components/option_tile';
import { ProgressBar } from '../components/progress_bar';
import { StepScreen } from '../components/step_screen';
import { TypingDots } from '../components/typing_dots';
import { checkinFlowContent as content } from '../data/checkin_flow_content';
import { calculateScores, type ScoreResult } from '../hooks/use_scoring';
import { useScreening } from '../hooks/use_screening';
import { requestScreeningReflection } from '../services/screening_reflection';
import { radii, space, type, useTheme } from '../styles/design_tokens';

type CheckInScreenProps = {
  onComplete: (scores: ScoreResult) => void;
  onExit: () => void;
};

// Check-in từng câu một. Logic chấm điểm và câu an toàn nằm ở useScreening/calculateScores.
export function CheckInScreen({ onComplete, onExit }: CheckInScreenProps) {
  const { colors } = useTheme();
  const { answerCurrent, answeredCount, currentItem, data, state, totalCount } = useScreening();
  const [selected, setSelected] = useState<string | undefined>();
  const [intermissionSeen, setIntermissionSeen] = useState(false);
  const [reflection, setReflection] = useState('');
  const [scores, setScores] = useState<ScoreResult | null>(null);
  const reported = useRef(false);
  const isDone = state.currentInstrument === 'done';

  useEffect(() => {
    setSelected(undefined);
  }, [currentItem?.question.id]);

  useEffect(() => {
    if (!isDone || reported.current) {
      return;
    }

    reported.current = true;
    const next = calculateScores(state.answers);

    setScores(next);
    onComplete(next);
    requestScreeningReflection(state.answers, next)
      .then(setReflection)
      .catch(() => setReflection(''));
  }, [isDone, onComplete, state.answers]);

  if (isDone) {
    return (
      <SafeAreaView style={[styles.screen, { backgroundColor: colors.canvas }]}>
        <ScrollView contentContainerStyle={styles.doneContent}>
          <Text accessibilityRole="header" style={[type.title, { color: colors.ink }]}>
            {content.reflectionTitle}
          </Text>
          <View style={[styles.reflection, { backgroundColor: colors.surface, borderColor: colors.line }]}>
            {reflection ? (
              <Text style={[type.body, { color: colors.ink }]}>{reflection}</Text>
            ) : (
              <View style={styles.loading}>
                <TypingDots />
                <Text style={[type.callout, { color: colors.inkSoft }]}>{content.reflectionLoading}</Text>
              </View>
            )}
          </View>
          {scores?.isCrisis ? <CrisisCard /> : null}
        </ScrollView>
        <View style={styles.footer}>
          <AppButton label={content.done} onPress={onExit} />
        </View>
      </SafeAreaView>
    );
  }

  if (state.flags.needsDeepScreening && answeredCount >= 5 && !intermissionSeen) {
    return (
      <StepScreen
        description={content.intermission.body}
        onPrimary={() => setIntermissionSeen(true)}
        primaryLabel={content.intermission.next}
        title={content.intermission.title}
      >
        <View />
      </StepScreen>
    );
  }

  if (!currentItem) {
    return <View style={{ backgroundColor: colors.canvas, flex: 1 }} />;
  }

  const options = data.scales[currentItem.question.scale].options;
  const isSensitive = Boolean(currentItem.question.sensitive);

  return (
    <StepScreen
      description={isSensitive ? content.safetyLead : answeredCount === 0 ? content.intro : undefined}
      isPrimaryDisabled={!selected}
      key={currentItem.question.id}
      onPrimary={() => selected && answerCurrent(selected)}
      onSecondary={onExit}
      primaryLabel={content.continue}
      secondaryLabel={content.exit}
      title={currentItem.question.text}
    >
      <ProgressBar
        label={`Đã qua ${answeredCount} trên ${totalCount} câu`}
        value={totalCount ? answeredCount / totalCount : 0}
      />
      {options.map((option) => (
        <OptionTile
          isSelected={selected === option.value}
          key={option.value}
          onPress={() => setSelected(option.value)}
          title={option.label}
        />
      ))}
    </StepScreen>
  );
}

const styles = StyleSheet.create({
  doneContent: { gap: space.lg, padding: space.screen },
  footer: { padding: space.screen },
  loading: { gap: space.sm },
  reflection: { borderRadius: radii.card, borderWidth: 1, padding: space.md },
  screen: { flex: 1 },
});
