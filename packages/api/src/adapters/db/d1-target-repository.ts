import type { TargetRepository } from "../../domain/target";
import type { CreateTargetInput, Target } from "../../shared";

/**
 * D1 adapter — the first concrete implementation of the TargetRepository port.
 * Swapping to another store = write a new adapter; services/routes stay untouched.
 * Scaffold: the D1 binding will be stored and queried via Drizzle once implemented.
 */
export class D1TargetRepository implements TargetRepository {
  // biome-ignore lint/complexity/noUselessConstructor: scaffold — will store & query the D1 binding
  constructor(_db: D1Database) {}

  list(): Promise<Target[]> {
    throw new Error("not implemented yet — scaffold only");
  }

  create(_input: CreateTargetInput): Promise<Target> {
    throw new Error("not implemented yet — scaffold only");
  }
}
