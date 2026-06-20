import { serve } from "@hono/node-server";
import { FakeAuth } from "./adapters/auth/fake-auth";
import { InMemoryTargetRepository } from "./adapters/db/in-memory-target-repository";
import { createApp } from "./app";

export type { AppType } from "./app";

/**
 * Node entry (self-hosted on a VPS). Wires the REAL adapters from env, then serves
 * over HTTP via @hono/node-server.
 *
 * Phase 2a placeholders: the repo is still in-memory and auth is a fixed dev user.
 * Phase 2b replaces these with `new PgTargetRepository(db)` over a `pg` Pool
 * (DATABASE_URL) and a Better Auth adapter. Until then data does not survive a
 * restart and every caller is the same dev user.
 */
const app = createApp({
  targetRepo: new InMemoryTargetRepository(),
  auth: new FakeAuth({ userId: "dev" }),
});

const port = Number(process.env.PORT ?? 8787);
serve({ fetch: app.fetch, port }, ({ port }) => {
  console.log(`API listening on http://localhost:${port}`);
});
