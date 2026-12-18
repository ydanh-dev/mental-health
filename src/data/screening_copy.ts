import screening from './screening.json';
import type { ScreeningData } from '../types/screening';

// Mỗi cụm mô tả đúng nội dung câu hỏi, kể cả khi có nhiều khả năng trong cùng một câu.
export const experiences: Record<string, string> = {
  who5_1: 'cảm thấy vui vẻ',
  who5_2: 'cảm thấy bình tĩnh và thư giãn',
  who5_3: 'cảm thấy tràn đầy năng lượng',
  who5_4: 'thấy tỉnh táo và được nghỉ ngơi đủ khi thức dậy',
  who5_5: 'thấy những việc hằng ngày thú vị',
  phq9_1: 'ít hứng thú hoặc ít thấy vui khi làm mọi việc',
  phq9_2: 'thấy buồn, trống rỗng hoặc mất hy vọng',
  phq9_3: 'gặp vấn đề về giấc ngủ',
  phq9_4: 'thấy mệt hoặc thiếu sức lực',
  phq9_5: 'chán ăn hoặc ăn nhiều hơn bình thường',
  phq9_6: 'thấy bản thân kém cỏi hoặc nghĩ mình làm người khác thất vọng',
  phq9_7: 'khó tập trung',
  phq9_8: 'nói hoặc cử động chậm hơn bình thường, hoặc thấy bồn chồn',
  phq9_9: 'nghĩ đến cái chết hoặc việc làm đau bản thân',
  gad7_1: 'thấy lo lắng hoặc căng thẳng',
  gad7_2: 'khó ngừng lo lắng',
  gad7_3: 'lo quá nhiều về nhiều việc khác nhau',
  gad7_4: 'khó thư giãn',
  gad7_5: 'bồn chồn đến mức khó ngồi yên',
  gad7_6: 'dễ cáu hoặc bực mình',
  gad7_7: 'thấy sợ như sắp có chuyện không hay xảy ra',
};

const frequencyPhrases: Record<string, string> = {
  never: 'Trong hai tuần qua, bạn chưa lần nào',
  always: 'Bạn luôn',
  several_days: 'Có vài ngày bạn',
};

export function reflectionFacts(answers: Record<string, string>) {
  const data = screening as unknown as ScreeningData;
  const facts = data.instruments.flatMap(({ questions, scoring }) =>
    questions.flatMap(({ id, scale }) => {
      const value = answers[id];
      const option = data.scales[scale].options.find((item) => item.value === value);
      if (!option || !experiences[id] || value === 'not_at_all') return [];
      const frequency = frequencyPhrases[value] ?? `${option.label}, bạn`;
      const score = scoring.scale_values[value];
      // Ưu tiên khó khăn thường gặp, sau đó chọn cả điểm tốt và điểm ít gặp của WHO-5.
      const priority = scale === 'frequency_4' ? score + 5 : score;
      return [{ priority, text: `${frequency} ${experiences[id]}.` }];
    }),
  ).sort((a, b) => b.priority - a.priority);

  if (facts.length <= 2) return facts.map((fact) => fact.text);
  const second = facts[1].priority > 5 ? facts[1] : facts[facts.length - 1];
  return [facts[0].text, second.text];
}
