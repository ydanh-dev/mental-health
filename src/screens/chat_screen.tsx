import { useRef, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Animated from 'react-native-reanimated';
import { zoomIn, zoomOut } from '../styles/motion_presets';

import { CrisisCard } from '../components/crisis_card';
import { OptionTile } from '../components/option_tile';
import { TypingDots } from '../components/typing_dots';
import { chatScreenContent as content } from '../data/chat_screen_content';
import { useAuth } from '../hooks/use_auth';
import { useChat } from '../hooks/use_chat';
import type { ScoreResult } from '../hooks/use_scoring';
import { fonts, radii, space, type, useTheme } from '../styles/design_tokens';
import type { OnboardingProfile } from '../types/onboarding';

type ChatScreenProps = {
  displayName?: string;
  profile?: OnboardingProfile | null;
  scores?: ScoreResult | null;
};

export function ChatScreen({ displayName, profile, scores }: ChatScreenProps) {
  const { colors } = useTheme();
  const { user } = useAuth();
  const chat = useChat({ displayName, profile, scores, userId: user?.id });
  const [draft, setDraft] = useState('');
  const [showList, setShowList] = useState(false);
  const scrollRef = useRef<ScrollView>(null);
  const canSend = draft.trim().length > 0 && !chat.isSending;

  const submit = async () => {
    const text = draft;

    setDraft('');

    if (!(await chat.send(text))) {
      setDraft(text);
    }
  };

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.canvas }]}>
      <View style={styles.header}>
        <View style={styles.headerCopy}>
          <Text accessibilityRole="header" style={[type.title, { color: colors.ink }]}>
            {content.title}
          </Text>
          <Text style={[type.caption, { color: colors.inkSoft }]}>{content.aiNotice}</Text>
        </View>
        <View style={styles.headerActions}>
          <TextAction label={content.history} onPress={() => setShowList((value) => !value)} />
          <TextAction
            label={content.newChat}
            onPress={() => {
              chat.startNew();
              setShowList(false);
            }}
          />
        </View>
      </View>

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.screen}>
        {showList ? (
          <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
            {chat.conversations.length === 0 ? (
              <Text style={[type.body, { color: colors.inkSoft }]}>{content.historyEmpty}</Text>
            ) : (
              chat.conversations.map((conversation) => (
                <View key={conversation.id} style={styles.listRow}>
                  <View style={styles.listTile}>
                    <OptionTile
                      isSelected={conversation.id === chat.activeId}
                      onPress={() => {
                        chat.select(conversation.id);
                        setShowList(false);
                      }}
                      title={conversation.title}
                    />
                  </View>
                  <Pressable
                    accessibilityLabel={`${content.deleteChat}: ${conversation.title}`}
                    accessibilityRole="button"
                    hitSlop={8}
                    onPress={() =>
                      Alert.alert(content.deleteChat, content.deleteChatMessage, [
                        { style: 'cancel', text: content.cancel },
                        { onPress: () => chat.remove(conversation.id), style: 'destructive', text: content.deleteChat },
                      ])
                    }
                    style={styles.deleteButton}
                  >
                    <Text style={[type.callout, { color: colors.care }]}>{content.deleteChat}</Text>
                  </Pressable>
                </View>
              ))
            )}
          </ScrollView>
        ) : (
          <ScrollView
            contentContainerStyle={styles.messages}
            keyboardDismissMode="interactive"
            keyboardShouldPersistTaps="handled"
            onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
            ref={scrollRef}
            showsVerticalScrollIndicator={false}
          >
            {chat.messages.map((message) => (
              <Animated.View
                entering={zoomIn()}
                key={message.id}
                style={[
                  styles.bubble,
                  message.role === 'user'
                    ? { alignSelf: 'flex-end', backgroundColor: colors.brand, borderBottomRightRadius: 6 }
                    : { alignSelf: 'flex-start', backgroundColor: colors.surface, borderBottomLeftRadius: 6 },
                ]}
              >
                <Text
                  accessibilityLabel={`${message.role === 'user' ? 'Bạn' : 'Solen'}: ${message.content}`}
                  style={[type.body, { color: message.role === 'user' ? colors.onBrand : colors.ink }]}
                >
                  {message.content}
                </Text>
              </Animated.View>
            ))}
            {chat.isSending ? (
              <Animated.View entering={zoomIn()} exiting={zoomOut} style={[styles.bubble, { alignSelf: 'flex-start', backgroundColor: colors.surface }]}>
                <TypingDots />
              </Animated.View>
            ) : null}
            {chat.hasCrisis ? <CrisisCard /> : null}
          </ScrollView>
        )}

        {chat.error ? (
          <Animated.View entering={zoomIn()} exiting={zoomOut} style={styles.error}>
            <Text accessibilityLiveRegion="polite" style={[type.callout, { color: colors.care }]}>
              {chat.error}
            </Text>
            {chat.canRetry ? <TextAction label={content.retry} onPress={chat.retry} /> : null}
          </Animated.View>
        ) : null}

        <View style={styles.composer}>
          <TextInput
            accessibilityLabel={content.composerLabel}
            multiline
            onChangeText={setDraft}
            placeholder={content.placeholder}
            placeholderTextColor={colors.inkFaint}
            style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.line, color: colors.ink }]}
            value={draft}
          />
          <Pressable
            accessibilityLabel={content.send}
            accessibilityRole="button"
            accessibilityState={{ disabled: !canSend }}
            disabled={!canSend}
            onPress={submit}
            style={[styles.send, { backgroundColor: canSend ? colors.brand : colors.line }]}
          >
            <Text style={[styles.sendGlyph, { color: colors.onBrand }]}>↑</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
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
  deleteButton: { alignItems: 'center', justifyContent: 'center', minHeight: 44, minWidth: 44 },
  listRow: { alignItems: 'center', flexDirection: 'row', gap: space.xs },
  listTile: { flex: 1 },
  action: { alignItems: 'center', justifyContent: 'center', minHeight: 44, paddingHorizontal: space.xs },
  bubble: { borderRadius: radii.card, maxWidth: '86%', paddingHorizontal: space.md, paddingVertical: space.sm },
  composer: { alignItems: 'flex-end', flexDirection: 'row', gap: space.xs, paddingBottom: space.sm, paddingHorizontal: space.screen, paddingTop: space.xs },
  error: { alignItems: 'flex-start', paddingHorizontal: space.screen },
  header: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: space.screen,
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight ?? 0) + space.md : space.md,
  },
  headerActions: { alignItems: 'flex-end' },
  headerCopy: { flex: 1, gap: 2 },
  input: {
    borderRadius: radii.field,
    borderWidth: 1,
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: 16,
    maxHeight: 120,
    minHeight: 48,
    paddingHorizontal: space.md,
    paddingTop: 13,
    paddingBottom: 13,
  },
  list: { gap: space.sm, padding: space.screen },
  messages: { gap: space.sm, padding: space.screen },
  screen: { flex: 1 },
  send: { alignItems: 'center', borderRadius: 24, height: 48, justifyContent: 'center', width: 48 },
  sendGlyph: { fontSize: 22, lineHeight: 28 },
});
