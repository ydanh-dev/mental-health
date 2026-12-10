import * as Haptics from 'expo-haptics';
import { useRef, useState, type ReactNode } from 'react';
import {
  Alert,
  Image,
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
import ReanimatedSwipeable from 'react-native-gesture-handler/ReanimatedSwipeable';
import Animated from 'react-native-reanimated';
import Svg, { Circle, Path } from 'react-native-svg';

import { CrisisCard } from '../components/crisis_card';
import { TypingDots } from '../components/typing_dots';
import { chatScreenContent as content } from '../data/chat_screen_content';
import { figureSource } from '../data/home_figures';
import { useAuth } from '../hooks/use_auth';
import { useChat } from '../hooks/use_chat';
import type { ScoreResult } from '../hooks/use_scoring';
import { fonts, radii, space, type, useTheme } from '../styles/design_tokens';
import { zoomIn, zoomOut } from '../styles/motion_presets';
import type { OnboardingProfile } from '../types/onboarding';

type ChatScreenProps = {
  displayName?: string;
  profile: OnboardingProfile;
  scores?: ScoreResult | null;
};

function relativeDay(timestamp: number) {
  const days = Math.floor((new Date().setHours(0, 0, 0, 0) - new Date(timestamp).setHours(0, 0, 0, 0)) / 86400000);

  if (days <= 0) {
    return 'Hôm nay';
  }

  if (days === 1) {
    return 'Hôm qua';
  }

  const date = new Date(timestamp);

  return `${date.getDate()} tháng ${date.getMonth() + 1}`;
}

export function ChatScreen({ displayName, profile, scores }: ChatScreenProps) {
  const { colors } = useTheme();
  const { user } = useAuth();
  const chat = useChat({ displayName, profile, scores, userId: user?.id });
  const [draft, setDraft] = useState('');
  const [showList, setShowList] = useState(false);
  const scrollRef = useRef<ScrollView>(null);
  const canSend = draft.trim().length > 0 && !chat.isSending;
  const isFresh = chat.activeId === null && !chat.isSending;

  const submit = async () => {
    const text = draft;

    setDraft('');

    if (!(await chat.send(text))) {
      setDraft(text);
    }
  };

  const startNew = () => {
    chat.startNew();
    setShowList(false);
  };

  const askDelete = (id: string) =>
    Alert.alert(content.deleteChat, content.deleteChatMessage, [
      { style: 'cancel', text: content.cancel },
      { onPress: () => chat.remove(id), style: 'destructive', text: content.deleteChat },
    ]);

  if (showList) {
    return (
      <SafeAreaView style={[styles.screen, { backgroundColor: colors.canvas }]}>
        <View style={styles.header}>
          <IconButton label="Quay lại cuộc trò chuyện" onPress={() => setShowList(false)}>
            <Path d="M15 5l-7 7 7 7" />
          </IconButton>
          <Text accessibilityRole="header" style={[type.title, styles.headerTitle, { color: colors.ink }]}>
            {content.history}
          </Text>
          <IconButton label={content.newChat} onPress={startNew}>
            <Path d="M12 5v14M5 12h14" />
          </IconButton>
        </View>
        <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
          {chat.conversations.length === 0 ? (
            <Animated.View entering={zoomIn()} style={styles.emptyList}>
              <Image source={figureSource('cloud_calm')} style={styles.emptyFigure} />
              <Text style={[type.body, { color: colors.inkSoft }]}>{content.historyEmpty}</Text>
            </Animated.View>
          ) : (
            chat.conversations.map((conversation, index) => {
              const isActive = conversation.id === chat.activeId;

              return (
                <Animated.View entering={zoomIn(index * 40)} key={conversation.id}>
                  <ReanimatedSwipeable
                    friction={2}
                    overshootRight={false}
                    renderRightActions={() => (
                      <Pressable
                        accessibilityLabel={`${content.deleteChat}: ${conversation.title}`}
                        accessibilityRole="button"
                        onPress={() => askDelete(conversation.id)}
                        style={[styles.swipeDelete, { backgroundColor: colors.careSoft }]}
                      >
                        <Text style={[type.callout, { color: colors.care, fontFamily: fonts.semibold }]}>{content.deleteChat}</Text>
                      </Pressable>
                    )}
                  >
                    <Pressable
                      accessibilityLabel={conversation.title}
                      accessibilityRole="button"
                      accessibilityState={{ selected: isActive }}
                      onPress={() => {
                        Haptics.selectionAsync().catch(() => undefined);
                        chat.select(conversation.id);
                        setShowList(false);
                      }}
                      style={[styles.item, { backgroundColor: colors.canvas, borderBottomColor: colors.line }]}
                    >
                      <Image source={figureSource(isActive ? 'sun_happy' : 'sun_calm')} style={styles.itemFigure} />
                      <View style={styles.itemCopy}>
                        <Text numberOfLines={1} style={[type.body, { color: colors.ink, fontFamily: isActive ? fonts.semibold : fonts.medium }]}>
                          {conversation.title}
                        </Text>
                        <Text style={[type.caption, { color: colors.inkSoft }]}>{relativeDay(conversation.updatedAt)}</Text>
                      </View>
                      {isActive ? <View style={[styles.activeDot, { backgroundColor: colors.dawn }]} /> : null}
                    </Pressable>
                  </ReanimatedSwipeable>
                </Animated.View>
              );
            })
          )}
          {chat.conversations.length > 0 ? <Text style={[type.caption, styles.hint, { color: colors.inkFaint }]}>Vuốt sang trái để xoá một đoạn chat</Text> : null}
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.canvas }]}>
      <View style={styles.header}>
        <View style={styles.headerCopy}>
          <Text accessibilityRole="header" style={[type.title, { color: colors.ink }]}>
            {content.title}
          </Text>
          <Text style={[type.caption, { color: colors.inkSoft }]}>{content.aiNotice}</Text>
        </View>
        <IconButton label={content.history} onPress={() => setShowList(true)}>
          <Circle cx="12" cy="12" r="8.5" />
          <Path d="M12 7.5V12l3 2" />
        </IconButton>
        <IconButton label={content.newChat} onPress={startNew}>
          <Path d="M12 5v14M5 12h14" />
        </IconButton>
      </View>

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.screen}>
        <ScrollView
          contentContainerStyle={styles.messages}
          keyboardDismissMode="interactive"
          keyboardShouldPersistTaps="handled"
          onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
          ref={scrollRef}
          showsVerticalScrollIndicator={false}
        >
          {isFresh ? (
            <Animated.View entering={zoomIn()} style={styles.fresh}>
              <Image source={figureSource('sun_happy')} style={styles.freshFigure} />
              <Text style={[type.headline, { color: colors.ink }]}>{content.freshTitle}</Text>
            </Animated.View>
          ) : null}
          {chat.messages.map((message) => {
            const isUser = message.role === 'user';

            return (
              <Animated.View entering={zoomIn()} key={message.id} style={[styles.line, isUser ? styles.lineUser : null]}>
                {isUser ? null : <Image source={figureSource('sun_calm')} style={styles.avatar} />}
                <View
                  style={[
                    styles.bubble,
                    isUser
                      ? { backgroundColor: colors.brand, borderBottomRightRadius: 6 }
                      : { backgroundColor: colors.surface, borderBottomLeftRadius: 6 },
                  ]}
                >
                  <Text accessibilityLabel={`${isUser ? 'Bạn' : 'Solen'}: ${message.content}`} style={[type.body, { color: isUser ? colors.onBrand : colors.ink }]}>
                    {message.content}
                  </Text>
                </View>
              </Animated.View>
            );
          })}
          {chat.isSending ? (
            <Animated.View entering={zoomIn()} exiting={zoomOut} style={styles.line}>
              <Image source={figureSource('sun_calm')} style={styles.avatar} />
              <View style={[styles.bubble, { backgroundColor: colors.surface }]}>
                <TypingDots />
              </View>
            </Animated.View>
          ) : null}
          {chat.hasCrisis ? <CrisisCard /> : null}
        </ScrollView>

        {chat.error ? (
          <Animated.View entering={zoomIn()} exiting={zoomOut} style={styles.error}>
            <Text accessibilityLiveRegion="polite" style={[type.callout, { color: colors.care }]}>
              {chat.error}
            </Text>
            {chat.canRetry ? <TextAction label={content.retry} onPress={chat.retry} /> : null}
          </Animated.View>
        ) : null}

        {isFresh && draft.length === 0 ? (
          <ScrollView contentContainerStyle={styles.starters} horizontal keyboardShouldPersistTaps="handled" showsHorizontalScrollIndicator={false} style={styles.startersBar}>
            {content.starters.map((starter) => (
              <Pressable
                accessibilityRole="button"
                key={starter}
                onPress={() => {
                  Haptics.selectionAsync().catch(() => undefined);
                  setDraft(starter);
                }}
                style={[styles.starter, { borderColor: colors.line }]}
              >
                <Text style={[type.callout, { color: colors.ink }]}>{starter}</Text>
              </Pressable>
            ))}
          </ScrollView>
        ) : null}

        <View style={styles.composerWrap}>
          <View style={[styles.composer, { backgroundColor: colors.surface, borderColor: colors.line }]}>
            <TextInput
              accessibilityLabel={content.composerLabel}
              multiline
              onChangeText={setDraft}
              placeholder={content.placeholder}
              placeholderTextColor={colors.inkFaint}
              style={[styles.input, { color: colors.ink }]}
              value={draft}
            />
            <Pressable
              accessibilityLabel={content.send}
              accessibilityRole="button"
              accessibilityState={{ disabled: !canSend }}
              disabled={!canSend}
              onPress={submit}
              style={[styles.send, { backgroundColor: canSend ? colors.brand : colors.brandSoft }]}
            >
              <Svg fill="none" height={20} viewBox="0 0 24 24" width={20}>
                <Path d="M12 19V5M5 12l7-7 7 7" stroke={canSend ? colors.onBrand : colors.inkFaint} strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.4} />
              </Svg>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function IconButton({ children, label, onPress }: { children: ReactNode; label: string; onPress: () => void }) {
  const { colors } = useTheme();

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      onPress={() => {
        Haptics.selectionAsync().catch(() => undefined);
        onPress();
      }}
      style={[styles.iconButton, { backgroundColor: colors.brandSoft }]}
    >
      <Svg fill="none" height={22} stroke={colors.brand} strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} viewBox="0 0 24 24" width={22}>
        {children}
      </Svg>
    </Pressable>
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
  activeDot: { borderRadius: 5, height: 10, width: 10 },
  avatar: { height: 32, width: 32 },
  bubble: { borderRadius: 20, maxWidth: '80%', paddingHorizontal: space.md, paddingVertical: space.sm },
  composer: { alignItems: 'flex-end', borderRadius: 28, borderWidth: 1, flexDirection: 'row', gap: space.xs, paddingBottom: 6, paddingLeft: space.md, paddingRight: 6, paddingTop: 6 },
  composerWrap: { paddingBottom: space.sm, paddingHorizontal: space.screen, paddingTop: space.xs },
  emptyFigure: { height: 160, width: 160 },
  emptyList: { alignItems: 'center', gap: space.xs, paddingTop: space.xl },
  error: { alignItems: 'flex-start', paddingHorizontal: space.screen },
  fresh: { alignItems: 'center', gap: space.xs, paddingBottom: space.sm, paddingTop: space.md },
  freshFigure: { height: 120, width: 120 },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: space.xs,
    paddingHorizontal: space.screen,
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight ?? 0) + space.md : space.md,
  },
  headerCopy: { flex: 1, gap: 2 },
  headerTitle: { flex: 1, textAlign: 'center' },
  hint: { paddingTop: space.md, textAlign: 'center' },
  iconButton: { alignItems: 'center', borderRadius: radii.pill, height: 44, justifyContent: 'center', width: 44 },
  input: { flex: 1, fontFamily: fonts.regular, fontSize: 16, maxHeight: 120, minHeight: 40, paddingTop: 10 },
  item: { alignItems: 'center', borderBottomWidth: StyleSheet.hairlineWidth, flexDirection: 'row', gap: space.sm, minHeight: 64, paddingVertical: space.xs },
  itemCopy: { flex: 1, gap: 2 },
  itemFigure: { height: 40, width: 40 },
  line: { alignItems: 'flex-end', alignSelf: 'flex-start', flexDirection: 'row', gap: space.xs, maxWidth: '100%' },
  lineUser: { alignSelf: 'flex-end' },
  list: { paddingBottom: 120, paddingHorizontal: space.screen, paddingTop: space.md },
  messages: { gap: space.xs, paddingBottom: space.sm, paddingHorizontal: space.screen, paddingTop: space.sm },
  screen: { flex: 1 },
  send: { alignItems: 'center', borderRadius: radii.pill, height: 40, justifyContent: 'center', width: 40 },
  starter: { borderRadius: radii.pill, borderWidth: 1, paddingHorizontal: space.md, paddingVertical: 10 },
  starters: { gap: space.xs, paddingHorizontal: space.screen },
  startersBar: { flexGrow: 0, marginBottom: space.xs },
  swipeDelete: { alignItems: 'center', justifyContent: 'center', width: 88 },
});
