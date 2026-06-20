/** A resolved session — who is making the current request. Minimal & infra-agnostic. */
export interface Session {
  userId: string;
}

/**
 * Port: resolves the current session from an incoming request.
 * Business/HTTP code depends on this, never on Better Auth (or any provider) directly.
 * The production adapter wraps Better Auth; tests inject a fake.
 */
export interface AuthPort {
  getSession(req: Request): Promise<Session | null>;
}
