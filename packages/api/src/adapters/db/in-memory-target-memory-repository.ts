import type { TargetMemory, TargetMemoryRepository } from "../../domain/target-memory";

/** In-memory TargetMemoryRepository for DI-based tests and local dev. */
export class InMemoryTargetMemoryRepository implements TargetMemoryRepository {
  private readonly byTarget = new Map<string, TargetMemory>();

  get(targetId: string): Promise<TargetMemory | null> {
    return Promise.resolve(this.byTarget.get(targetId) ?? null);
  }

  save(targetId: string, memory: TargetMemory): Promise<void> {
    this.byTarget.set(targetId, memory);
    return Promise.resolve();
  }
}
