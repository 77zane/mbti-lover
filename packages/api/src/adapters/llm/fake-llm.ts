import type { LLMMessage, LLMPort, LLMStreamChunk } from "../../domain/llm";

/**
 * In-memory LLM for tests/dev: returns canned text (no network, no API key) and
 * records the last messages so tests can assert what the prompt layer produced.
 */
export class FakeLLM implements LLMPort {
  lastMessages: LLMMessage[] = [];

  constructor(private readonly reply = "（示例报告内容）") {}

  complete(messages: LLMMessage[]): Promise<string> {
    this.lastMessages = messages;
    return Promise.resolve(this.reply);
  }

  async *stream(messages: LLMMessage[], _signal?: AbortSignal): AsyncIterable<LLMStreamChunk> {
    this.lastMessages = messages;
    // A reasoning chunk then the reply in two text chunks — exercises both paths.
    yield { type: "reasoning", text: "（思考中）" };
    const mid = Math.ceil(this.reply.length / 2);
    yield { type: "text", text: this.reply.slice(0, mid) };
    yield { type: "text", text: this.reply.slice(mid) };
  }
}
