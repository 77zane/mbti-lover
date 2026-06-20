import type { TargetRepository } from "../domain/target";
import type { CreateTargetInput, Target } from "../shared";

/** Business logic for targets — talks only to the port, so it's trivially testable. */
export class TargetService {
  constructor(private readonly repo: TargetRepository) {}

  list(): Promise<Target[]> {
    return this.repo.list();
  }

  create(input: CreateTargetInput): Promise<Target> {
    return this.repo.create(input);
  }
}
