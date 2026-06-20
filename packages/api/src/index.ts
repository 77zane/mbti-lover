import { serve } from "@hono/node-server";
import { InMemoryTargetRepository } from "./adapters/db/in-memory-target-repository";
import { createApp } from "./app";

export type { AppType } from "./app";

/**
 * Node entry (self-hosted on a VPS). Wires the REAL adapters from env, then serves
 * over HTTP via @hono/node-server.
 *
 * Phase 1 placeholder: the production repo is still in-memory. Phase 2 replaces this
 * with `new PgTargetRepository(db)` built from a `pg` Pool over DATABASE_URL — wired
 * here alongside the user/auth tables. Until then data does not survive a restart.
 */
const app = createApp({ targetRepo: new InMemoryTargetRepository() });

const port = Number(process.env.PORT ?? 8787);
serve({ fetch: app.fetch, port }, ({ port }) => {
  console.log(`API listening on http://localhost:${port}`);
});
