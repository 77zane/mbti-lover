import type { Session } from "../domain/auth";
import type { TargetService } from "../services/target-service";

/**
 * The Hono context every route shares. Services arrive via context (never imported
 * as adapters); `user` is the resolved session (null when anonymous), set by the
 * root middleware in app.ts.
 */
export type AppEnv = {
  Variables: {
    targetService: TargetService;
    user: Session | null;
  };
};
