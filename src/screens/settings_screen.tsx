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
import Animated, { FadeIn, useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';

import { AppButton } from '../components/app_button';
import { Landscape } from '../components/landscape';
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
  const bounceStyle = useAnimatedStyle(() => ({ transform: [{ translateY: -bounce.value * 12 }, { scale: 1 + bounce.value * 0.04 }] }));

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
      <Landscape>
        <Pressable accessibilityHint="Chạm để bạn ấy chào" accessibilityLabel="Bạn đồng hành của bạn" accessibilityRole="button" onPress={wave} style={styles.heroPress}>
          {hero ? (
            <Animated.Image entering={FadeIn.duration(300)} source={hero.source} style={[{ height: 150 * hero.size * 0.72, width: 150 * hero.size * 0.72 }, bounceStyle]} />
          ) : null}
        </Pressable>
      </Landscape>
      <SafeAreaView style={styles.screen}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.screen}>
          <ScrollView contentContainerStyle={[styles.content, { paddingTop: heroHeight - space.xs }]} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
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
                          <Text style={[type.title, { color: colors.brand }]}>?</Text>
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
          </ScrollView>
          <View style={styles.footer}>
            <AppButton label={content.close} onPress={onClose} />
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  actions: { gap: space.xs },
  companion: { alignItems: 'center', gap: 6, width: 72 },
  companions: { gap: space.sm, paddingRight: space.screen },
  content: { gap: space.lg, paddingBottom: space.lg, paddingHorizontal: space.screen },
  footer: { padding: space.screen },
  heroPress: { alignItems: 'center', justifyContent: 'center', marginTop: 56 },
  identity: { gap: 2, paddingBottom: space.xs },
  input: { borderRadius: radii.field, borderWidth: 1, fontFamily: fonts.regular, fontSize: 16, height: 52, paddingHorizontal: space.md, paddingVertical: 0, textAlignVertical: 'center' },
  orb: { borderRadius: radii.pill, height: 30, opacity: 0.9, width: 30 },
  screen: { flex: 1 },
  section: { gap: space.sm },
  thumb: { alignItems: 'center', borderRadius: radii.pill, height: 64, justifyContent: 'center', width: 64 },
  thumbImage: { height: 56, width: 56 },
});
