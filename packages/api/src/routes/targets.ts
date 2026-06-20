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
  });
