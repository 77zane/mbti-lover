import type { TargetRepository } from "../../domain/target";
import type { CreateTargetInput, Target, UpdateTargetInput } from "../../shared";

/**
 * In-memory implementation of the TargetRepository port.
 * Used for DI-based integration tests (no database) and local dev.
 * Targets are scoped per user, mirroring how the real store will key on userId.
 */
export class InMemoryTargetRepository implements TargetRepository {
  private readonly items: Array<{ userId: string; target: Target }> = [];

  list(userId: string): Promise<Target[]> {
    return Promise.resolve(this.items.filter((i) => i.userId === userId).map((i) => i.target));
  }

  get(userId: string, id: string): Promise<Target | null> {
    const found = this.items.find((i) => i.userId === userId && i.target.id === id);
    return Promise.resolve(found?.target ?? null);
  }

  create(userId: string, input: CreateTargetInput): Promise<Target> {
    const target: Target = {
      id: crypto.randomUUID(),
      stage: "acquaintance",
      createdAt: new Date().toISOString(),
      ...input,
    };
    this.items.push({ userId, target });
    return Promise.resolve(target);
  }

  update(userId: string, id: string, input: UpdateTargetInput): Promise<Target | null> {
    const item = this.items.find((i) => i.userId === userId && i.target.id === id);
    if (!item) return Promise.resolve(null);
    if (input.nickname !== undefined) item.target.nickname = input.nickname;
    if (input.mbti !== undefined) item.target.mbti = input.mbti;
    return Promise.resolve(item.target);
  }

  remove(userId: string, id: string): Promise<boolean> {
    const idx = this.items.findIndex((i) => i.userId === userId && i.target.id === id);
    if (idx === -1) return Promise.resolve(false);
    this.items.splice(idx, 1);
    return Promise.resolve(true);
  }
}
