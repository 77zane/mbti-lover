import { describe, expect, it } from "vitest";
import { InMemoryTargetMemoryRepository } from "../adapters/db/in-memory-target-memory-repository";
import { InMemoryTargetReportRepository } from "../adapters/db/in-memory-target-report-repository";
import { FakeLLM } from "../adapters/llm/fake-llm";
import type { Target } from "../shared";
import { ReportService } from "./report-service";

const target: Target = {
  id: "t1",
  nickname: "小红",
  mbti: "ENFP",
  stage: "acquaintance",
  createdAt: new Date().toISOString(),
};

function make(reply = "REPORT") {
  const memory = new InMemoryTargetMemoryRepository();
  const reports = new InMemoryTargetReportRepository();
  return { memory, reports, svc: new ReportService(new FakeLLM(reply), memory, reports) };
}

describe("ReportService", () => {
  it("has no report until one is generated", async () => {
    const { svc } = make();
    expect(await svc.get(target.id)).toBeNull();
  });

  it("generates, persists, and reads back the report", async () => {
    const { svc, reports } = make();

    const { report } = await svc.generate({ selfMbti: "INTJ", target });

    expect(report).toBe("REPORT");
    expect((await svc.get(target.id))?.content).toBe("REPORT"); // persisted + readable
    expect((await reports.get(target.id))?.content).toBe("REPORT");
  });

  it("seeds the report as the initial relationship memory (covers no messages yet)", async () => {
    const { svc, memory } = make();

    await svc.generate({ selfMbti: "INTJ", target });

    const mem = await memory.get(target.id);
    expect(mem?.summary).toBe("REPORT");
    expect(mem?.summaryThrough).toBeNull();
  });

  it("does not clobber a summary the conversation has already evolved", async () => {
    const { svc, memory } = make();
    await memory.save(target.id, { summary: "EVOLVED", summaryThrough: null });

    await svc.generate({ selfMbti: "INTJ", target });

    expect((await memory.get(target.id))?.summary).toBe("EVOLVED");
  });
});
