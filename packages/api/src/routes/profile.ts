import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { setUserProfileSchema } from "../shared";
import type { AppEnv } from "./env";

/** The current user's own profile (their MBTI). Reads the user from the session. */
export const profileRoutes = new Hono<AppEnv>()
  .get("/", async (c) => {
    const user = c.var.user;
    if (!user) return c.json({ error: "unauthorized" }, 401);
    return c.json(await c.var.userProfileService.get(user.userId));
  })
  .put("/", zValidator("json", setUserProfileSchema), async (c) => {
    const user = c.var.user;
    if (!user) return c.json({ error: "unauthorized" }, 401);
    return c.json(await c.var.userProfileService.set(user.userId, c.req.valid("json")));
  });
