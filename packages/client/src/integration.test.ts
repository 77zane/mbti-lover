import { createApp } from "@mbti/api/app";
import { InMemoryTargetRepository } from "@mbti/api/testing";
import { describe, expect, it } from "vitest";
import { createClient } from "./index";

/**
 * Integration test: DI-inject an in-memory repository into the real app, then drive
 * it through the SAME typed client the frontend uses — point the client's fetch at
 * the in-memory app. Exercises HTTP → validation → routes → service → repo, in node,
 * no D1 and no workerd.
 */
describe("targets API — integration via @mbti/client + DI in-memory repo", () => {
  function setup() {
    const app = createApp({ targetRepo: new InMemoryTargetRepository() });
    return createClient({
      baseUrl: "http://test.local",
      fetch: async (input, init) => app.request(input, init),
    });
  }

  it("creates a target and lists it back through the client", async () => {
    const client = setup();

    const created = await client.targets.create({ nickname: "小红", mbti: "ENFP" });
    expect(created.nickname).toBe("小红");
    expect(created.mbti).toBe("ENFP");
    expect(created.stage).toBe("acquaintance");

    const all = await client.targets.list();
    expect(all).toHaveLength(1);
    expect(all[0]?.nickname).toBe("小红");
  });

  it("rejects an invalid MBTI with a 400 (zod validation on the wire)", async () => {
    const client = setup();

    await expect(
      client.targets.create({ nickname: "小李", mbti: "XXXX" as never }),
    ).rejects.toBeDefined();
  });
});
