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
  /** Relationship background: seeded by the compatibility report, then refreshed by the
   * rolling summary of older turns. Null until a report is generated. */
  summary: string | null;
  /** Recent turns kept verbatim (everything after the summary watermark). */
  history: Message[];
}): LLMMessage[] {
  return [
    {
      role: "system",
      content:
        `${ANALYST_PERSONA} 用户的 MBTI 是 ${input.selfMbti},对方「${input.nickname}」的 MBTI 是 ${input.targetMbti}。` +
        "(这是当前准确的 MBTI;若较早摘要或对话中出现过不同类型,一律以此为准。)" +
        (input.summary ? `\n\n【关系背景与较早对话摘要】\n${input.summary}` : "") +
        "\n请结合上述背景与下面的近期对话,简洁、具体、可执行地回应用户最新的问题。",
    },
    ...input.history.map((m) => ({ role: m.role, content: m.content })),
  ];
}
