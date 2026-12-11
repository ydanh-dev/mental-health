import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import { useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import Animated from 'react-native-reanimated';
import Svg, { Circle, Path } from 'react-native-svg';

import { AppButton } from '../components/app_button';
import { Landscape } from '../components/landscape';
import { HeroEdgeFade, TopScrollFade, useHeroScroll } from '../components/scroll_hero';
import { SegmentedControl } from '../components/segmented_control';
import { companionOptions, pickFigure, type Companion } from '../data/home_figures';
import { settingsContent as content } from '../data/today_content';
import { setCompanion, useCompanion } from '../styles/companion_preference';
import { fonts, radii, space, type, useTheme } from '../styles/design_tokens';
import { easeOut } from '../styles/motion_presets';
import { useThemePreference } from '../styles/theme_preference';
import { normalizeDisplayName } from '../utils/display_name';

type SettingsScreenProps = {
  displayName?: string;
  email?: string;
  onClearHistory: () => Promise<void>;
  onClose: () => void;
  onDeleteAccount: () => Promise<void>;
  onSaveName: (name: string | null) => Promise<void>;
  onSignOut: () => void;
};

// Hồ sơ: phong cảnh có đồi như Home, bạn đồng hành của người dùng ngồi trên đồi. Chọn bạn đồng hành ở dưới thì Home đổi theo ngay.
export function SettingsScreen({
  displayName,
  email,
  onClearHistory,
  onClose,
  onDeleteAccount,
  onSaveName,
  onSignOut,
}: SettingsScreenProps) {
  const { colors, isDark } = useTheme();
  const { width } = useWindowDimensions();
  const [name, setName] = useState(displayName ?? '');
  const [saved, setSaved] = useState(false);
  const { preference, setPreference } = useThemePreference();
  const companion = useCompanion();
  const hero = pickFigure(0.8, isDark, companion === 'random' ? 'sunface' : companion);
  const heroHeight = width * 0.62;
  const bounce = useSharedValue(0);
  const bounceStyle = useAnimatedStyle(() => ({ transform: [{ scale: 1 + bounce.value * 0.06 }] }));
  const { heroStyle, onScroll, scrimStyle } = useHeroScroll(heroHeight * 0.65);

  const save = async () => {
    await onSaveName(normalizeDisplayName(name) || null);
    setSaved(true);
  };

  const confirm = (title: string, message: string, action: string, run: () => Promise<void>) => {
    Alert.alert(title, message, [
      { style: 'cancel', text: content.keep },
      {
        onPress: () => {
          run().catch((error) => Alert.alert('Chưa làm được', error instanceof Error ? error.message : 'Vui lòng thử lại sau.'));
        },
        style: 'destructive',
        text: action,
      },
    ]);
  };

  // Chạm vào bạn đồng hành: nảy lên một cái và rung nhẹ.
  const wave = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft).catch(() => undefined);
    bounce.value = withSequence(withTiming(1, { duration: 200, easing: easeOut }), withTiming(0, { duration: 420, easing: easeOut }));
  };

  const choose = (next: Companion) => {
    Haptics.selectionAsync().catch(() => undefined);
    setCompanion(next);
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.canvas }]}>
      <Animated.View pointerEvents="none" style={[styles.heroLayer, { height: heroHeight }, heroStyle]}>
        <Landscape figure={hero} figureStyle={bounceStyle} />
      </Animated.View>
      <SafeAreaView style={styles.screen}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.screen}>
          <View style={styles.screen}>
            <TopScrollFade style={scrimStyle} />
            <Animated.ScrollView
              contentContainerStyle={styles.scrollContent}
              keyboardShouldPersistTaps="handled"
              onScroll={onScroll}
              scrollEventThrottle={16}
              showsVerticalScrollIndicator={false}
            >
              <Pressable accessibilityLabel={content.companion} accessibilityRole="button" onPress={wave} style={{ height: heroHeight - space.md }} />
              <View style={[styles.content, { backgroundColor: colors.canvas }]}>
                <HeroEdgeFade height={space.lg} />
                <View style={styles.identity}>
                  <Text accessibilityRole="header" style={[type.title, { color: colors.ink }]}>{displayName ? displayName : content.title}</Text>
                  {email ? <Text style={[type.callout, { color: colors.inkSoft }]}>{email}</Text> : null}
                </View>

                <View style={styles.section}>
                  <Text style={[type.headline, { color: colors.ink }]}>{content.companion}</Text>
                  <ScrollView contentContainerStyle={styles.companions} horizontal showsHorizontalScrollIndicator={false}>
                    {companionOptions.map((option) => {
                      const isSelected = option.key === companion;

                      return (
                        <Pressable
                          accessibilityLabel={option.label}
                          accessibilityRole="radio"
                          accessibilityState={{ checked: isSelected }}
                          key={option.key}
                          onPress={() => choose(option.key)}
                          style={styles.companion}
                        >
                          <View style={[styles.thumb, { backgroundColor: colors.brandSoft }, isSelected && { borderColor: colors.brand, borderWidth: 2 }]}>
                            {option.source ? (
                              <Image source={option.source} style={styles.thumbImage} />
                            ) : option.key === 'sun' ? (
                              <View style={[styles.orb, { backgroundColor: colors.dawn }]} />
                            ) : (
                              <RandomCompanionIcon brandColor={colors.brand} sunColor={colors.dawn} />
                            )}
                          </View>
                          <Text style={[type.caption, { color: isSelected ? colors.brand : colors.inkSoft, fontFamily: isSelected ? fonts.semibold : fonts.medium }]}>{option.label}</Text>
                        </Pressable>
                      );
                    })}
                  </ScrollView>
                </View>

                <View style={styles.section}>
                  <Text style={[type.headline, { color: colors.ink }]}>{content.nameLabel}</Text>
                  <TextInput
                    accessibilityLabel={content.nameLabel}
                    autoCapitalize="words"
                    maxLength={30}
                    onChangeText={(value) => {
                      setName(value);
                      setSaved(false);
                    }}
                    placeholder={content.namePlaceholder}
                    placeholderTextColor={colors.inkFaint}
                    style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.line, color: colors.ink }]}
                    value={name}
                  />
                  <AppButton label={saved ? content.nameSaved : content.nameSave} onPress={save} variant="secondary" />
                </View>

                <View style={styles.section}>
                  <Text style={[type.headline, { color: colors.ink }]}>{content.appearance}</Text>
                  <SegmentedControl
                    label={content.appearance}
                    onChange={setPreference}
                    options={[
                      { label: content.appearanceLight, value: 'light' },
                      { label: content.appearanceSystem, value: 'system' },
                      { label: content.appearanceDark, value: 'dark' },
                    ]}
                    value={preference}
                  />
                </View>

                <Text style={[type.callout, { color: colors.inkSoft }]}>{content.about}</Text>

                <View style={styles.actions}>
                  <AppButton label={content.signOut} onPress={onSignOut} variant="secondary" />
                  <AppButton
                    label={content.clearHistory}
                    onPress={() => confirm(content.clearHistory, content.clearHistoryMessage, 'Xoá', onClearHistory)}
                    variant="ghost"
                  />
                  <AppButton
                    label={content.deleteAccount}
                    onPress={() => confirm(content.deleteAccount, content.deleteMessage, 'Xoá vĩnh viễn', onDeleteAccount)}
                    variant="ghost"
                  />
                </View>
              </View>
            </Animated.ScrollView>
          </View>
          <View style={styles.footer}>
            <AppButton label={content.close} onPress={onClose} />
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

