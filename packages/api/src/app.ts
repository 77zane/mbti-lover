import { Hono } from "hono";
import type { AuthPort } from "./domain/auth";
import type { TargetRepository } from "./domain/target";
import type { AppEnv } from "./routes/env";
import { targetRoutes } from "./routes/targets";
import { TargetService } from "./services/target-service";

/**
 * The set of adapters the app needs — injected, never hardcoded.
 * Production wires real adapters (Postgres, Better Auth, …); tests wire fakes.
 */
export interface AppDeps {
  targetRepo: TargetRepository;
  auth: AuthPort;
}

/**
 * Build the Hono app from injected dependencies (DI seam).
 * AppType is derived from this and consumed by @mbti/client's `hc<AppType>`,
 * so the same typed client drives integration tests AND the frontend.
 */
export function createApp(deps: AppDeps) {
  const app = new Hono<AppEnv>();

  app.use("*", async (c, next) => {
    c.set("targetService", new TargetService(deps.targetRepo));
    c.set("user", await deps.auth.getSession(c.req.raw));
    await next();
  });

  return app.route("/api/targets", targetRoutes);
}

export type AppType = ReturnType<typeof createApp>;
