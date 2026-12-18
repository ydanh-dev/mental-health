import { reflectionFacts } from '../data/screening_copy';
import type { ScoreResult } from '../hooks/use_scoring';
import { requestGroqChatCompletion } from './groq';

export async function requestScreeningReflection(
  answers: Record<string, string>,
  scores: ScoreResult,
) {
  if (scores.isCrisis) {
    return 'Bạn cho biết đã có lúc nghĩ đến cái chết hoặc việc làm đau bản thân. Nếu lúc này bạn thấy mình không an toàn, hãy nhờ người bạn tin tưởng ở bên và xem các cách liên hệ hỗ trợ bên dưới.';
  }

  const facts = reflectionFacts(answers);
  if (!facts.length) return 'Mình chưa đọc được câu trả lời của bạn để tổng hợp kết quả.';
  const fallback = facts.join(' ');
  try {
    const reply = await requestGroqChatCompletion({
      maxTokens: 600,
      messages: [{
        role: 'system',
        content: `Viết lại hai ý dưới tiêu đề “Hai tuần qua của bạn” thành 1–2 câu tiếng Việt đời thường, gọi người đọc là “bạn”. Giữ đúng từng tần suất và cả hai ý. Không thêm nguyên nhân, cảm xúc, chẩn đoán, lời khuyên hay câu hỏi. Không suy ra hôm nay thế nào, không so sánh với trước. Không dùng ẩn dụ, không gọi tâm trạng là nặng hay nhẹ. Chỉ trả lời bằng lời nhận xét.
${fallback}`,
      }],
      responseFormat: 'text',
      temperature: 0.2,
    });
    return !reply || /nặng|nhẹ|ánh sáng|chỗ tựa|đi chậm|hôm nay|^ừ/iu.test(reply) ? fallback : reply;
  } catch {
    return fallback;
  }
}
