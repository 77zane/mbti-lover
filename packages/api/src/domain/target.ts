import type { CreateTargetInput, Target } from "../shared";

/**
 * Port: the persistence boundary for targets.
 * Business logic depends on this interface, never on a concrete DB.
 * Adapters (D1 today, anything tomorrow) implement it.
 */
export interface TargetRepository {
  list(userId: string): Promise<Target[]>;
  create(userId: string, input: CreateTargetInput): Promise<Target>;
}
