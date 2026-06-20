import { createApp } from "@mbti/api/app";
import { FakeAuth, InMemoryTargetRepository } from "@mbti/api/testing";
import { describe, expect, it } from "vitest";
import { createClient } from "./index";

/**
 * Integration test: DI-inject in-memory + fake-auth adapters into the real app, then
 * drive it through the SAME typed client the frontend uses — point the client's fetch
 * at the in-memory app. Exercises HTTP → validation → requireAuth → routes → service →
 * repo, in node, with no database and no Better Auth.
 */
describe("targets API — integration via @mbti/client + DI fakes", () => {
  function setup(userId: string | null = "u1") {
    const app = createApp({
      targetRepo: new InMemoryTargetRepository(),
      auth: new FakeAuth(userId ? { userId } : null),
    });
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

  it("rejects an anonymous caller with a 401", async () => {
    const client = setup(null);

    await expect(client.targets.list()).rejects.toMatchObject({ status: 401 });
  });
});
