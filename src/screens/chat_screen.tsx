import * as Haptics from 'expo-haptics';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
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
  useWindowDimensions,
  View,
} from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Path } from 'react-native-svg';

import { AppButton } from '../components/app_button';
import { CrisisCard } from '../components/crisis_card';
import { TypingDots } from '../components/typing_dots';
import { chatScreenContent as content } from '../data/chat_screen_content';
import { figureSource, pickFigure } from '../data/home_figures';
import { useAuth } from '../hooks/use_auth';
import { useChat } from '../hooks/use_chat';
import type { ScoreResult } from '../hooks/use_scoring';
import { makeTitle, type ChatConversation } from '../services/chat_store';
import { useCompanion } from '../styles/companion_preference';
import { fonts, motion, radii, space, type, useTheme } from '../styles/design_tokens';
import { easeOut, zoomIn, zoomOut } from '../styles/motion_presets';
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

function conversationTitle(conversation: ChatConversation) {
  const firstUser = conversation.messages.find((message) => message.role === 'user')?.content.replace(/\s+/g, ' ').trim();

  if (firstUser && conversation.title.endsWith('…')) {
    const prefix = conversation.title.slice(0, -1).trim();

    if (prefix.length > 0 && firstUser.startsWith(prefix)) {
      return makeTitle(firstUser);
    }
  }

  return conversation.title;
}

function conversationPreview(conversation: ChatConversation) {
  const last = conversation.messages[conversation.messages.length - 1];

  if (!last) {
    return null;
  }

  if (conversation.messages.length === 1 && last.role === 'user') {
    return null;
  }

  const text = last.content.replace(/\s+/g, ' ').trim();

  if (!text) {
    return null;
  }

  const speaker = last.role === 'assistant' ? content.previewSolen : content.previewSelf;

  return `${speaker}: ${text}`;
}

