import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import type { AuthPort, Session } from "../../domain/auth";
import { account, session, user, verification } from "../db/schema";

interface BetterAuthOpts {
  /** Secret for signing sessions/tokens (BETTER_AUTH_SECRET). */
  secret: string;
  /** Public base URL the auth routes are served from (BETTER_AUTH_URL). */
  baseURL: string;
}

/** Build the Better Auth instance over our Drizzle/Postgres schema. */
export function createBetterAuth(db: NodePgDatabase, opts: BetterAuthOpts) {
  return betterAuth({
    database: drizzleAdapter(db, {
      provider: "pg",
      schema: { user, session, account, verification },
    }),
    emailAndPassword: { enabled: true },
    secret: opts.secret,
    baseURL: opts.baseURL,
  });
}

type BetterAuthInstance = ReturnType<typeof createBetterAuth>;

/**
 * AuthPort backed by Better Auth: resolves sessions via its server API and serves
 * its own routes under /api/auth/*. The rest of the app only sees the port.
 */
export class BetterAuthAuth implements AuthPort {
  constructor(private readonly auth: BetterAuthInstance) {}

  async getSession(req: Request): Promise<Session | null> {
    const result = await this.auth.api.getSession({ headers: req.headers });
    return result ? { userId: result.user.id } : null;
  }

  handler(req: Request): Promise<Response> {
    return this.auth.handler(req);
  }
}
