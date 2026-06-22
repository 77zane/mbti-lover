import { createClient } from "@mbti/client";

/**
 * The single SDK instance the whole frontend uses. Same-origin: in dev, Vite proxies
 * `/api` to the API server, so cookies (Better Auth sessions) are first-party.
 */
export const api = createClient({ baseUrl: window.location.origin });
