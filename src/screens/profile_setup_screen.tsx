import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Linking,
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Animated, { FadeInDown, ReduceMotion } from 'react-native-reanimated';

import { AppButton } from '../components/app_button';
import { AnimatedIllustration } from '../components/animated_illustration';
import { StepProgress } from '../components/step_progress';
import { minorContacts } from '../data/crisis_contacts';
import { profileSetupContent as content } from '../data/profile_setup_content';
import type { UserProfile } from '../hooks/use_user_profile';
import { fonts, motion, radii, space, type, useIllustrationHeight, useTheme } from '../styles/design_tokens';
import { normalizeDisplayName } from '../utils/display_name';

export type Step = 'age' | 'minor' | 'name';

type ProfileSetupScreenProps = {
  initialName: string;
  initialStep?: Step;
  onMinorCleared?: () => void;
  onMinorDeclared?: () => void;
  onComplete: (profile: UserProfile) => Promise<void> | void;
  onSignOut: () => void;
};

const enter = (delay: number) => FadeInDown.delay(delay).duration(motion.enter).reduceMotion(ReduceMotion.System);

export function ProfileSetupScreen({
  initialName,
  initialStep = 'name',
  onComplete,
  onMinorCleared,
  onMinorDeclared,
  onSignOut,
}: ProfileSetupScreenProps) {
  const illustrationHeight = useIllustrationHeight();
  const { colors } = useTheme();
  const [step, setStep] = useState<Step>(initialStep);
  const [name, setName] = useState(initialName);
  const [isSaving, setIsSaving] = useState(false);

  const finish = async () => {
    if (isSaving) {
      return;
    }

    setIsSaving(true);
    await onComplete({ adultConfirmedAt: new Date().toISOString(), displayName: normalizeDisplayName(name) || null });
    setIsSaving(false);
  };

  const declareMinor = () => {
    onMinorDeclared?.();
    setStep('minor');
  };

  const undoMinor = () => {
    onMinorCleared?.();
    setStep('age');
  };

  const skipName = () => {
    setName('');
    setStep('age');
  };

  const illustration = step === 'name' ? 'checkin' : step === 'age' ? 'private' : 'honest';

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.canvas }]}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.screen}>
        <ScrollView
          bounces={false}
          contentContainerStyle={styles.content}
          keyboardDismissMode="interactive"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View key={step} style={styles.body}>
            <Animated.View entering={enter(0)}>
              <AnimatedIllustration height={illustrationHeight} label="Minh họa" name={illustration} />
            </Animated.View>

            <Animated.View entering={enter(100)} style={styles.copy}>
              <Text accessibilityRole="header" style={[type.title, { color: colors.ink }]}>
                {step === 'name' ? content.name.title : step === 'age' ? content.adult.title : content.minor.title}
              </Text>
              <Text style={[type.body, { color: colors.inkSoft }]}>
                {step === 'name' ? content.name.body : step === 'age' ? content.adult.body : content.minor.body}
              </Text>
            </Animated.View>

            <Animated.View entering={enter(180)} style={styles.actions}>
              {step === 'name' && (
                <>
                  <TextInput
                    accessibilityLabel={content.name.placeholder}
                    autoCapitalize="words"
                    maxLength={30}
                    onChangeText={setName}
                    enablesReturnKeyAutomatically
                    onSubmitEditing={() => normalizeDisplayName(name) && setStep('age')}
                    placeholder={content.name.placeholder}
                    placeholderTextColor={colors.inkFaint}
                    returnKeyType="next"
                    style={[
                      styles.input,
                      { backgroundColor: colors.surface, borderColor: colors.line, color: colors.ink },
                    ]}
                    textContentType="nickname"
                    value={name}
                  />
                  <AppButton disabled={!normalizeDisplayName(name)} label={content.name.next} onPress={() => setStep('age')} />
                  <AppButton label={content.name.skip} onPress={skipName} variant="ghost" />
                </>
              )}

              {step === 'age' && (
                <>
                  <AppButton label={content.adult.confirm} loading={isSaving} onPress={finish} />
                  <AppButton label={content.adult.decline} onPress={declareMinor} variant="secondary" />
                  <AppButton label={content.back} onPress={() => setStep('name')} variant="ghost" />
                </>
              )}

              {step === 'minor' && (
                <>
                  {minorContacts.map((contact) => (
                    <AppButton
                      key={contact.tel}
                      label={contact.label}
                      onPress={() => Linking.openURL(`tel:${contact.tel}`).catch(() => undefined)}
                    />
                  ))}
                  <AppButton label={content.minor.signOut} onPress={onSignOut} variant="secondary" />
                  <AppButton label={content.minor.wrongTap} onPress={undoMinor} variant="ghost" />
                </>
              )}
            </Animated.View>

            {step !== 'minor' && (
              <View style={styles.progress}>
                <StepProgress current={step === 'name' ? 1 : 2} total={2} />
              </View>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  actions: { gap: space.sm },
  body: { flexGrow: 1, gap: space.lg, justifyContent: 'space-between' },
  content: {
    flexGrow: 1,
    paddingBottom: space.lg,
    paddingHorizontal: space.screen,
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight ?? 0) + space.md : space.md,
  },
  copy: { gap: space.xs },
  progress: { alignItems: 'center', paddingTop: space.xs },
  // Không đặt lineHeight cho TextInput: trên iOS nó làm chữ lệch xuống so với giữa ô.
  input: { borderRadius: radii.field, borderWidth: 1, fontFamily: fonts.regular, fontSize: 16, height: 52, paddingHorizontal: space.md, paddingVertical: 0, textAlignVertical: 'center' },
  screen: { flex: 1 },
});
