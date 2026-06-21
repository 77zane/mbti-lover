import type { LLMMessage, LLMPort } from "../../domain/llm";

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

  async *stream(messages: LLMMessage[]): AsyncIterable<string> {
    this.lastMessages = messages;
    // Emit in two chunks so consumers exercise the streaming/concatenation path.
    const mid = Math.ceil(this.reply.length / 2);
    yield this.reply.slice(0, mid);
    yield this.reply.slice(mid);
  }
}
