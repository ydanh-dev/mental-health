import type { ScoreResult } from "../hooks/use_scoring";
import type { AIChatMessage } from "../services/ai_chat";
import { describeOnboardingProfile } from "./onboarding_content";
import type { OnboardingProfile } from "../types/onboarding";

export const aiChatContent = {
  initialMessages: [
    {
      content:
        "Mình ở đây để cùng bạn gỡ cảm xúc thành từng bước nhỏ. Hôm nay trong lòng bạn đang có gì?",
      id: "welcome",
      role: "assistant",
    },
  ] satisfies AIChatMessage[],
  errors: {
    load: "Không đọc được đoạn chat đã lưu.",
    save: "Không lưu được đoạn chat trên thiết bị.",
    send: "Không gửi được tin nhắn.",
    reset: "Không xoá được đoạn chat đã lưu.",
  },
  header: {
    eyebrow: "Bạn đồng hành AI",
    title: "Trò chuyện",
    aiNotice: "Solen là AI, không phải người thật hay chuyên gia.",
    savedStatus: "Đã lưu trên thiết bị",
    emptyStatus: "Ở đây để lắng nghe bạn",
    newChat: "Đoạn chat mới",
    chatListLabel: "Các đoạn chat",
    untitledChat: "Đoạn chat mới",
  },
  composer: {
    continuePlaceholder: "Viết tiếp từ đoạn này...",
    startPlaceholder: "Hôm nay trong lòng bạn đang có gì?",
    sendLabel: "Gửi",
  },
} as const;

export function buildInitialAIChatMessages(
  scores?: ScoreResult | null,
  onboardingProfile?: OnboardingProfile | null,
): AIChatMessage[] {
  return [
    {
      content: buildInitialAIChatMessage(scores, onboardingProfile),
      id: "welcome",
      role: "assistant",
    },
  ];
}

function buildInitialAIChatMessage(
  scores?: ScoreResult | null,
  onboardingProfile?: OnboardingProfile | null,
) {
  void onboardingProfile;

  if (!scores) {
    return "Chào bạn. Hôm nay sao rồi?";
  }

  if (scores.isCrisis) {
    return "Mình thấy có điều gì đó đang nặng với bạn. Chưa muốn nói thì thôi, bạn cứ kể phần nào dễ nói trước cũng được.";
  }

  if (scores.needsDeepScreen) {
    return "Dạo này chắc không nhẹ nhàng gì nhỉ. Bạn muốn kể từ đâu cũng được.";
  }

  if (scores.who5_pct <= 72) {
    return "Hôm nay trong đầu bạn đang có chuyện gì không?";
  }

  return "Hôm nay bạn có vẻ khá ổn. Mà chắc có chuyện gì nên bạn mới mở đây, đúng không?";
}
