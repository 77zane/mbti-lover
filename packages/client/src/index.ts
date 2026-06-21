import type { AppType } from "@mbti/api/app";
import type { CreateTargetInput, SetUserProfileInput } from "@mbti/api/shared";
import { createAuthClient } from "better-auth/client";
import { hc } from "hono/client";

/**
 * Typed API client (SDK) — the single entry every consumer uses: integration tests,
 * E2E, and the web frontend all talk to the backend through this. Business endpoints
 * are typed from the server's AppType via Hono's `hc` (no codegen); auth wraps Better
 * Auth's own client so the frontend has ONE SDK, not two.
 */
export interface ClientOptions {
  baseUrl: string;
  /**
   * Custom fetch. In integration tests this points at an in-memory app
   * (`app.request`); in the browser it's the real global fetch.
   */
  fetch?: typeof globalThis.fetch;
}

export class ApiError extends Error {
  constructor(public readonly status: number) {
    super(`API error: ${status}`);
    this.name = "ApiError";
  }
}

export function createClient(options: ClientOptions) {
  const client = hc<AppType>(options.baseUrl, options.fetch ? { fetch: options.fetch } : undefined);
  const authClient = createAuthClient({
    baseURL: options.baseUrl,
    ...(options.fetch ? { fetchOptions: { customFetchImpl: options.fetch } } : {}),
  });

  return {
    targets: {
      async list() {
        const res = await client.api.targets.$get();
        if (!res.ok) throw new ApiError(res.status);
        return res.json();
      },
      async create(input: CreateTargetInput) {
        const res = await client.api.targets.$post({ json: input });
        if (!res.ok) throw new ApiError(res.status);
        return res.json();
      },
      async report(id: string) {
        const res = await client.api.targets[":id"].report.$post({ param: { id } });
        if (!res.ok) throw new ApiError(res.status);
        return res.json();
      },
    },
    profile: {
      async get() {
        const res = await client.api.profile.$get();
        if (!res.ok) throw new ApiError(res.status);
        return res.json();
      },
      async set(input: SetUserProfileInput) {
        const res = await client.api.profile.$put({ json: input });
        if (!res.ok) throw new ApiError(res.status);
        return res.json();
      },
    },
    auth: {
      async signUp(input: { email: string; password: string; name: string }) {
        const { data, error } = await authClient.signUp.email(input);
        if (error) throw new ApiError(error.status ?? 500);
        return data;
      },
      async signIn(input: { email: string; password: string }) {
        const { data, error } = await authClient.signIn.email(input);
        if (error) throw new ApiError(error.status ?? 500);
        return data;
      },
      async signOut() {
        const { error } = await authClient.signOut();
        if (error) throw new ApiError(error.status ?? 500);
      },
      async getSession() {
        const { data, error } = await authClient.getSession();
        if (error) throw new ApiError(error.status ?? 500);
        return data;
      },
    },
  };
}

export type MbtiClient = ReturnType<typeof createClient>;
