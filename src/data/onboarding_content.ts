import type { OnboardingGoal, OnboardingTrigger, SleepHabit } from '../types/onboarding';

export const onboardingContent = {
  action: {
    back: 'Quay lại',
    finish: 'Xong rồi',
    next: 'Tiếp theo',
    skip: 'Bỏ qua',
  },
  intro: {
    eyebrow: 'Làm quen với Solen',
    title: 'Để Solen hiểu bạn hơn một chút.',
    description:
      'Ba câu hỏi này giúp Solen hiểu bạn muốn trò chuyện về điều gì. Bạn có thể đổi sau.',
  },
  steps: [
    {
      description: 'Chọn tối đa 2 điều gần với bạn nhất lúc này.',
      key: 'goals',
      title: 'Bạn muốn Solen giúp gì trước?',
    },
    {
      description: 'Bạn có thể chọn nhiều câu trả lời.',
      key: 'triggers',
      title: 'Điều gì thường khiến bạn căng thẳng?',
    },
    {
      description: 'Chọn câu mô tả đúng nhất giấc ngủ gần đây của bạn.',
      key: 'sleep',
      title: 'Giấc ngủ gần đây thế nào?',
    },
  ],
} as const;

export const onboardingGoals: Array<{
  body: string;
  id: OnboardingGoal;
  title: string;
}> = [
  {
    body: 'Nhận biết khi nào bạn buồn, lo lắng hay bực mình.',
    id: 'understand_feelings',
    title: 'Hiểu cảm xúc hơn',
  },
  {
    body: 'Theo dõi giờ đi ngủ và cảm giác khi thức dậy.',
    id: 'sleep_better',
    title: 'Ngủ ngon hơn',
  },
  {
    body: 'Xem việc nào đang khiến bạn căng thẳng nhất.',
    id: 'reduce_overload',
    title: 'Bớt quá tải',
  },
  {
    body: 'Dành vài phút mỗi ngày để xem mình cảm thấy thế nào.',
    id: 'build_rhythm',
    title: 'Theo dõi cảm xúc',
  },
];

export const onboardingTriggers: Array<{
  body: string;
  id: OnboardingTrigger;
  title: string;
}> = [
  {
    body: 'Deadline, việc học, việc làm, hoặc kỳ vọng phải theo kịp.',
    id: 'work_study',
    title: 'Công việc / học tập',
  },
  {
    body: 'Tin nhắn, khoảng cách, mâu thuẫn, hoặc cảm giác không được hiểu.',
    id: 'relationships',
    title: 'Mối quan hệ',
  },
  {
    body: 'Những điều chưa rõ, kế hoạch đổi liên tục, hoặc phải chờ đợi.',
    id: 'uncertainty',
    title: 'Những điều chưa chắc chắn',
  },
  {
    body: 'Cảm giác phải làm tốt hơn, nhanh hơn, đúng hơn.',
    id: 'self_pressure',
    title: 'Áp lực từ chính mình',
  },
  {
    body: 'Quá nhiều thông báo, nội dung, âm thanh, hoặc việc cần nhớ.',
    id: 'too_much_input',
    title: 'Quá nhiều thông tin',
  },
];

export const onboardingSleepHabits: Array<{
  body: string;
  id: SleepHabit;
  title: string;
}> = [
  {
    body: 'Ngủ và thức dậy khá đều.',
    id: 'steady',
    title: 'Khá đều',
  },
  {
    body: 'Thường trễ hơn dự định.',
    id: 'late',
    title: 'Hay ngủ muộn',
  },
  {
    body: 'Dễ tỉnh giấc hoặc ngủ không liền mạch.',
    id: 'interrupted',
    title: 'Bị ngắt quãng',
  },
  {
    body: 'Thức dậy vẫn thấy chưa được nghỉ đủ.',
    id: 'tired_morning',
    title: 'Sáng vẫn mệt',
  },
  {
    body: 'Mình chưa rõ thói quen ngủ của mình.',
    id: 'not_sure',
    title: 'Chưa chắc',
  },
];

export function describeOnboardingProfile(
  profile: {
    goals: OnboardingGoal[];
    sleepHabit: SleepHabit | null;
    triggers: OnboardingTrigger[];
  } | null | undefined,
) {
  if (!profile) {
    return '';
  }

  const goals = profile.goals
    .map((goal) => onboardingGoals.find((item) => item.id === goal)?.title)
    .filter(Boolean)
    .join(', ');
  const triggers = profile.triggers
    .map((trigger) => onboardingTriggers.find((item) => item.id === trigger)?.title)
    .filter(Boolean)
    .join(', ');
  const sleepHabit = onboardingSleepHabits.find((item) => item.id === profile.sleepHabit)?.title;

  return [
    goals ? `Mục tiêu người dùng chọn: ${goals}.` : '',
    triggers ? `Những điều dễ chạm vào cảm xúc: ${triggers}.` : '',
    sleepHabit ? `Nhịp ngủ gần đây: ${sleepHabit}.` : '',
  ].filter(Boolean).join('\n');
}
