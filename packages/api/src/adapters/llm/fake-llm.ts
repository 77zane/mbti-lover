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
}
