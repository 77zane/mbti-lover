import type { TargetRepository } from "../../domain/target";
import type { CreateTargetInput, Target } from "../../shared";

/**
 * In-memory implementation of the TargetRepository port.
 * Used for DI-based integration tests (no D1, no workerd) and local dev.
 */
export class InMemoryTargetRepository implements TargetRepository {
  private readonly items: Target[] = [];

  list(): Promise<Target[]> {
    return Promise.resolve([...this.items]);
  }

  create(input: CreateTargetInput): Promise<Target> {
    const target: Target = {
      id: `t${this.items.length + 1}`,
      stage: "acquaintance",
      createdAt: new Date().toISOString(),
      ...input,
    };
    this.items.push(target);
    return Promise.resolve(target);
  }
}
