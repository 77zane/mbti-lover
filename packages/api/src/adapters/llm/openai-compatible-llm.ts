import OpenAI from "openai";
import type { ChatCompletionMessageParam } from "openai/resources/chat/completions";
import type { LLMMessage, LLMPort, LLMStreamChunk } from "../../domain/llm";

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
    // Use Node's global fetch: the SDK's default keep-alive agent triggers
    // "Premature close" against some gateways (e.g. opencode zen); global fetch doesn't.
    this.client = new OpenAI({
      baseURL: opts.baseURL,
      apiKey: opts.apiKey,
      fetch: globalThis.fetch,
    });
  }

  async complete(messages: LLMMessage[]): Promise<string> {
    const res = await this.client.chat.completions.create({
      model: this.opts.model,
      messages: messages as ChatCompletionMessageParam[],
    });
    return res.choices[0]?.message?.content ?? "";
  }

  async *stream(messages: LLMMessage[], signal?: AbortSignal): AsyncIterable<LLMStreamChunk> {
    const stream = await this.client.chat.completions.create(
      {
        model: this.opts.model,
        messages: messages as ChatCompletionMessageParam[],
        stream: true,
      },
      { signal },
    );
    for await (const chunk of stream) {
      // reasoning_content is a provider extension (DeepSeek) not in the SDK types.
      const delta = chunk.choices[0]?.delta as
        | { content?: string | null; reasoning_content?: string | null }
        | undefined;
      if (delta?.reasoning_content) yield { type: "reasoning", text: delta.reasoning_content };
      if (delta?.content) yield { type: "text", text: delta.content };
    }
  }
}
