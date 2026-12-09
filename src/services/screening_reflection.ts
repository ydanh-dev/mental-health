import screeningJson from '../data/screening.json';
import type { ScoreResult } from '../hooks/use_scoring';
import type { ScreeningData } from '../types/screening';
import { requestGroqChatCompletion } from './groq';

const screeningData = screeningJson as unknown as ScreeningData;

export async function requestScreeningReflection(
  answers: Record<string, string>,
  scores: ScoreResult,
) {
  try {
    return await requestGroqChatCompletion({
      maxTokens: 600,
      messages: [
        {
          content: buildReflectionPrompt(answers, scores),
          role: 'system',
        },
      ],
      responseFormat: 'text',
      temperature: 0.45,
    });
  } catch {
    return buildFallbackReflection(scores);
  }
}

function buildReflectionPrompt(answers: Record<string, string>, scores: ScoreResult) {
  const answeredItems = formatAnswers(answers);
  const wellbeing =
    scores.who5_pct >= 72
      ? 'khá nhẹ'
      : scores.who5_pct >= 50
        ? 'tương đối ổn nhưng vẫn có vài điểm đáng để ý'
        : 'khá nặng và cần đi chậm';

  return `
Bạn là Solen, một người bạn nhắn tin. Người dùng vừa làm xong check-in. Viết 1 đến 2 câu nhắn lại, tiếng Việt đời thường, như bạn bè nói chuyện.
Không nhắc tên thang đo hay điểm số, không gắn nhãn, không lời khuyên mạnh, không hotline, không bài thở. Không mở đầu bằng "Mình hiểu" hay "Nghe như".
Nói một điều cụ thể từ các lựa chọn của họ, đừng nói chung chung. Nếu có phần rất nặng, chỉ nói nhẹ rằng có điều gì đó đang khó trong lòng họ.

Nền cảm xúc: ${wellbeing}.
Các lựa chọn nổi bật: ${answeredItems || 'không có lựa chọn nổi bật rõ ràng'}.
`.trim();
}

function formatAnswers(answers: Record<string, string>) {
  const instruments = screeningData.instruments;

  return Object.entries(answers)
    .map(([questionId, answerValue]) => {
      const instrument = instruments.find((item) =>
        item.questions.some((question) => question.id === questionId),
      );
      const question = instrument?.questions.find((item) => item.id === questionId);
      const option = question ? screeningData.scales[question.scale].options.find((item) => item.value === answerValue) : undefined;

      if (!question || !option) {
        return '';
      }

      return `${question.text} → ${option.label}`;
    })
    .filter(Boolean)
    .slice(0, 8)
    .join('; ');
}

function buildFallbackReflection(scores: ScoreResult) {
  if (scores.who5_pct >= 72) {
    return 'Hôm nay bạn vẫn còn vài chỗ để tựa vào. Nếu có chuyện gì khiến bạn mở Solen, kể mình nghe nhé.';
  }

  if (scores.who5_pct >= 50) {
    return 'Hôm nay không hẳn nặng, nhưng cũng chưa nhẹ hẳn. Muốn kể tiếp thì qua phần trò chuyện nhé.';
  }

  return 'Hôm nay trong lòng bạn có vẻ đang nặng. Bạn chưa cần giải thích gì cả. Khi nào muốn nói thì kể chuyện nào dễ nói nhất trước.';
}