function RandomCompanionIcon({ brandColor, sunColor }: { brandColor: string; sunColor: string }) {
  return (
    <Svg accessibilityElementsHidden fill="none" height={28} importantForAccessibility="no" viewBox="0 0 28 28" width={28}>
      <Path
        d="M7.2 11.2A7.5 7.5 0 0 1 19.6 8.4"
        stroke={brandColor}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.85}
      />
      <Path
        d="M19.8 5.6v3.2h-3.2"
        stroke={brandColor}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.85}
      />
      <Path
        d="M20.8 16.8A7.5 7.5 0 0 1 8.4 19.6"
        stroke={brandColor}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.85}
      />
      <Path
        d="M8.2 22.4v-3.2h3.2"
        stroke={brandColor}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.85}
      />
      <Circle cx="14" cy="14" fill={sunColor} r="3.6" />
    </Svg>
  );
}

const styles = StyleSheet.create({
  actions: { gap: space.xs },
  companion: { alignItems: 'center', gap: 6, width: 72 },
  companions: { gap: space.sm, paddingRight: space.screen },
  content: { gap: space.lg, paddingBottom: space.lg, paddingHorizontal: space.screen, paddingTop: space.xs },
  footer: { padding: space.screen },
  heroLayer: { left: 0, position: 'absolute', right: 0, top: 0, transformOrigin: '50% 0%' },
  identity: { gap: 2, paddingBottom: space.xs },
  input: { borderRadius: radii.field, borderWidth: 1, fontFamily: fonts.regular, fontSize: 16, height: 52, paddingHorizontal: space.md, paddingVertical: 0, textAlignVertical: 'center' },
  orb: { borderRadius: radii.pill, height: 30, opacity: 0.9, width: 30 },
  screen: { flex: 1 },
  scrollContent: { flexGrow: 1 },
  section: { gap: space.sm },
  thumb: { alignItems: 'center', borderRadius: radii.pill, height: 64, justifyContent: 'center', width: 64 },
  thumbImage: { height: 56, width: 56 },
});
