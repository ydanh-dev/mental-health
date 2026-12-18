import type { ScoreResult } from "../hooks/use_scoring";
import type { AIChatMessage } from "../services/ai_chat";
import type { OnboardingProfile } from "../types/onboarding";

export const aiChatContent = {
  initialMessages: [
    {
      content:
        "Chào bạn. Hôm nay bạn muốn kể gì?",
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
    startPlaceholder: "Bạn đang nghĩ gì vậy?",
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
    return "Mình muốn hỏi thăm bạn một chút. Lúc này bạn có an toàn không?";
  }

  if (scores.needsDeepScreen) {
    return "Dạo này bạn thấy thế nào? Bạn cứ kể từ chuyện bạn muốn nói nhất nhé.";
  }

  if (scores.who5_pct <= 72) {
    return "Hôm nay bạn muốn nói chuyện gì?";
  }

  return "Chào bạn. Hôm nay bạn muốn kể gì?";
}
