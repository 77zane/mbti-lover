import { describe, expect, it } from "vitest";
import { InMemoryTargetRepository } from "../adapters/db/in-memory-target-repository";
import { TargetService } from "./target-service";

/** Unit test: inject the in-memory port impl — no DB, no Worker, pure node. */
describe("TargetService", () => {
  it("creates a target and lists it back through the port", async () => {
    const service = new TargetService(new InMemoryTargetRepository());

    const created = await service.create({ nickname: "小红", mbti: "ENFP" });
    const all = await service.list();

    expect(created.stage).toBe("acquaintance");
    expect(all).toHaveLength(1);
    expect(all[0]?.nickname).toBe("小红");
  });
});
