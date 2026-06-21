import { describe, expect, it } from "vitest";
import { FakeLLM } from "./fake-llm";

describe("FakeLLM", () => {
  it("streams the reply in chunks that concatenate to the full text", async () => {
    const llm = new FakeLLM("hello world");

    let out = "";
    for await (const delta of llm.stream([{ role: "user", content: "hi" }])) {
      out += delta;
    }

    expect(out).toBe("hello world");
  });
});
