import type { LLMMessage } from "../domain/llm";
import type { Mbti, Message } from "../shared";
import { ANALYST_PERSONA } from "./persona";

/**
 * Build the companion-chat prompt: persona + both MBTIs + the conversation so far
 * (its last entry is the user's latest question). Pure function — add the evolving
 * relationship memory here in a later slice.
 */
export function buildChatAdvicePrompt(input: {
  selfMbti: Mbti;
  targetMbti: Mbti;
  nickname: string;
  history: Message[];
}): LLMMessage[] {
  return [
    {
      role: "system",
      content:
        `${ANALYST_PERSONA} 用户的 MBTI 是 ${input.selfMbti},对方「${input.nickname}」的 MBTI 是 ${input.targetMbti}。` +
        "请基于以下对话历史,简洁、具体、可执行地回应用户最新的问题。",
    },
    ...input.history.map((m) => ({ role: m.role, content: m.content })),
  ];
}
