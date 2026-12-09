import { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, SafeAreaView, ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, FadeInRight, ReduceMotion } from 'react-native-reanimated';

import { AppButton } from '../components/app_button';
import { CrisisCard } from '../components/crisis_card';
import { ProgressBar } from '../components/progress_bar';
import { ScaleDial } from '../components/scale_dial';
import { StepScreen } from '../components/step_screen';
import { TypingDots } from '../components/typing_dots';
import { checkinFlowContent as content } from '../data/checkin_flow_content';
import { calculateScores, type ScoreResult } from '../hooks/use_scoring';
import { useScreening } from '../hooks/use_screening';
import { requestScreeningReflection } from '../services/screening_reflection';
import { fonts, motion, radii, space, type, useTheme } from '../styles/design_tokens';

type CheckInScreenProps = {
  onComplete: (scores: ScoreResult) => void;
  onExit: () => void;
};

// Check-in từng câu một. Chọn xong là qua câu tiếp; riêng câu nhạy cảm thì phải bấm "Tiếp tục" để không lỡ tay.
export function CheckInScreen({ onComplete, onExit }: CheckInScreenProps) {
  const { colors } = useTheme();
  const { answerCurrent, answeredCount, currentItem, data, goBack, state, totalCount } = useScreening();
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
  const lead = isSensitive ? content.safetyLead : answeredCount === 0 ? content.intro : undefined;
  const chapter = content.chapters[currentItem.instrument.id];
  // Thang hiển thị từ nhiều nhất (trên) đến ít nhất (dưới).
  const dialOptions = currentItem.question.scale === 'frequency_4' ? [...options].reverse() : options;

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.canvas }]}>
      <View style={styles.topBar}>
        {answeredCount > 0 ? <TextAction label={content.back} onPress={goBack} /> : <View />}
        <TextAction label={content.exit} onPress={onExit} />
      </View>

      <View style={styles.progress}>
        <ProgressBar
          label={`Đã qua ${answeredCount} trên ${totalCount} câu`}
          value={totalCount ? answeredCount / totalCount : 0}
        />
      </View>

      <Animated.View
        entering={FadeInRight.springify().damping(18).reduceMotion(ReduceMotion.System)}
        key={currentItem.question.id}
        style={styles.page}
      >
        <View style={styles.question}>
          <Text style={[type.caption, { color: colors.brand }]}>{chapter}</Text>
          <Text accessibilityRole="header" style={[styles.questionText, { color: colors.ink }]}>
            {currentItem.question.text}
          </Text>
          {lead ? <Text style={[type.callout, { color: colors.inkSoft }]}>{lead}</Text> : null}
        </View>

        <ScrollView contentContainerStyle={styles.dial} showsVerticalScrollIndicator={false}>
          <ScaleDial onChange={(value) => setSelected(value ?? undefined)} options={dialOptions} />
        </ScrollView>
      </Animated.View>

      <View style={styles.footer}>
        <AppButton
          disabled={!selected}
          label={selected ? content.continue : content.pickHint}
          onPress={() => selected && answerCurrent(selected)}
        />
      </View>
    </SafeAreaView>
  );
}

function TextAction({ label, onPress }: { label: string; onPress: () => void }) {
  const { colors } = useTheme();

  return (
    <Pressable accessibilityRole="button" hitSlop={8} onPress={onPress} style={styles.action}>
      <Text style={[type.callout, { color: colors.brand, fontFamily: fonts.semibold }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  action: { alignItems: 'center', justifyContent: 'center', minHeight: 44, paddingHorizontal: space.xs },
  answers: { gap: space.xs + 2 },
  doneContent: { gap: space.lg, padding: space.screen },
  footer: { padding: space.screen },
  loading: { gap: space.sm },
  progress: { paddingHorizontal: space.screen },
  dial: { paddingBottom: space.md, paddingLeft: space.screen + 20, paddingRight: space.screen, paddingTop: space.md },
  page: { flex: 1 },
  question: { gap: space.xs, paddingHorizontal: space.screen, paddingTop: space.md },
  questionText: { fontFamily: fonts.semibold, fontSize: 20, lineHeight: 28 },
  reflection: { borderRadius: radii.card, borderWidth: 1, padding: space.md },
  screen: { flex: 1 },
  topBar: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: space.sm,
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight ?? 0) : 0,
  },
});
