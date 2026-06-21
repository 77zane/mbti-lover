import type { LLMPort, LLMStreamChunk } from "../domain/llm";
import type { MessageRepository } from "../domain/message";
import { buildChatAdvicePrompt } from "../prompts/chat-advice";
import type { Mbti, Message, Target } from "../shared";

/**
 * Companion chat for one target. Persists the user's message, streams the assistant's
 * reply from the LLM (yielding deltas), then persists the full reply once complete.
 */
export class ChatService {
  constructor(
    private readonly messages: MessageRepository,
    private readonly llm: LLMPort,
  ) {}

  history(targetId: string): Promise<Message[]> {
    return this.messages.listByTarget(targetId);
  }

  async *streamReply(
    input: { target: Target; selfMbti: Mbti; content: string },
    signal?: AbortSignal,
  ): AsyncIterable<LLMStreamChunk> {
    await this.messages.append(input.target.id, "user", input.content);
    const history = await this.messages.listByTarget(input.target.id);
    const prompt = buildChatAdvicePrompt({
      selfMbti: input.selfMbti,
      targetMbti: input.target.mbti,
      nickname: input.target.nickname,
      history,
    });

    // Accumulate only the answer text. `finally` runs even on abort (consumer stops
    // iterating → generator.return()), so a partial reply is still persisted.
    let full = "";
    try {
      for await (const chunk of this.llm.stream(prompt, signal)) {
        if (chunk.type === "text") full += chunk.text;
        yield chunk;
      }
    } finally {
      if (full.length > 0) await this.messages.append(input.target.id, "assistant", full);
    }
  }
}