export function ChatScreen({ displayName, profile, scores }: ChatScreenProps) {
  const { colors, isDark } = useTheme();
  const { user } = useAuth();
  const chat = useChat({ displayName, profile, scores, userId: user?.id });
  const { fontScale, width } = useWindowDimensions();
  const [draft, setDraft] = useState('');
  const [showList, setShowList] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const scrollRef = useRef<ScrollView>(null);
  const canSend = draft.trim().length > 0 && !chat.isLoading && !chat.isSending && deletingId === null;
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

  const confirmDelete = async (id: string) => {
    setDeletingId(id);
    const deleted = await chat.remove(id);
    setDeletingId(null);

    if (!deleted) {
      Alert.alert(content.deleteChatError);
    }
  };

  const askDelete = (id: string) =>
    Alert.alert(content.deleteChat, content.deleteChatMessage, [
      { style: 'cancel', text: content.cancel },
      { onPress: () => confirmDelete(id), style: 'destructive', text: content.deleteChatConfirm },
    ]);

  if (showList) {
    const actionsBusy = chat.isSending || deletingId !== null;
    const conversations = chat.isLoading ? [] : chat.conversations;
    // Trên iOS, đổi cỡ chữ và chiều cao dòng cùng nhau để các hàng xuống dòng đúng ở cỡ trợ năng.
    const scale = Math.min(fontScale, 2);
    const scaledType = (style: (typeof type)[keyof typeof type]) => ({
      ...style,
      fontSize: style.fontSize * scale,
      lineHeight: style.lineHeight * scale,
    });

    return (
      <SafeAreaView style={[styles.screen, { backgroundColor: colors.canvas }]}>
        <View style={historyStyles.headerBlock}>
          <View style={[styles.header, historyStyles.headerRow]}>
            <IconButton label={content.historyBack} onPress={() => setShowList(false)}>
              <Path d="M15 5l-7 7 7 7" />
            </IconButton>
            <Text accessibilityRole="header" allowFontScaling={false} style={[scaledType(type.title), historyStyles.title, { color: colors.ink }]}>
              {content.history}
            </Text>
          </View>
          {conversations.length > 0 ? (
            <Text allowFontScaling={false} style={[scaledType(type.callout), { color: colors.inkSoft }]}>
              {content.historySubtitle}
            </Text>
          ) : null}
        </View>

        <FlatList
          contentContainerStyle={[
            historyStyles.list,
            conversations.length === 0 && !chat.historyError && historyStyles.listEmpty,
          ]}
          data={conversations}
          keyExtractor={(conversation) => conversation.id}
          ListEmptyComponent={chat.historyError ? null : (
            <View style={historyStyles.empty}>
              {chat.isLoading ? (
                <>
                  <ActivityIndicator color={colors.brand} />
                  <Text accessibilityLiveRegion="polite" allowFontScaling={false} style={[scaledType(type.body), historyStyles.centered, { color: colors.inkSoft }]}>
                    {content.historyLoading}
                  </Text>
                </>
              ) : (
                <>
                  <Image accessible={false} source={figureSource('cloud_calm')} style={historyStyles.emptyFigure} />
                  <View style={historyStyles.emptyCopy}>
                    <Text allowFontScaling={false} style={[scaledType(type.headline), historyStyles.centered, { color: colors.ink }]}>
                      {content.historyEmpty}
                    </Text>
                    <Text allowFontScaling={false} style={[scaledType(type.callout), historyStyles.centered, { color: colors.inkSoft }]}>
                      {content.historyEmptySubtitle}
                    </Text>
                  </View>
                  <AppButton label={content.newChat} labelFontScale={scale} onPress={startNew} />
                </>
              )}
            </View>
          )}
          ListHeaderComponent={chat.historyError ? (
            <View style={[historyStyles.errorCard, { backgroundColor: colors.careSoft, borderColor: colors.care }]}>
              <Text accessibilityLiveRegion="polite" allowFontScaling={false} style={[scaledType(type.body), { color: colors.ink }]}>
                {content.historyError}
              </Text>
              <AppButton disabled={actionsBusy} label={content.retry} labelFontScale={scale} onPress={chat.retryHistory} size="small" variant="secondary" />
            </View>
          ) : null}
          renderItem={({ item: conversation, index }) => (
            <ConversationCard
              actionsBusy={actionsBusy}
              conversation={conversation}
              index={index}
              isActive={conversation.id === chat.activeId}
              isDeleting={conversation.id === deletingId}
              isLast={index === conversations.length - 1}
              onDelete={() => askDelete(conversation.id)}
              onSelect={() => {
                Haptics.selectionAsync().catch(() => undefined);
                chat.select(conversation.id);
                setShowList(false);
              }}
              scaledType={scaledType}
            />
          )}
          showsVerticalScrollIndicator={false}
        />

        {conversations.length > 0 ? (
          <NewChatFab
            disabled={chat.isLoading}
            isDark={isDark}
            label={content.newChat}
            maxWidth={width - space.screen * 2}
            onPress={startNew}
            textStyle={scaledType(type.body)}
          />
        ) : null}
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
          {isFresh ? <FreshHero listening={draft.trim().length > 0} sending={chat.isSending} /> : null}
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
          {chat.safetyKind ? <CrisisCard variant={chat.safetyKind} /> : null}
        </ScrollView>

        {chat.error ? (
          <Animated.View entering={zoomIn()} exiting={zoomOut} style={styles.error}>
            <Text accessibilityLiveRegion="polite" style={[type.callout, { color: colors.care }]}>
              {chat.error}
            </Text>
            {chat.canRetry && deletingId === null && !chat.isLoading ? <TextAction label={content.retry} onPress={chat.retry} /> : null}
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

// Đầu đoạn chat mới: chạm vào nhân vật thì nó nảy lên và đổi câu hỏi; khi người dùng gõ thì nó nghiêng đầu lắng nghe.
function FreshHero({ listening, sending }: { listening: boolean; sending: boolean }) {
  const { colors, isDark } = useTheme();
  const companion = useCompanion();
  const figure = pickFigure(0.8, isDark, companion === 'random' || companion === 'sun' ? 'sunface' : companion);
  const [taps, setTaps] = useState(0);
  const hop = useSharedValue(0);
  const lines = openingLines(new Date().getHours());
  const line = lines[taps % lines.length];
  const size = 76 * (figure?.size ?? 1.5);
  const tilt = useSharedValue(0);
  const grow = useSharedValue(1);

  useEffect(() => {
    tilt.value = withTiming(listening ? -5 : 0, { duration: 240, easing: easeOut });
    grow.value = withTiming(listening || sending ? 1.06 : 1, { duration: 240, easing: easeOut });
  }, [grow, listening, sending, tilt]);

  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: -hop.value * 18 }, { rotate: `${tilt.value}deg` }, { scale: grow.value }],
  }));

  const poke = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft).catch(() => undefined);
    hop.value = withSequence(withTiming(1, { duration: 160 }), withTiming(0, { duration: 320 }));
    setTaps((value) => value + 1);
  };

  return (
    <Animated.View entering={zoomIn()} style={styles.fresh}>
      <Pressable accessibilityHint="Chạm để Solen đổi câu hỏi" accessibilityLabel="Solen" accessibilityRole="button" onPress={poke}>
        <Animated.Image source={figure ? figure.source : figureSource('sun_happy')} style={[{ height: size, width: size }, style]} />
      </Pressable>
      <Animated.Text entering={zoomIn()} key={taps} style={[type.headline, styles.freshLine, { color: colors.ink }]}>
        {line}
      </Animated.Text>
    </Animated.View>
  );
}

