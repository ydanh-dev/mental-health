import type { ScoreResult } from '../hooks/use_scoring';
import type { OnboardingProfile } from '../types/onboarding';
import { getTimeContext } from '../utils/time_context';
import { buildChatTurn, cleanReply, finishChatReply } from './chat_prompt';
import { getSupabaseClient, isSupabaseConfigured } from './supabase';

export type GroqChatMessage = {
  content: string;
  role: 'assistant' | 'system' | 'user';
};

export interface ConversationMessage {
  role: 'user' | 'assistant';
  content: string;
}

type GroqChatCompletionInput = {
  maxTokens?: number;
  messages: GroqChatMessage[];
  responseFormat?: 'json_object' | 'text';
  temperature?: number;
};

// Key Groq chỉ nằm ở proxy (workers/groq-chat-worker.js), không đưa vào bundle.
const chatEndpoint = process.env.EXPO_PUBLIC_AI_CHAT_ENDPOINT;
const groqModel = process.env.EXPO_PUBLIC_GROQ_MODEL ?? 'openai/gpt-oss-120b';

export async function requestGroqChatCompletion({
  maxTokens = 1024,
  messages,
  responseFormat = 'json_object',
  temperature = 0.5,
}: GroqChatCompletionInput): Promise<string> {
  if (!chatEndpoint) {
    throw new Error('Chưa cấu hình EXPO_PUBLIC_AI_CHAT_ENDPOINT.');
  }

  const accessToken = isSupabaseConfigured
    ? (await getSupabaseClient().auth.getSession()).data.session?.access_token
    : undefined;

  let response: Response;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 30000);

  try {
    response = await fetch(chatEndpoint, {
      body: JSON.stringify({
        max_tokens: maxTokens,
        messages,
        model: groqModel,
        // Model gpt-oss là model suy luận: giảm mức suy luận để token không bị dùng hết trước khi ra câu trả lời.
        ...(groqModel.startsWith('openai/gpt-oss') && { reasoning_effort: 'low' }),
        ...(responseFormat === 'json_object' && { response_format: { type: 'json_object' } }),
        temperature,
      }),
      headers: {
        'Content-Type': 'application/json',
        ...(accessToken && { Authorization: `Bearer ${accessToken}` }),
      },
      method: 'POST',
      signal: controller.signal,
    });
  } catch {
    // Mất mạng, hết thời gian chờ hoặc không tới được máy chủ: nói bằng lời thường, không hiện lỗi kỹ thuật.
    throw new Error('Mình chưa kết nối được. Bạn kiểm tra mạng rồi bấm "Thử lại" nhé.');
  } finally {
    clearTimeout(timer);
  }

  if (response.status === 429) {
    throw new Error('Hôm nay mình đã trò chuyện khá nhiều rồi. Bạn nghỉ một chút nhé. Nếu bạn đang cần người thật ngay, hãy gọi 115 hoặc Ngày Mai.');
  }

  if (!response.ok) {
    const detail = await readGroqErrorDetail(response);
    console.warn(`Groq chat lỗi ${response.status}${detail ? `: ${detail}` : ''}`);
    throw new Error('Mình đang hơi trục trặc một chút. Bạn thử lại sau ít phút nhé.');
  }

  const data = await response.json();
  const content = data?.choices?.[0]?.message?.content;

  if (typeof content !== 'string') {
    throw new Error('Mình chưa nghĩ ra câu trả lời. Bạn thử gửi lại nhé.');
  }

  return cleanReply(content);
}

export async function sendMessage(
  messages: ConversationMessage[],
  scores: ScoreResult | null | undefined,
  onboardingProfile?: OnboardingProfile | null,
  displayName?: string,
  openingPrompt?: string,
): Promise<string> {
  const { systemPrompt, isSafetyMode, avoidFollowUp, listenOnly } = buildChatTurn(
    messages,
    getTimeContext(),
    scores,
    onboardingProfile,
    displayName,
    openingPrompt,
  );
  const slicedHistory = messages.slice(-12).map(({ content, role }) => ({
    content: content.slice(0, 1200),
    role,
  }));
  while (slicedHistory.length > 1 && slicedHistory[0].role !== 'user') {
    slicedHistory.shift();
  }
  const reply = await requestGroqChatCompletion({
    maxTokens: 512,
    messages: [
      { content: systemPrompt, role: 'system' },
      ...slicedHistory,
    ],
    responseFormat: 'text',
    temperature: isSafetyMode ? 0.3 : 0.5,
  });

  return finishChatReply(reply, isSafetyMode, avoidFollowUp, listenOnly);
}

async function readGroqErrorDetail(response: Response): Promise<string> {
  try {
    const data = await response.json();

    if (data && typeof data === 'object') {
      const rawError = 'error' in data ? data.error : '';
      const error =
        typeof rawError === 'string'
          ? rawError
          : rawError && typeof rawError === 'object' && 'message' in rawError
            ? String(rawError.message)
            : '';
      const detail = 'detail' in data && typeof data.detail === 'string' ? data.detail : '';

      return [error, detail].filter(Boolean).join(' - ');
    }
  } catch {
    return '';
  }

  return '';
}
