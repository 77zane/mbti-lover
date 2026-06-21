import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { createTargetSchema } from "../shared";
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
  });