// Câu mở đầu theo giờ, rồi tới các câu nhẹ khác mỗi lần chạm vào nhân vật.
function openingLines(hour: number) {
  const first =
    hour >= 5 && hour < 11
      ? 'Chào buổi sáng. Đêm qua bạn ngủ thế nào?'
      : hour >= 11 && hour < 18
        ? 'Hôm nay của bạn sao rồi?'
        : hour >= 18 && hour < 22
          ? 'Hôm nay có chuyện gì bạn muốn kể không?'
          : 'Khuya rồi, bạn muốn trò chuyện một chút không?';

  return [first, content.freshTitle, 'Kể mình nghe một chuyện nhỏ cũng được.', 'Bạn đang nghĩ gì vậy?', 'Mình nghe đây, từ từ thôi.'];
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
      style={({ pressed }) => [styles.iconButton, { backgroundColor: colors.brandSoft }, pressed && styles.dimmed]}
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

type ScaledStyle = (style: (typeof type)[keyof typeof type]) => {
  fontFamily: string;
  fontSize: number;
  lineHeight: number;
};

type ConversationCardProps = {
  actionsBusy: boolean;
  conversation: ChatConversation;
  index: number;
  isActive: boolean;
  isDeleting: boolean;
  isLast: boolean;
  onDelete: () => void;
  onSelect: () => void;
  scaledType: ScaledStyle;
};

function ConversationCard({
  actionsBusy,
  conversation,
  index,
  isActive,
  isDeleting,
  isLast,
  onDelete,
  onSelect,
  scaledType,
}: ConversationCardProps) {
  const { colors } = useTheme();
  const reduceMotion = useReducedMotion();
  const pressScale = useSharedValue(1);
  const title = conversationTitle(conversation);
  const preview = conversationPreview(conversation);
  const day = relativeDay(conversation.updatedAt);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pressScale.value }],
  }));

  return (
    <Animated.View entering={zoomIn(Math.min(index, 5) * motion.stagger)} style={animatedStyle}>
      <View
        style={[
          historyStyles.row,
          !isLast && { borderBottomColor: colors.line, borderBottomWidth: StyleSheet.hairlineWidth },
        ]}
      >
        <Pressable
          accessibilityLabel={isActive ? `${title}, ${day}, ${content.historyActive}` : `${title}, ${day}`}
          accessibilityRole="button"
          accessibilityState={{ selected: isActive }}
          onPress={onSelect}
          onPressIn={() => {
            if (!reduceMotion) {
              pressScale.value = withTiming(0.985, { duration: motion.press });
            }
          }}
          onPressOut={() => {
            pressScale.value = withTiming(1, { duration: motion.press });
          }}
          style={({ pressed }) => [historyStyles.rowBody, pressed && historyStyles.rowPressed]}
        >
          {isActive ? <View style={[historyStyles.activeRail, { backgroundColor: colors.brand }]} /> : null}
          <View style={historyStyles.rowText}>
            <Text allowFontScaling={false} numberOfLines={2} style={[scaledType(type.headline), { color: colors.ink }]}>
              {title}
            </Text>

            {preview ? (
              <Text allowFontScaling={false} numberOfLines={2} style={[scaledType(type.callout), { color: colors.inkSoft }]}>
                {preview}
              </Text>
            ) : null}

            <Text allowFontScaling={false} style={[scaledType(type.caption), { color: isActive ? colors.brand : colors.inkSoft, fontFamily: isActive ? fonts.semibold : fonts.medium }]}>
              {isActive ? `${content.historyActive} · ${day}` : day}
            </Text>
          </View>
        </Pressable>

        <Pressable
          accessibilityLabel={`${content.deleteChat}, ${title}`}
          accessibilityRole="button"
          accessibilityState={{ busy: isDeleting, disabled: actionsBusy }}
          disabled={actionsBusy}
          onPress={onDelete}
          style={({ pressed }) => [
            historyStyles.deleteButton,
            pressed && { backgroundColor: colors.brandSoft },
            actionsBusy && !isDeleting && styles.dimmed,
          ]}
        >
          {isDeleting ? (
            <ActivityIndicator color={colors.brand} size="small" />
          ) : (
            <Svg fill="none" height={18} stroke={colors.inkFaint} strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} viewBox="0 0 24 24" width={18}>
              <Path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13M10 10v6M14 10v6" />
            </Svg>
          )}
        </Pressable>
      </View>
    </Animated.View>
  );
}

