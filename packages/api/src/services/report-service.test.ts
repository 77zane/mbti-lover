import { describe, expect, it } from "vitest";
import { InMemoryTargetMemoryRepository } from "../adapters/db/in-memory-target-memory-repository";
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

describe("ReportService", () => {
  it("seeds the report as the initial relationship memory (covers no messages yet)", async () => {
    const memory = new InMemoryTargetMemoryRepository();
    const svc = new ReportService(new FakeLLM("REPORT"), memory);

    const { report } = await svc.generate({ selfMbti: "INTJ", target });

    expect(report).toBe("REPORT");
    const mem = await memory.get(target.id);
    expect(mem?.summary).toBe("REPORT");
    expect(mem?.summaryThrough).toBeNull(); // a fresh report covers no conversation
  });

  it("does not clobber a summary the conversation has already evolved", async () => {
    const memory = new InMemoryTargetMemoryRepository();
    await memory.save(target.id, { summary: "EVOLVED", summaryThrough: null });
    const svc = new ReportService(new FakeLLM("REPORT"), memory);

    await svc.generate({ selfMbti: "INTJ", target });

    expect((await memory.get(target.id))?.summary).toBe("EVOLVED");
  });
});
