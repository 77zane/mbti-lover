# CLAUDE.md

**MBTI 恋爱大师** — a MBTI-based dating-companion app. pnpm monorepo, all TypeScript, edge-targeted (Cloudflare Workers).

## What this is (domain in one paragraph)

A user records their own MBTI and one or more **attraction targets** (each manually given an MBTI). For each target the app produces a **compatibility report** — which is the *initial version* of an evolving **relationship 画像 (profile)** — and then a per-target **companion chat** (passive Q&A) whose accumulated **memory** keeps refreshing that profile. Multiple targets per user, navigated from a hub list. Relationship stage is **implicit** — it lives in the conversation + memory, not a manual toggle. No MBTI test inside the app; no payments in the initial phase.

## Progressive disclosure — read these as needed

- **[contributing/architecture.md](contributing/architecture.md)** — stack, monorepo layout, ports & adapters, frontend/backend layers, the typed client SDK, the DI seam, and the quality-gate Harness.
- **[contributing/testing.md](contributing/testing.md)** — testing philosophy, the unit / integration / E2E split, and how to run the gates.

## Core principles (the non-negotiables)

- **Provider-agnostic** — LLM via an OpenAI-compatible interface; DB / LLM / auth all sit behind swappable adapters (ports & adapters). Switching a provider = rewrite one adapter.
- **Backend-first** — build the API, expose it through the typed `@mbti/client` SDK; integration tests AND the web frontend both consume that one client.
- **Tooling-enforced boundaries** — `dependency-cruiser` blocks illegal cross-layer imports; the full Harness (typecheck / dep-check / knip / jscpd / biome / tests) runs in pre-commit and CI.
- **Edge-ready** — everything must run on Cloudflare Workers: Web-standard APIs, fetch-based SDKs, no raw TCP. (`workerd` does not run on the macOS 12 dev box — see testing doc.)