type NewChatFabProps = {
  disabled: boolean;
  isDark: boolean;
  label: string;
  maxWidth: number;
  onPress: () => void;
  textStyle: { fontFamily: string; fontSize: number; lineHeight: number };
};

function NewChatFab({ disabled, isDark, label, maxWidth, onPress, textStyle }: NewChatFabProps) {
  const { colors } = useTheme();
  const reduceMotion = useReducedMotion();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={[historyStyles.fabWrap, animatedStyle, disabled && styles.dimmed]}>
      <Pressable
        accessibilityLabel={label}
        accessibilityRole="button"
        accessibilityState={{ disabled }}
        disabled={disabled}
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
          onPress();
        }}
        onPressIn={() => {
          if (!reduceMotion) {
            scale.value = withTiming(0.97, { duration: motion.press });
          }
        }}
        onPressOut={() => {
          scale.value = withTiming(1, { duration: motion.press });
        }}
        style={[
          historyStyles.fab,
          {
            backgroundColor: colors.brand,
            maxWidth,
            shadowColor: colors.ink,
            shadowOpacity: isDark ? 0.28 : 0.14,
          },
        ]}
      >
        <Svg fill="none" height={20} stroke={colors.onBrand} strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} viewBox="0 0 24 24" width={20}>
          <Path d="M12 5v14M5 12h14" />
        </Svg>
        <Text allowFontScaling={false} style={[textStyle, { color: colors.onBrand, fontFamily: fonts.semibold }]}>
          {label}
        </Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  action: { alignItems: 'center', justifyContent: 'center', minHeight: 44, paddingHorizontal: space.xs },
  avatar: { height: 32, width: 32 },
  bubble: { borderRadius: 20, maxWidth: '80%', paddingHorizontal: space.md, paddingVertical: space.sm },
  composer: { alignItems: 'flex-end', borderRadius: 28, borderWidth: 1, flexDirection: 'row', gap: space.xs, paddingBottom: 6, paddingLeft: space.md, paddingRight: 6, paddingTop: 6 },
  composerWrap: { paddingBottom: space.sm, paddingHorizontal: space.screen, paddingTop: space.xs },
  dimmed: { opacity: 0.55 },
  error: { alignItems: 'flex-start', paddingHorizontal: space.screen },
  fresh: { alignItems: 'center', gap: space.xs, paddingBottom: space.sm, paddingTop: space.md },
  freshLine: { textAlign: 'center' },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: space.xs,
    paddingHorizontal: space.screen,
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight ?? 0) + space.md : space.md,
  },
  headerCopy: { flex: 1, gap: 2 },
  iconButton: { alignItems: 'center', borderRadius: radii.pill, height: 48, justifyContent: 'center', width: 48 },
  input: { flex: 1, fontFamily: fonts.regular, fontSize: 16, maxHeight: 120, minHeight: 40, paddingTop: 10 },
  line: { alignItems: 'flex-end', alignSelf: 'flex-start', flexDirection: 'row', gap: space.xs, maxWidth: '100%' },
  lineUser: { alignSelf: 'flex-end' },
  messages: { gap: space.xs, paddingBottom: space.sm, paddingHorizontal: space.screen, paddingTop: space.sm },
  screen: { flex: 1 },
  send: { alignItems: 'center', borderRadius: radii.pill, height: 40, justifyContent: 'center', width: 40 },
  starter: { borderRadius: radii.pill, borderWidth: 1, paddingHorizontal: space.md, paddingVertical: 10 },
  starters: { gap: space.xs, paddingHorizontal: space.screen },
  startersBar: { flexGrow: 0, marginBottom: space.xs },
});

