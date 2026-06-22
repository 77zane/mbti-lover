import { eq } from "drizzle-orm";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import type { TargetMemory, TargetMemoryRepository } from "../../domain/target-memory";
import { targetMemory } from "./schema";

/** Postgres adapter (Drizzle) for per-target memory — one row per target, upserted. */
export class PgTargetMemoryRepository implements TargetMemoryRepository {
  constructor(private readonly db: NodePgDatabase) {}

  async get(targetId: string): Promise<TargetMemory | null> {
    const [row] = await this.db
      .select()
      .from(targetMemory)
      .where(eq(targetMemory.targetId, targetId));
    if (!row) return null;
    return { summary: row.summary, summaryThrough: row.summaryThrough?.toISOString() ?? null };
  }

  async save(targetId: string, memory: TargetMemory): Promise<void> {
    const through = memory.summaryThrough ? new Date(memory.summaryThrough) : null;
    await this.db
      .insert(targetMemory)
      .values({ targetId, summary: memory.summary, summaryThrough: through, updatedAt: new Date() })
      .onConflictDoUpdate({
        target: targetMemory.targetId,
        set: { summary: memory.summary, summaryThrough: through, updatedAt: new Date() },
      });
  }
}
