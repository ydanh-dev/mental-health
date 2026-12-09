import * as AppleAuthentication from 'expo-apple-authentication';
import { useEffect, useState } from 'react';
import { Platform, SafeAreaView, ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, ReduceMotion } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { AppButton } from '../components/app_button';
import { AnimatedIllustration } from '../components/animated_illustration';
import { authContent } from '../data/auth_content';
import { useAuth } from '../hooks/use_auth';
import { fonts, motion, radii, space, type, useIllustrationHeight, useTheme } from '../styles/design_tokens';

const enter = (delay: number) =>
  FadeInDown.delay(delay).duration(motion.enter).reduceMotion(ReduceMotion.System);

export function AuthScreen() {
  const illustrationHeight = useIllustrationHeight();
  const { colors, isDark } = useTheme();
  const { error, isConfigured, isLoading, signInWithApple, signInWithGoogle } = useAuth();
  const [isAppleAvailable, setIsAppleAvailable] = useState(false);
  const isInactive = !isConfigured || isLoading;

  useEffect(() => {
    if (Platform.OS !== 'ios') {
      return;
    }

    AppleAuthentication.isAvailableAsync()
      .then(setIsAppleAvailable)
      .catch(() => setIsAppleAvailable(false));
  }, []);

  const handleApple = () => {
    if (!isInactive) {
      signInWithApple();
    }
  };

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.canvas }]}>
      <ScrollView
        bounces={false}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View
          entering={FadeIn.delay(0).duration(motion.enter).reduceMotion(ReduceMotion.System)}
          style={{ height: illustrationHeight }}
        >
          <AnimatedIllustration height={illustrationHeight} label="Một người ngồi thiền, bình tĩnh" name="welcome" />
        </Animated.View>

        <Animated.View entering={enter(120)} style={styles.copy}>
          <Text accessibilityRole="header" style={[type.title, { color: colors.ink }]}>
            {authContent.title}
          </Text>
          <Text style={[type.body, { color: colors.inkSoft }]}>{authContent.subtitle}</Text>
        </Animated.View>

        <Animated.View entering={enter(200)} style={styles.actions}>
          {!isConfigured && (
            <View style={[styles.notice, { backgroundColor: colors.brandSoft }]}>
              <Text style={[type.callout, { color: colors.ink, fontFamily: fonts.semibold }]}>{authContent.config.title}</Text>
              <Text style={[type.callout, { color: colors.inkSoft }]}>{authContent.config.body}</Text>
            </View>
          )}

          {isAppleAvailable && (
            <AppleAuthentication.AppleAuthenticationButton
              buttonStyle={
                isDark
                  ? AppleAuthentication.AppleAuthenticationButtonStyle.WHITE
                  : AppleAuthentication.AppleAuthenticationButtonStyle.BLACK
              }
              buttonType={AppleAuthentication.AppleAuthenticationButtonType.CONTINUE}
              cornerRadius={26}
              onPress={handleApple}
              style={[styles.appleButton, isInactive && styles.inactive]}
            />
          )}

          <AppButton
            disabled={!isConfigured}
            icon={<GoogleLogo />}
            label={authContent.google}
            loading={isLoading}
            onPress={signInWithGoogle}
            variant="secondary"
          />

          {error ? (
            <View
              accessibilityLiveRegion="polite"
              accessibilityRole="alert"
              style={[styles.notice, { backgroundColor: colors.careSoft }]}
            >
              <Text style={[type.callout, { color: colors.care }]}>{error}</Text>
            </View>
          ) : null}

          <Text style={[type.caption, styles.footnote, { color: colors.inkSoft }]}>{authContent.footnote}</Text>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

function GoogleLogo() {
  return (
    <Svg accessibilityElementsHidden height={20} importantForAccessibility="no" viewBox="0 0 48 48" width={20}>
      <Path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <Path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <Path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <Path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </Svg>
  );
}

const styles = StyleSheet.create({
  actions: { gap: space.sm },
  appleButton: { height: 52, width: '100%' },
  content: {
    flexGrow: 1,
    gap: space.lg,
    justifyContent: 'space-between',
    paddingBottom: space.lg,
    paddingHorizontal: space.screen,
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight ?? 0) + space.md : space.md,
  },
  copy: { gap: space.xs },
  footnote: { marginTop: space.xs, textAlign: 'center' },
  inactive: { opacity: 0.55 },
  notice: { borderRadius: radii.field, gap: space.xs / 2, padding: space.md },
  screen: { flex: 1 },
});
