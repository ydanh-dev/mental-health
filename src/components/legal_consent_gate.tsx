import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState, type ReactNode } from 'react';
import { Platform, SafeAreaView, ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, ReduceMotion } from 'react-native-reanimated';

import { AnimatedIllustration } from './animated_illustration';
import { AppButton } from './app_button';
import { CONSENT_VERSION, consentContent as content } from '../data/consent_content';
import { useAuth } from '../hooks/use_auth';
import { getSupabaseClient, isSupabaseConfigured } from '../services/supabase';
import { motion, space, type, useIllustrationHeight, useTheme } from '../styles/design_tokens';

const storageKey = `solen/legal-consent-${CONSENT_VERSION}`;
const enter = (delay: number) => FadeInDown.delay(delay).duration(motion.enter).reduceMotion(ReduceMotion.System);

type LegalConsentGateProps = {
  children: ReactNode;
};

export function LegalConsentGate({ children }: LegalConsentGateProps) {
  const { colors } = useTheme();
  const { user } = useAuth();
  const illustrationHeight = useIllustrationHeight() * 0.75;
  const [hasAccepted, setHasAccepted] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    let active = true;

    AsyncStorage.getItem(storageKey)
      .then((value) => active && setHasAccepted(value === 'accepted'))
      .catch(() => undefined)
      .finally(() => active && setIsLoaded(true));

    return () => {
      active = false;
    };
  }, []);

  const accept = async () => {
    if (isSaving) {
      return;
    }

    setIsSaving(true);

    try {
      await AsyncStorage.setItem(storageKey, 'accepted');

      if (user?.id && isSupabaseConfigured) {
        // Ghi nhận phía server là best-effort; thiếu mạng không được chặn người dùng.
        await getSupabaseClient()
          .from('legal_consents')
          .upsert({ user_id: user.id, version: CONSENT_VERSION })
          .then(() => undefined, () => undefined);
      }

      setHasAccepted(true);
    } finally {
      setIsSaving(false);
    }
  };

  if (!isLoaded) {
    return <View style={[styles.screen, { backgroundColor: colors.canvas }]} />;
  }

  if (hasAccepted) {
    return <>{children}</>;
  }

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.canvas }]}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Animated.View entering={enter(0)}>
          <AnimatedIllustration height={illustrationHeight} label="Một khung cửa sổ nhìn ra bình minh" name="honest" />
        </Animated.View>

        <Animated.View entering={enter(100)} style={styles.copy}>
          <Text accessibilityRole="header" style={[type.title, { color: colors.ink }]}>
            {content.title}
          </Text>

          {content.points.map((point, index) => (
            <View key={index} style={styles.point}>
              <View style={[styles.bullet, { backgroundColor: colors.brand }]} />
              <Text style={[type.body, styles.pointText, { color: colors.inkSoft }]}>{point}</Text>
            </View>
          ))}
        </Animated.View>

      </ScrollView>

      <View style={[styles.footer, { backgroundColor: colors.canvas }]}>
        <AppButton label={content.accept} loading={isSaving} onPress={accept} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  bullet: { borderRadius: 4, height: 8, marginTop: 9, width: 8 },
  content: {
    gap: space.lg,
    paddingBottom: space.lg,
    paddingHorizontal: space.screen,
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight ?? 0) + space.md : space.md,
  },
  copy: { gap: space.md },
  footer: { paddingBottom: space.lg, paddingHorizontal: space.screen, paddingTop: space.sm },
  point: { flexDirection: 'row', gap: space.sm },
  pointText: { flex: 1 },
  screen: { flex: 1 },
});
