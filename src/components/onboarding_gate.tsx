import type { ReactNode } from 'react';

import { ScreenLoader } from './screen_loader';
import { useAuth } from '../hooks/use_auth';
import { useOnboardingProfile } from '../hooks/use_onboarding_profile';
import { GoalsOnboardingScreen } from '../screens/goals_onboarding_screen';
import type { OnboardingProfile } from '../types/onboarding';

type OnboardingGateProps = {
  children: (profile: OnboardingProfile) => ReactNode;
};

// Sau "Nói thật": ba câu về mục tiêu một lần, rồi mới vào app.
export function OnboardingGate({ children }: OnboardingGateProps) {
  const { user } = useAuth();
  const { complete, isLoaded, profile, skip } = useOnboardingProfile(user?.id);

  if (!isLoaded) {
    return <ScreenLoader />;
  }

  if (!profile) {
    return (
      <GoalsOnboardingScreen
        onComplete={(next) => complete(next).catch(() => undefined)}
        onSkip={() => skip().catch(() => undefined)}
      />
    );
  }

  return <>{children(profile)}</>;
}
