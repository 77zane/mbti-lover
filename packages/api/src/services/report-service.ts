import type { LLMPort } from "../domain/llm";
import { buildCompatibilityReportPrompt } from "../prompts/compatibility-report";
import type { Mbti, Target } from "../shared";

/**
 * Generates a compatibility report — the initial version of the relationship 画像.
 * Orchestration only: build the prompt (prompts/ layer) then call the LLM port.
 * Data fetching + authorization happen in the route; this stays trivially testable.
 */
export class ReportService {
  constructor(private readonly llm: LLMPort) {}

  async generate(input: { selfMbti: Mbti; target: Target }): Promise<{ report: string }> {
    const messages = buildCompatibilityReportPrompt({
      selfMbti: input.selfMbti,
      targetMbti: input.target.mbti,
      nickname: input.target.nickname,
    });
    const report = await this.llm.complete(messages);
    return { report };
  }
}
