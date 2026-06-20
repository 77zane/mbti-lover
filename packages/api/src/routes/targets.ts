import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import type { TargetService } from "../services/target-service";
import { createTargetSchema } from "../shared";

type Env = { Variables: { targetService: TargetService } };

/** Thin HTTP layer — reads the service from context, never touches an adapter. */
export const targetRoutes = new Hono<Env>()
  .get("/", async (c) => {
    const targets = await c.var.targetService.list();
    return c.json(targets);
  })
  .post("/", zValidator("json", createTargetSchema), async (c) => {
    const target = await c.var.targetService.create(c.req.valid("json"));
    return c.json(target, 201);
  });
