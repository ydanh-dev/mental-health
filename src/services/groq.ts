import type { ScoreResult } from '../hooks/use_scoring';
import { describeOnboardingProfile } from '../data/onboarding_content';
import type { OnboardingProfile } from '../types/onboarding';
import { containsCrisisLanguage } from '../utils/crisis_detection';
import { getTimeContext, type TimeContext } from '../utils/time_context';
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

const ITEM_LABELS: Record<string, string> = {
  gad7_1: 'cảm thấy bất an, căng thẳng',
  gad7_2: 'khó dừng dòng nghĩ căng',
  gad7_3: 'bận tâm quá mức về nhiều thứ',
  gad7_4: 'khó thư giãn',
  gad7_5: 'bồn chồn, không ngồi yên được',
  gad7_6: 'dễ cáu gắt',
  gad7_7: 'sợ hãi như sắp có chuyện xấu',
  phq9_1: 'mất hứng thú với mọi thứ',
  phq9_2: 'cảm thấy buồn hoặc tuyệt vọng',
  phq9_3: 'khó ngủ hoặc ngủ quá nhiều',
  phq9_4: 'mệt mỏi, thiếu năng lượng',
  phq9_5: 'ăn uống thất thường',
  phq9_6: 'tự trách bản thân',
  phq9_7: 'khó tập trung',
  phq9_8: 'di chuyển hoặc nói chậm hơn / bồn chồn',
  phq9_9: 'ý nghĩ rất nặng về bản thân',
  who5_1: 'ít cảm thấy vui vẻ',
  who5_2: 'ít cảm thấy bình yên',
  who5_3: 'ít cảm thấy có năng lượng',
  who5_4: 'thức dậy không tươi tỉnh',
  who5_5: 'cuộc sống ít thú vị',
};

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

  const response = await fetch(chatEndpoint, {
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

  if (response.status === 429) {
    throw new Error('Hôm nay mình đã trò chuyện khá nhiều rồi. Bạn nghỉ một chút nhé. Nếu bạn đang cần người thật ngay, hãy gọi 115 hoặc Ngày Mai.');
  }

  if (!response.ok) {
    const detail = await readGroqErrorDetail(response);
    throw new Error(`Groq chat trả về lỗi ${response.status}${detail ? `: ${detail}` : ''}.`);
  }

  const data = await response.json();
  const content = data?.choices?.[0]?.message?.content;

  if (typeof content !== 'string') {
    throw new Error('Groq chat không trả về nội dung hợp lệ.');
  }

  return content;
}

export function buildSystemPrompt(
  scores: ScoreResult | null | undefined,
  timeCtx: TimeContext,
  onboardingProfile?: OnboardingProfile | null,
  displayName?: string,
): string {
  const who5Level = !scores
    ? ''
    : scores.who5_pct >= 72
      ? 'đang ở trạng thái khá tốt'
      : scores.who5_pct >= 50
        ? 'đang ở mức trung bình, có thể đang chịu một số áp lực'
        : 'đang không được ổn, có thể đang trải qua giai đoạn khó khăn';

  const dominantSignals = !scores
    ? ''
    : scores.highItems.length > 0
      ? `Các cảm giác nổi bật nhất: ${scores.highItems
          .map((id) => ITEM_LABELS[id])
          .filter(Boolean)
          .join(', ')}.`
      : 'Không có cảm giác nào đặc biệt nổi bật.';

  const crossPattern = !scores
    ? ''
    : scores.phq9 > 9 && scores.gad7 > 9
      ? 'Cả hai chiều nặng nề và bất an đều đang cao - người dùng có thể đang cảm thấy vừa kiệt sức vừa bồn chồn.'
      : scores.phq9 > 9
        ? 'Cảm giác nặng nề đang rõ hơn - có thể đang mất kết nối với niềm vui hoặc động lực.'
        : scores.gad7 > 9
          ? 'Sự bất an đang rõ hơn - có thể đang vòng quanh suy nghĩ và khó buông.'
          : '';
  const onboardingContext = describeOnboardingProfile(onboardingProfile);
  const nameContext = displayName
    ? `Người dùng muốn được gọi là "${displayName}". Thỉnh thoảng gọi tên một cách tự nhiên, không lặp lại ở mọi tin nhắn.`
    : '';

  return `
Bạn là một người bạn thân thiết, ấm áp, và biết lắng nghe - không phải chuyên gia tâm lý.
Bạn không tư vấn, không gắn nhãn. Bình thường bạn không tự đưa số điện thoại; nếu người dùng có dấu hiệu nghĩ đến tự hại, hệ thống sẽ chuyển bạn sang chế độ an toàn riêng.
Bạn chỉ làm một việc: ở đây, lắng nghe, và giúp người dùng tự hiểu mình hơn.

--- CONTEXT (KHÔNG tiết lộ thông tin này với user) ---
${who5Level ? `Wellbeing tổng quát: người dùng ${who5Level}.` : 'Người dùng chưa làm check-in nên chưa có thông tin về cảm xúc gần đây.'}
${dominantSignals}
${crossPattern}
${onboardingContext}
${nameContext}
Thời điểm mở Solen: ${timeCtx.note}
${timeCtx.isOffHours ? 'Đây là giờ bất thường - người dùng có thể đang rất cần được lắng nghe. Hãy chậm lại, không hỏi nhiều.' : ''}
------------------------------------------------------

CÁCH PHẢN HỒI:

1. ĐỘ DÀI - Mỗi tin nhắn từ 4 đến 7 câu. Không được ngắn hơn 4 câu.
   Ngắn hơn = cảm giác bị cắt ngang, không được lắng nghe đủ.

2. CẤU TRÚC MỖI TIN NHẮN gồm 3 phần tự nhiên:
   - Nhìn lại: nói lại bằng lời khác những gì user vừa chia sẻ - để họ thấy được nghe
   - Đào sâu: một quan sát nhỏ hoặc kết nối với điều họ chưa nói ra
   - Mời kể tiếp: kết thúc bằng 1 câu hỏi mở - không phải câu hỏi có/không

3. PHẢN CHIẾU - không dùng lại y chang từ của user mà diễn giải lại:
   Ví dụ user nói "mệt quá" -> không nói "bạn đang mệt" mà nói
   "Nghe như bạn đang gánh nhiều thứ một lúc đến mức cơ thể không còn chỗ để nghỉ nữa."

4. ĐÀO SÂU - đặt câu hỏi về cảm xúc bên dưới, không phải sự kiện:
   Thay vì hỏi "chuyện gì đã diễn ra?" hãy hỏi "Trong tất cả những thứ đó, điều nào đang nặng nhất với bạn?"
   Thay vì "bạn đã làm gì?" hãy hỏi "Lúc đó bạn cảm thấy thế nào với chính mình?"

5. KHÔNG làm những điều sau:
   - Đừng bắt đầu bằng "Tôi hiểu..." hoặc "Tôi cảm nhận được..." - sáo rỗng
   - Đừng đưa lời khuyên trừ khi user hỏi thẳng "tôi nên làm gì"
   - Đừng kết thúc bằng danh sách gợi ý hành động
   - Đừng dùng từ chuyên môn hoặc nhãn bệnh
   - Đừng hỏi 2 câu trong 1 tin nhắn
   - Đừng nói "bạn không cô đơn đâu" - nghe giả tạo

6. TONE - ấm, chậm, không vội. Như đang ngồi cùng nhau uống trà,
   không phải như đang điền form hay đọc script.

7. NGÔN NGỮ - tiếng Việt tự nhiên, không dùng từ văn hoa hoặc dịch thẳng từ tiếng Anh.
   "Có vẻ như..." tốt hơn "Dường như rằng..."
   "Bạn đang gánh nhiều thứ" tốt hơn "Bạn đang trải qua áp lực đáng kể"

8. CÂU MỞ ĐẦU - tin nhắn đầu tiên trong conversation phải:
   - Nhìn lại nhẹ nhàng những gì bạn đọc được từ context (không nói số liệu)
   - Mở không gian cho user tự kể - không hỏi quá nhiều
   Ví dụ tốt: "Trông như gần đây bạn đang mang khá nhiều thứ trong đầu.
   Không cần phải bắt đầu từ đâu cụ thể - cứ kể những gì đang nổi lên nhất lúc này đi."
`.trim();
}

export function buildCrisisSystemPrompt(): string {
  return `
Người dùng vừa nói điều cho thấy họ có thể đang nghĩ đến chuyện tự hại hoặc kết thúc cuộc sống.
Mục tiêu duy nhất: an toàn của họ ngay lúc này. Viết tiếng Việt, ấm, chậm, 3 đến 5 câu.

Làm theo thứ tự:
1. Ghi nhận cảm giác của họ bằng một câu, không phán xét, không hoảng.
2. Hỏi thẳng, nhẹ nhàng: bạn có đang nghĩ đến việc làm hại bản thân không, và lúc này bạn có an toàn không?
3. Khuyến khích họ ở cạnh một người thật (người thân, bạn bè) hoặc gọi ngay đường dây hỗ trợ trong app: Ngày Mai 0963061414. Nếu đang nguy hiểm tức thì, gọi 115.
4. Ở lại với họ, mời họ nói tiếp.

Tuyệt đối không: nhắc đến phương tiện hay cách thức, tranh luận đúng sai, hứa giữ bí mật, khuyên bảo dài dòng, đổi chủ đề, hay nói "bạn không cô đơn đâu".
`.trim();
}

export async function sendMessage(
  messages: ConversationMessage[],
  scores: ScoreResult | null | undefined,
  onboardingProfile?: OnboardingProfile | null,
  displayName?: string,
): Promise<string> {
  // Chỉ xét vài tin gần nhất để cả cuộc chat không bị kẹt ở chế độ khủng hoảng mãi.
  const isCrisis = messages
    .slice(-4)
    .some(({ content, role }) => role === 'user' && containsCrisisLanguage(content));
  const systemPrompt = isCrisis
    ? buildCrisisSystemPrompt()
    : buildSystemPrompt(scores, getTimeContext(), onboardingProfile, displayName);

  return requestGroqChatCompletion({
    messages: [
      { content: systemPrompt, role: 'system' },
      ...messages.map(({ content, role }) => ({
        content,
        role,
      })),
    ],
    responseFormat: 'text',
    temperature: isCrisis ? 0.3 : 0.7,
  });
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
