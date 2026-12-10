import type { ScoreResult } from '../hooks/use_scoring';
import type { OnboardingProfile } from '../types/onboarding';
import { getTimeContext } from '../utils/time_context';
import { buildCrisisSystemPrompt, buildHarmOthersSystemPrompt, buildSystemPrompt, pickPromptKind } from './chat_prompt';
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
    });
  } catch {
    // Mất mạng hoặc không tới được máy chủ: nói bằng lời thường, không hiện lỗi kỹ thuật.
    throw new Error('Mình chưa kết nối được. Bạn kiểm tra mạng rồi bấm "Thử lại" nhé.');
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

// Model đôi khi chèn ký tự vô hình hoặc hàng loạt dòng trống: bỏ hết, giữ tối đa một dòng trống giữa các đoạn.
const GENERIC_CLOSER = /^(nếu (bạn )?(muốn|cần)[^.?!]*(mình|tôi)[^.?!]*|(mình|tôi) (luôn )?(sẵn sàng|ở đây|lắng nghe)[^.?!]*)[.!]?$/i;

// Bỏ câu kết sáo ("Nếu muốn nói thêm, mình sẵn sàng nghe") khi trước đó đã có câu nội dung.
export function stripGenericCloser(text: string) {
  const sentences = text.match(/[^.?!]+[.?!]*\s*/g) ?? [text];
  const last = sentences[sentences.length - 1]?.trim() ?? '';

  return sentences.length > 1 && GENERIC_CLOSER.test(last) ? sentences.slice(0, -1).join('').trim() : text;
}

export function cleanReply(text: string) {
  return text
    .replace(/[\u200B-\u200D\uFEFF\uFFFC\u00A0]/g, ' ')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export async function sendMessage(
  messages: ConversationMessage[],
  scores: ScoreResult | null | undefined,
  onboardingProfile?: OnboardingProfile | null,
  displayName?: string,
): Promise<string> {
  // Chỉ xét vài tin gần nhất để cả cuộc chat không bị kẹt ở chế độ an toàn mãi.
  const kind = pickPromptKind(messages);
  const isSafetyMode = kind !== 'normal';
  const systemPrompt =
    kind === 'crisis'
      ? buildCrisisSystemPrompt()
      : kind === 'harm_others'
        ? buildHarmOthersSystemPrompt()
        : buildSystemPrompt(scores, getTimeContext(), onboardingProfile, displayName);

  const reply = await requestGroqChatCompletion({
    messages: [
      { content: systemPrompt, role: 'system' },
      ...messages.map(({ content, role }) => ({
        content,
        role,
      })),
    ],
    responseFormat: 'text',
    temperature: isSafetyMode ? 0.3 : 0.85,
  });

  return isSafetyMode ? reply.replace(/^Tôi /, 'Mình ') : stripGenericCloser(reply);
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
