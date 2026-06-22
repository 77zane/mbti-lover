import type { LLMMessage } from "../domain/llm";
import type { Message } from "../shared";

/**
 * Build the prompt that folds older turns into the rolling summary: merge the prior
 * summary with the to-be-folded messages into one updated, concise summary. Pure.
 */
export function buildConversationSummaryPrompt(input: {
  priorSummary: string | null;
  messages: Message[];
}): LLMMessage[] {
  const convo = input.messages
    .map((m) => `${m.role === "user" ? "用户" : "助手"}:${m.content}`)
    .join("\n");
  return [
    {
      role: "system",
      content:
        "你在维护一段恋爱咨询对话的滚动摘要。把【已有摘要】和【新增对话】合并成一份更新后的简洁摘要," +
        "保留关键事实、关系进展、用户偏好与待跟进点,去掉寒暄与冗余。只输出摘要正文,不要解释。",
    },
    {
      role: "user",
      content:
        (input.priorSummary ? `【已有摘要】\n${input.priorSummary}\n\n` : "") +
        `【新增对话】\n${convo}`,
    },
  ];
}
