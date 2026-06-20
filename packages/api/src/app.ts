import { Hono } from "hono";
import type { TargetRepository } from "./domain/target";
import { targetRoutes } from "./routes/targets";
import { TargetService } from "./services/target-service";

/**
 * The set of adapters the app needs — injected, never hardcoded.
 * Production wires real adapters (D1, …); tests wire in-memory fakes.
 */
export interface AppDeps {
  targetRepo: TargetRepository;
}

/**
 * Build the Hono app from injected dependencies (DI seam).
 * AppType is derived from this and consumed by @mbti/client's `hc<AppType>`,
 * so the same typed client drives integration tests AND the frontend.
 */
export function createApp(deps: AppDeps) {
  const app = new Hono<{ Variables: { targetService: TargetService } }>();

  app.use("*", async (c, next) => {
    c.set("targetService", new TargetService(deps.targetRepo));
    await next();
  });

  return app.route("/api/targets", targetRoutes);
}

export type AppType = ReturnType<typeof createApp>;
