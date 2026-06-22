import type { LLMPort } from "../domain/llm";
import type { TargetMemoryRepository } from "../domain/target-memory";
import type { TargetReport, TargetReportRepository } from "../domain/target-report";
import { buildCompatibilityReportPrompt } from "../prompts/compatibility-report";
import type { Mbti, Target } from "../shared";

/**
 * Generates a compatibility report — the initial version of the relationship 画像.
 * Orchestration only: build the prompt (prompts/ layer) then call the LLM port.
 * Data fetching + authorization happen in the route; this stays trivially testable.
 *
 * The report is persisted (so the detail page can show it without re-spending tokens)
 * and also seeds the target's memory (the relationship 画像 in our minimal design):
 * the first chat picks it up as background, and conversation refreshes it from there.
 */
export class ReportService {
  constructor(
    private readonly llm: LLMPort,
    private readonly memory: TargetMemoryRepository,
    private readonly reports: TargetReportRepository,
  ) {}

  /** The stored report, or null if one hasn't been generated yet. */
  get(targetId: string): Promise<TargetReport | null> {
    return this.reports.get(targetId);
  }

  async generate(input: { selfMbti: Mbti; target: Target }): Promise<{ report: string }> {
    const messages = buildCompatibilityReportPrompt({
      selfMbti: input.selfMbti,
      targetMbti: input.target.mbti,
      nickname: input.target.nickname,
    });
    const report = await this.llm.complete(messages);
    await this.reports.save(input.target.id, report);
    // Seed it as the initial memory — but never clobber a summary the conversation has
    // already evolved (covers no messages yet, so summaryThrough stays null).
    const existing = await this.memory.get(input.target.id);
    if (!existing?.summary) {
      await this.memory.save(input.target.id, { summary: report, summaryThrough: null });
    }
    return { report };
  }
}
