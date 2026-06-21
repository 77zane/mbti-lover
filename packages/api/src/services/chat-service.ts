import type { LLMPort } from "../domain/llm";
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

  async *streamReply(input: {
    target: Target;
    selfMbti: Mbti;
    content: string;
  }): AsyncIterable<string> {
    await this.messages.append(input.target.id, "user", input.content);
    const history = await this.messages.listByTarget(input.target.id);
    const prompt = buildChatAdvicePrompt({
      selfMbti: input.selfMbti,
      targetMbti: input.target.mbti,
      nickname: input.target.nickname,
      history,
    });

    let full = "";
    for await (const delta of this.llm.stream(prompt)) {
      full += delta;
      yield delta;
    }
    await this.messages.append(input.target.id, "assistant", full);
  }
}
