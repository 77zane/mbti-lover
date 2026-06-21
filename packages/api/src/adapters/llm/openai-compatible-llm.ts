import OpenAI from "openai";
import type { ChatCompletionMessageParam } from "openai/resources/chat/completions";
import type { LLMMessage, LLMPort } from "../../domain/llm";

interface OpenAICompatibleLLMOpts {
  baseURL: string;
  apiKey: string;
  model: string;
}

/**
 * Real LLM adapter against any OpenAI-compatible endpoint (DeepSeek/opencode zen/…),
 * configured by base URL + key + model. Swapping providers = change config, not code.
 */
export class OpenAICompatibleLLM implements LLMPort {
  private readonly client: OpenAI;

  constructor(private readonly opts: OpenAICompatibleLLMOpts) {
    this.client = new OpenAI({ baseURL: opts.baseURL, apiKey: opts.apiKey });
  }

  async complete(messages: LLMMessage[]): Promise<string> {
    const res = await this.client.chat.completions.create({
      model: this.opts.model,
      messages: messages as ChatCompletionMessageParam[],
    });
    return res.choices[0]?.message?.content ?? "";
  }
}
