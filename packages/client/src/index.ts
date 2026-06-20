import type { AppType } from "@mbti/api/app";
import type { CreateTargetInput, Target } from "@mbti/api/shared";
import { hc } from "hono/client";

/**
 * Typed API client (SDK) — the single entry every consumer uses:
 * integration tests, E2E, and the web frontend all talk to the backend through this.
 * Types flow from the server's AppType via Hono's `hc` — no codegen.
 */
export interface MbtiClient {
  targets: {
    list(): Promise<Target[]>;
    create(input: CreateTargetInput): Promise<Target>;
  };
}

export interface ClientOptions {
  baseUrl: string;
  /**
   * Custom fetch. In integration tests this points at an in-memory app
   * (`app.request`); in the browser it's the real global fetch.
   * Auth credentials coexist with Better Auth's own client.
   */
  fetch?: typeof globalThis.fetch;
}

export class ApiError extends Error {
  constructor(public readonly status: number) {
    super(`API error: ${status}`);
    this.name = "ApiError";
  }
}

export function createClient(options: ClientOptions): MbtiClient {
  const client = hc<AppType>(options.baseUrl, options.fetch ? { fetch: options.fetch } : undefined);

  return {
    targets: {
      async list() {
        const res = await client.api.targets.$get();
        if (!res.ok) throw new ApiError(res.status);
        return res.json();
      },
      async create(input) {
        const res = await client.api.targets.$post({ json: input });
        if (!res.ok) throw new ApiError(res.status);
        return res.json();
      },
    },
  };
}
