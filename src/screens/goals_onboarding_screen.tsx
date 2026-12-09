import { useState } from 'react';

import { OptionTile } from '../components/option_tile';
import { StepScreen } from '../components/step_screen';
import {
  onboardingContent,
  onboardingGoals,
  onboardingSleepHabits,
  onboardingTriggers,
} from '../data/onboarding_content';
import type { OnboardingGoal, OnboardingProfile, OnboardingTrigger, SleepHabit } from '../types/onboarding';

type GoalsOnboardingScreenProps = {
  onComplete: (profile: OnboardingProfile) => void;
  onSkip: () => void;
};

const MAX_GOALS = 2;

function toggle<T>(list: T[], item: T, max?: number) {
  if (list.includes(item)) {
    return list.filter((value) => value !== item);
  }

  return max && list.length >= max ? [...list.slice(1), item] : [...list, item];
}

// Ba câu ngắn để phần trò chuyện đi đúng nhịp. Mỗi câu một màn, bỏ qua được.
export function GoalsOnboardingScreen({ onComplete, onSkip }: GoalsOnboardingScreenProps) {
  const [step, setStep] = useState(0);
  const [goals, setGoals] = useState<OnboardingGoal[]>([]);
  const [triggers, setTriggers] = useState<OnboardingTrigger[]>([]);
  const [sleepHabit, setSleepHabit] = useState<SleepHabit | null>(null);
  const meta = onboardingContent.steps[step];
  const isLast = step === onboardingContent.steps.length - 1;

  const next = () => {
    if (!isLast) {
      setStep(step + 1);
      return;
    }

    onComplete({ completedAt: new Date().toISOString(), goals, sleepHabit, triggers });
  };

  return (
    <StepScreen
      description={meta.description}
      onBack={step > 0 ? () => setStep(step - 1) : undefined}
      onPrimary={next}
      onSecondary={onSkip}
      primaryLabel={isLast ? onboardingContent.action.finish : onboardingContent.action.next}
      progress={{ current: step + 1, total: onboardingContent.steps.length }}
      secondaryLabel={onboardingContent.action.skip}
      title={meta.title}
    >
      {step === 0 &&
        onboardingGoals.map((item) => (
          <OptionTile
            body={item.body}
            isSelected={goals.includes(item.id)}
            key={item.id}
            mode="multi"
            onPress={() => setGoals(toggle(goals, item.id, MAX_GOALS))}
            title={item.title}
          />
        ))}
      {step === 1 &&
        onboardingTriggers.map((item) => (
          <OptionTile
            body={item.body}
            isSelected={triggers.includes(item.id)}
            key={item.id}
            mode="multi"
            onPress={() => setTriggers(toggle(triggers, item.id))}
            title={item.title}
          />
        ))}
      {step === 2 &&
        onboardingSleepHabits.map((item) => (
          <OptionTile
            body={item.body}
            isSelected={sleepHabit === item.id}
            key={item.id}
            onPress={() => setSleepHabit(item.id)}
            title={item.title}
          />
        ))}
    </StepScreen>
  );
}
