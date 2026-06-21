/** A single chat message, mirroring the OpenAI chat shape (provider-agnostic). */
export interface LLMMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

/**
 * Port: a text-completion LLM behind an OpenAI-compatible contract.
 * Business code builds messages (via the prompts/ layer) and calls this — it never
 * touches a concrete SDK. Non-streaming for now; streaming can be added for chat.
 */
export interface LLMPort {
  complete(messages: LLMMessage[]): Promise<string>;
}
