import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { buildInitialAIChatMessages } from '../data/ai_chat_content';
import type { CrisisCardVariant } from '../data/crisis_contacts';
import { requestAIChat, type AIChatMessage } from '../services/ai_chat';
import {
  createConversation,
  deleteConversation,
  insertMessage,
  loadConversations,
  makeTitle,
  updateConversationTitle,
  type ChatConversation,
} from '../services/chat_store';
import type { OnboardingProfile } from '../types/onboarding';
import {
  containsAbuseOrThreatLanguage,
  containsCrisisLanguage,
  containsHarmToOthersLanguage,
  containsThirdPartyCrisisLanguage,
} from '../utils/crisis_detection';
import type { ScoreResult } from './use_scoring';

type UseChatInput = {
  displayName?: string;
  profile?: OnboardingProfile | null;
  scores?: ScoreResult | null;
  userId?: string;
};

export function useChat({ displayName, profile, scores, userId }: UseChatInput) {
  const [conversations, setConversations] = useState<ChatConversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [historyError, setHistoryError] = useState<string | null>(null);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Tin nhắn đã lưu nhưng AI chưa trả lời được: giữ lại để "Thử lại" mà không gửi lặp tin.
  const pending = useRef<{ conversationId: string; history: AIChatMessage[] } | null>(null);
  const [canRetry, setCanRetry] = useState(false);

  useEffect(() => {
    if (!userId) {
      setIsLoading(false);
      return;
    }

    let active = true;

    loadConversations(userId)
      .then((loaded) => {
        if (!active) {
          return;
        }

        setConversations(loaded);
        setHistoryError(null);
        if (loadAttempt === 0) {
          setActiveId(loaded[0]?.id ?? null);
        }
      })
      .catch((loadError) => active && setHistoryError(loadError instanceof Error ? loadError.message : 'Không đọc được đoạn chat.'))
      .finally(() => active && setIsLoading(false));

    return () => {
      active = false;
    };
  }, [loadAttempt, userId]);

  const active = conversations.find((item) => item.id === activeId) ?? null;
  const initialMessages = useMemo(() => buildInitialAIChatMessages(scores, profile), [profile, scores]);
  // Lời chào đầu chỉ hiển thị (không lưu, không gửi cho AI) nên luôn đặt trước các tin đã lưu.
  const messages: AIChatMessage[] =
    active && active.messages.length > 0 ? [...initialMessages, ...active.messages] : initialMessages;
  const userMessages = messages.filter((message) => message.role === 'user');
  const safetyKind: CrisisCardVariant | null = userMessages.some((message) => containsCrisisLanguage(message.content))
    ? 'crisis'
    : userMessages.some((message) => containsHarmToOthersLanguage(message.content))
      ? 'harm_others'
      : userMessages.some((message) => containsThirdPartyCrisisLanguage(message.content))
        ? 'third_party_crisis'
        : userMessages.some((message) => containsAbuseOrThreatLanguage(message.content))
          ? 'abuse'
          : null;
  const hasCrisis = safetyKind !== null;

  const patch = useCallback((id: string, next: AIChatMessage[], title?: string) => {
    setConversations((current) =>
      current
        .map((item) => (item.id === id ? { ...item, messages: next, title: title ?? item.title, updatedAt: Date.now() } : item))
        .sort((a, b) => b.updatedAt - a.updatedAt),
    );
  }, []);

  const reply = useCallback(
    async (conversationId: string, history: AIChatMessage[]) => {
      if (!userId) {
        return;
      }

      try {
        const openingPrompt = history.length <= 1 ? initialMessages[0]?.content : undefined;
        const response = await requestAIChat(history, scores, profile, displayName, openingPrompt);
        const saved = await insertMessage({ content: response.message, conversationId, role: 'assistant', userId });
        const title = makeTitle(history.find((message) => message.role === 'user')?.content ?? '');

        pending.current = null;
        setCanRetry(false);
        patch(conversationId, [...history, saved], title);
        updateConversationTitle(conversationId, title).catch(() => undefined);
      } catch (replyError) {
        pending.current = { conversationId, history };
        setCanRetry(true);
        setError(replyError instanceof Error ? replyError.message : 'Mình chưa trả lời được.');
      }
    },
    [displayName, initialMessages, patch, profile, scores, userId],
  );

  // Trả true khi tin nhắn đã được lưu (dù AI có trả lời hay chưa) để ô nhập không khôi phục chữ và gây lặp tin.
  const send = useCallback(
    async (text: string) => {
      const content = text.trim();

      if (!content || isLoading || isSending || !userId) {
        return false;
      }

      setError(null);
      setIsSending(true);

      try {
        let conversationId = activeId;
        let history: AIChatMessage[] = active?.messages ?? [];

        if (!conversationId) {
          const created = await createConversation(userId, makeTitle(content));

          conversationId = created.id;
          setConversations((current) => [created, ...current]);
          setActiveId(created.id);
          history = [];
        }

        const saved = await insertMessage({ content, conversationId, role: 'user', userId });
        const withUser = [...history, saved];

        patch(conversationId, withUser);
        await reply(conversationId, withUser);
        return true;
      } catch (sendError) {
        setError(sendError instanceof Error ? sendError.message : 'Không gửi được tin nhắn.');
        return false;
      } finally {
        setIsSending(false);
      }
    },
    [active, activeId, isLoading, isSending, patch, reply, userId],
  );

  const retry = useCallback(async () => {
    const current = pending.current;

    if (!current || isSending) {
      return;
    }

    setError(null);
    setIsSending(true);
    await reply(current.conversationId, current.history);
    setIsSending(false);
  }, [isSending, reply]);

  return {
    activeId,
    canRetry,
    conversations,
    error: error ?? historyError,
    hasCrisis,
    safetyKind,
    historyError,
    isLoading,
    isSending,
    messages,
    remove: async (id: string) => {
      try {
        await deleteConversation(id);
        setConversations((list) => list.filter((item) => item.id !== id));
        setActiveId((current) => (current === id ? null : current));
        if (pending.current?.conversationId === id) {
          pending.current = null;
          setCanRetry(false);
          setError(null);
        }
        return true;
      } catch {
        return false;
      }
    },
    retry,
    retryHistory: () => {
      setHistoryError(null);
      setIsLoading(true);
      setLoadAttempt((attempt) => attempt + 1);
    },
    send,
    select: setActiveId,
    startNew: () => setActiveId(null),
  };
}
