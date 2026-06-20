import type { AuthPort, Session } from "../../domain/auth";

/**
 * In-memory auth for tests & local dev: returns a preconfigured session for every
 * request — or `null` to simulate an anonymous caller. Lets the whole authz path
 * (requireAuth → per-user scoping) run in node without Better Auth or a database.
 */
export class FakeAuth implements AuthPort {
  constructor(private readonly session: Session | null = { userId: "u1" }) {}

  getSession(_req: Request): Promise<Session | null> {
    return Promise.resolve(this.session);
  }

  /** No real auth routes in the fake — the live sign-up/in flow is infra-integration. */
  handler(_req: Request): Promise<Response> {
    return Promise.resolve(new Response("auth not available in fake", { status: 501 }));
  }
}