const historyStyles = StyleSheet.create({
  activeRail: { alignSelf: 'stretch', borderRadius: radii.pill, marginVertical: space.xs / 2, width: 3 },
  centered: { textAlign: 'center' },
  deleteButton: { alignItems: 'center', borderRadius: radii.pill, height: 44, justifyContent: 'center', marginTop: space.sm, width: 44 },
  empty: { alignItems: 'center', gap: space.md, paddingVertical: space.lg },
  emptyCopy: { gap: space.xs },
  emptyFigure: { height: 144, width: 144 },
  errorCard: { borderRadius: radii.card, borderWidth: 1, gap: space.sm, marginBottom: space.sm, padding: space.md },
  fab: {
    alignItems: 'center',
    borderRadius: radii.pill,
    elevation: 4,
    flexDirection: 'row',
    gap: space.xs,
    minHeight: 52,
    paddingHorizontal: space.lg,
    paddingVertical: space.sm,
    shadowOffset: { height: 4, width: 0 },
    shadowRadius: 12,
  },
  fabWrap: { bottom: space.md, position: 'absolute', right: space.screen },
  headerBlock: { gap: space.xs, paddingBottom: space.sm, paddingHorizontal: space.screen },
  headerRow: { gap: space.sm, paddingHorizontal: 0 },
  list: { flexGrow: 1, paddingBottom: space.xxl * 2, paddingHorizontal: space.screen },
  listEmpty: { justifyContent: 'center', paddingBottom: space.lg },
  row: { alignItems: 'flex-start', flexDirection: 'row', gap: space.xs },
  rowBody: { flex: 1, flexDirection: 'row', gap: space.sm, paddingVertical: space.md },
  rowPressed: { opacity: 0.72 },
  rowText: { flex: 1, gap: space.xs / 2 },
  title: { flex: 1 },
});
