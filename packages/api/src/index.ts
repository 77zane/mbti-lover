import { serve } from "@hono/node-server";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { FakeAuth } from "./adapters/auth/fake-auth";
import { InMemoryTargetRepository } from "./adapters/db/in-memory-target-repository";
import { PgTargetRepository } from "./adapters/db/pg-target-repository";
import { type AppDeps, createApp } from "./app";

export type { AppType } from "./app";

/**
 * Build the production dependency set from the environment.
 * With DATABASE_URL set we wire the real Postgres adapter; without it we fall back
 * to an in-memory store so local dev runs with no database.
 *
 * Phase 2b-2 will replace the FakeAuth dev user with a real Better Auth adapter.
 */
function buildDeps(): AppDeps {
  const databaseUrl = process.env.DATABASE_URL;
  if (databaseUrl) {
    const db = drizzle(new Pool({ connectionString: databaseUrl }));
    return { targetRepo: new PgTargetRepository(db), auth: new FakeAuth({ userId: "dev" }) };
  }
  console.warn("DATABASE_URL not set — using in-memory store (dev only, data is not persisted)");
  return { targetRepo: new InMemoryTargetRepository(), auth: new FakeAuth({ userId: "dev" }) };
}

const app = createApp(buildDeps());

const port = Number(process.env.PORT ?? 8787);
serve({ fetch: app.fetch, port }, ({ port }) => {
  console.log(`API listening on http://localhost:${port}`);
});
