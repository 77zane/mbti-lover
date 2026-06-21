/** A single chat message, mirroring the OpenAI chat shape (provider-agnostic). */
export interface LLMMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

/** A streamed piece: the model's reasoning ("thinking") or the answer text. */
export type LLMStreamChunk = { type: "reasoning"; text: string } | { type: "text"; text: string };

/**
 * Port: an LLM behind an OpenAI-compatible contract. Business code builds messages
 * (via the prompts/ layer) and calls this — it never touches a concrete SDK.
 */
export interface LLMPort {
  /** One-shot completion — returns the full text (used by the report). */
  complete(messages: LLMMessage[]): Promise<string>;
  /**
   * Streaming completion for chat. Yields reasoning + text chunks as they arrive.
   * Pass an AbortSignal to cancel the upstream generation (stops further tokens/cost).
   */
  stream(messages: LLMMessage[], signal?: AbortSignal): AsyncIterable<LLMStreamChunk>;
}
