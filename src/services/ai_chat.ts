import type { ScoreResult } from "../hooks/use_scoring";
import type { OnboardingProfile } from "../types/onboarding";
import { sendMessage } from "./groq";

export type AIChatMessage = {
  content: string;
  id: string;
  role: "assistant" | "user";
};

export type AIChatResponse = {
  message: string;
  refused: boolean;
};

export async function requestAIChat(
  messages: AIChatMessage[],
  scores?: ScoreResult | null,
  onboardingProfile?: OnboardingProfile | null,
  displayName?: string,
  openingPrompt?: string,
): Promise<AIChatResponse> {
  const message = await sendMessage(messages, scores, onboardingProfile, displayName, openingPrompt);

  return {
    message,
    refused: false,
  };
}
