import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { streamSSE } from "hono/streaming";
import { chatMessageSchema, createTargetSchema } from "../shared";
import type { AppEnv } from "./env";

/** Thin HTTP layer — reads the service + session from context, never touches an adapter. */
export const targetRoutes = new Hono<AppEnv>()
  .get("/", async (c) => {
    const user = c.var.user;
    if (!user) return c.json({ error: "unauthorized" }, 401);
    return c.json(await c.var.targetService.list(user.userId));
  })
  .post("/", zValidator("json", createTargetSchema), async (c) => {
    const user = c.var.user;
    if (!user) return c.json({ error: "unauthorized" }, 401);
    const target = await c.var.targetService.create(user.userId, c.req.valid("json"));
    return c.json(target, 201);
  })
  .post("/:id/report", async (c) => {
    const user = c.var.user;
    if (!user) return c.json({ error: "unauthorized" }, 401);
    const target = await c.var.targetService.get(user.userId, c.req.param("id"));
    if (!target) return c.json({ error: "target not found" }, 404);
    const profile = await c.var.userProfileService.get(user.userId);
    if (!profile.mbti) return c.json({ error: "set your own MBTI first" }, 400);
    const result = await c.var.reportService.generate({ selfMbti: profile.mbti, target });
    return c.json(result);
  })
  .get("/:id/messages", async (c) => {
    const user = c.var.user;
    if (!user) return c.json({ error: "unauthorized" }, 401);
    const target = await c.var.targetService.get(user.userId, c.req.param("id"));
    if (!target) return c.json({ error: "target not found" }, 404);
    return c.json(await c.var.chatService.history(target.id));
  })
  .post("/:id/chat", zValidator("json", chatMessageSchema), async (c) => {
    const user = c.var.user;
    if (!user) return c.json({ error: "unauthorized" }, 401);
    const target = await c.var.targetService.get(user.userId, c.req.param("id"));
    if (!target) return c.json({ error: "target not found" }, 404);
    const profile = await c.var.userProfileService.get(user.userId);
    if (!profile.mbti) return c.json({ error: "set your own MBTI first" }, 400);
    // Capture before the closure: property narrowing doesn't survive into it.
    const selfMbti = profile.mbti;
    const { content } = c.req.valid("json");

    // SSE: each event is one JSON line — {delta} repeated, then {done}; {error} on failure.
    return streamSSE(c, async (stream) => {
      try {
        for await (const delta of c.var.chatService.streamReply({
          target,
          selfMbti,
          content,
        })) {
          await stream.writeSSE({ data: JSON.stringify({ delta }) });
        }
        await stream.writeSSE({ data: JSON.stringify({ done: true }) });
      } catch {
        await stream.writeSSE({ data: JSON.stringify({ error: "generation failed" }) });
      }
    });
  });
