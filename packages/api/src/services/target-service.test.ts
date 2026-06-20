import { describe, expect, it } from "vitest";
import { InMemoryTargetRepository } from "../adapters/db/in-memory-target-repository";
import { TargetService } from "./target-service";

/** Unit test: inject the in-memory port impl — no DB, pure node. */
describe("TargetService", () => {
  it("creates a target and lists it back through the port", async () => {
    const service = new TargetService(new InMemoryTargetRepository());

    const created = await service.create("u1", { nickname: "小红", mbti: "ENFP" });
    const all = await service.list("u1");

    expect(created.stage).toBe("acquaintance");
    expect(all).toHaveLength(1);
    expect(all[0]?.nickname).toBe("小红");
  });

  it("scopes targets per user — one user never sees another's", async () => {
    const service = new TargetService(new InMemoryTargetRepository());

    await service.create("u1", { nickname: "小红", mbti: "ENFP" });
    await service.create("u2", { nickname: "小蓝", mbti: "INTJ" });

    expect(await service.list("u1")).toHaveLength(1);
    expect((await service.list("u2"))[0]?.nickname).toBe("小蓝");
  });
});
