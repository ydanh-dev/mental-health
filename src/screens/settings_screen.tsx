import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { AmbientGlow } from '../components/ambient_glow';
import { AppButton } from '../components/app_button';
import { SegmentedControl } from '../components/segmented_control';
import { settingsContent as content } from '../data/today_content';
import { fonts, radii, space, type, useTheme } from '../styles/design_tokens';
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

export function SettingsScreen({
  displayName,
  email,
  onClearHistory,
  onClose,
  onDeleteAccount,
  onSaveName,
  onSignOut,
}: SettingsScreenProps) {
  const { colors } = useTheme();
  const [name, setName] = useState(displayName ?? '');
  const [saved, setSaved] = useState(false);
  const { preference, setPreference } = useThemePreference();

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

  return (
    <View style={[styles.screen, { backgroundColor: colors.canvas }]}>
      <AmbientGlow />
      <SafeAreaView style={styles.screen}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.screen}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <Text accessibilityRole="header" style={[type.title, { color: colors.ink }]}>{content.title}</Text>
          {email ? <Text style={[type.callout, { color: colors.inkSoft }]}>{email}</Text> : null}

          <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.line }]}>
            <Text style={[type.body, { color: colors.ink, fontFamily: fonts.semibold }]}>{content.nameLabel}</Text>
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
              style={[styles.input, { backgroundColor: colors.canvas, borderColor: colors.line, color: colors.ink }]}
              value={name}
            />
            <AppButton label={saved ? content.nameSaved : content.nameSave} onPress={save} variant="secondary" />
          </View>

          <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.line }]}>
            <Text style={[type.body, { color: colors.ink, fontFamily: fonts.semibold }]}>{content.appearance}</Text>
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
              variant="secondary"
            />
            <AppButton
              label={content.deleteAccount}
              onPress={() => confirm(content.deleteAccount, content.deleteMessage, 'Xoá vĩnh viễn', onDeleteAccount)}
              variant="secondary"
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
  actions: { gap: space.sm },
  card: { borderRadius: radii.card, borderWidth: 1, gap: space.sm, padding: space.md },
  content: { gap: space.md, padding: space.screen },
  footer: { padding: space.screen },
  input: { borderRadius: radii.field, borderWidth: 1, fontFamily: fonts.regular, fontSize: 16, height: 52, paddingHorizontal: space.md, paddingVertical: 0, textAlignVertical: 'center' },
  screen: { flex: 1 },
});
