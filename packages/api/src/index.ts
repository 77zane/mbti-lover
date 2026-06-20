import { D1TargetRepository } from "./adapters/db/d1-target-repository";
import { createApp } from "./app";

export type { AppType } from "./app";

export interface Env {
  DB: D1Database;
}

/**
 * Cloudflare Workers entry. Per request, wire the REAL adapters from the
 * request-scoped env bindings, then hand off to the app.
 */
export default {
  fetch(request: Request, env: Env, ctx: ExecutionContext) {
    const app = createApp({ targetRepo: new D1TargetRepository(env.DB) });
    return app.fetch(request, env, ctx);
  },
};
