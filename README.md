# MBTI 恋爱大师 · MBTI Lover

> 简体中文 | [English](#english)

**开源的 MBTI 恋爱 AI 应用：输入你和心动对象的 MBTI，生成两人的契合度报告，再针对这个人一对一地聊怎么相处。** 可自托管，LLM 接任意 OpenAI 兼容接口。

**在线体验：<https://mbti-lover.biubiudiudiu.cn>**

## 适合谁 / 不适合谁

- **适合**：想按 MBTI 看自己和某个具体的人合不合、该怎么相处的人；想找一个可自托管、结构清晰的 AI 陪伴类 TypeScript 项目做参考或二次开发的开发者。
- **不适合**：想要现成"聊天话术 / 高情商回复"生成器的人——本项目不教你回哪句话，而是围绕具体对象做分析和建议；需要专业心理咨询的情况。MBTI 只是参考框架，不是科学定论。

## 功能与代码位置

| 功能 | 现状 | 代码 |
|---|---|---|
| 心动对象管理：可添加多个对象，各自标注 MBTI 和昵称 | 已实现 | `packages/api/src/services/target-service.ts`、`routes/targets.ts` |
| 契合度报告：按双方 MBTI 生成，保存后可反复查看；任一方 MBTI 改动后自动作废、重新生成 | 已实现 | `services/report-service.ts`、`prompts/compatibility-report.ts` |
| 一对一陪伴聊天：每个对象单独一个对话，流式输出 | 已实现 | `services/chat-service.ts`、`prompts/chat-advice.ts` |
| 对话记忆：保留最近 10 轮原文，更早的压缩成滚动摘要（隔 12 小时以上再聊、或上下文溢出时触发） | 已实现 | `services/chat-service.ts`、`prompts/conversation-summary.ts` |
| MBTI 改动提醒：改了 MBTI 后，下一轮聊天会提示并按新类型回答 | 已实现 | `services/chat-service.ts`（`noteMbtiChange`） |
| 关系画像随聊天持续演化（把对话记忆写回报告） | 规划中 | — |

以上路径省略了前缀 `packages/api/src/`。

## 相关仓库

- [mbti-lover-deno-desktop](https://github.com/77zane/mbti-lover-deno-desktop)：同一产品的桌面版实验（Deno 桌面窗口 + 本地 SQLite）。**本仓库是主线**，新功能在这里开发。

## 技术特点

- pnpm monorepo,全 TypeScript。
- **Provider-agnostic**:LLM 走 OpenAI 兼容接口;数据库 / LLM / 认证 / 邮件全部位于可替换的适配器(ports & adapters)之后,换供应商 = 重写一个适配器。
- **Backend-first**:先建 API,通过 typed `@mbti/client` SDK 暴露;集成测试与前端共用同一个 client。
- **可移植运行时**:跑在普通 Node 上(Hono + `@hono/node-server`),自托管于中国大陆可达的 VPS,**不依赖 Cloudflare 边缘**,无厂商锁定。

## 产品截图 / Screenshots

| 契合度报告 / Compatibility report | 陪伴聊天 / Companion chat |
|---|---|
| <img src="./docs/images/compatibility-report-mobile.jpg" alt="MBTI 心动对象契合度报告" width="420"> | <img src="./docs/images/companion-chat-mobile.jpg" alt="基于关系画像的陪伴聊天" width="420"> |

## 目录结构

| 包 | 说明 |
|---|---|
| `packages/api` | Hono API(Node 运行时)——全部业务逻辑,ports & adapters 分层(`domain` / `services` / `adapters` / `routes` / `prompts`) |
| `packages/web` | React + Vite SPA —— client SDK 之上的"一层皮" |
| `packages/client` | API 的 typed SDK(Hono RPC),测试与前端共用 |

`packages/api/src/adapters` 下每个外部依赖都有可替换实现:`db`(Postgres / 内存)、`llm`(OpenAI 兼容 / fake)、`auth`(Better Auth / fake)、`email`(SMTP / console)。未配置环境变量时自动回退到内存 + fake 实现,**无需数据库与 LLM 即可本地起跑**。

## 快速开始

```bash
pnpm install      # 安装依赖并装好 git hooks
cp packages/api/.env.example packages/api/.env   # 按需填写;留空则用内存 + fake 适配器
pnpm dev          # 并行启动各包(web: 5173,api: 8787)
```

环境变量见 [`packages/api/.env.example`](packages/api/.env.example):数据库、Better Auth 密钥、SMTP、LLM 端点全部可选,缺省即走 fake/内存路径。

## 质量门禁(Harness)

```bash
pnpm typecheck    # 全仓类型检查
pnpm test         # 全仓单测(Vitest)
pnpm dep-check    # 架构边界检查(dependency-cruiser,阻止跨层非法 import)
pnpm knip         # 死代码 / 无用依赖
pnpm cpd          # 重复代码(jscpd)
pnpm check        # Biome lint + format
```

提交前 husky 会自动跑这套门禁;CI 同样执行。约定详见 [CLAUDE.md](CLAUDE.md)、[contributing/architecture.md](contributing/architecture.md)、[contributing/testing.md](contributing/testing.md)。

## 部署

自托管于 VPS:`packages/api/Dockerfile` 构建独立 API 镜像;`deploy/nginx/` 提供 nginx 反代示例(SPA 静态资源 + `/api` 反代到容器,SSE 流式透传)。配置里的域名等占位符请换成你自己的。

## 许可

[MIT](LICENSE)

---

## English

**An open-source MBTI dating-companion AI app: enter your MBTI and your crush's, get a compatibility report for the two of you, then chat one-on-one about how to get along with that specific person.** Self-hostable; the LLM can be any OpenAI-compatible endpoint. The UI is in Simplified Chinese.

**Live demo: <https://mbti-lover.biubiudiudiu.cn>**

**Good for:** people who want an MBTI-based read on one specific relationship; developers looking for a clean, self-hostable TypeScript AI-companion codebase. **Not for:** a ready-made "pickup lines / witty reply" generator, or professional counseling. MBTI is a framing aid, not science.

| Feature | Status | Code (under `packages/api/src/`) |
|---|---|---|
| Multiple targets, each with an MBTI and nickname | Done | `services/target-service.ts` |
| Compatibility report, persisted; invalidated and regenerated when either MBTI changes | Done | `services/report-service.ts`, `prompts/compatibility-report.ts` |
| Per-target streaming companion chat | Done | `services/chat-service.ts`, `prompts/chat-advice.ts` |
| Chat memory: last 10 turns verbatim, older ones folded into a rolling summary (after a >12h gap or on context overflow) | Done | `services/chat-service.ts`, `prompts/conversation-summary.ts` |
| One-shot notice in chat after an MBTI change | Done | `services/chat-service.ts` |
| Relationship profile that evolves from chat memory | Planned | — |

Related: [mbti-lover-deno-desktop](https://github.com/77zane/mbti-lover-deno-desktop) is a desktop experiment (Deno window + local SQLite). This repo is the mainline.

### Tech highlights

- pnpm monorepo, all TypeScript.
- **Provider-agnostic**: the LLM is called over an OpenAI-compatible interface; DB / LLM / auth / email all sit behind swappable adapters (ports & adapters). Switching a provider means rewriting one adapter.
- **Backend-first**: build the API, expose it through the typed `@mbti/client` SDK; integration tests and the web frontend consume that same client.
- **Portable runtime**: runs on plain Node (Hono + `@hono/node-server`), self-hosted on a VPS reachable from mainland China — **not** Cloudflare's edge, and no vendor lock-in.

### Layout

| Package | Role |
|---|---|
| `packages/api` | Hono API (Node runtime) — all business logic, ports-&-adapters layering (`domain` / `services` / `adapters` / `routes` / `prompts`) |
| `packages/web` | React + Vite SPA — a thin shell over the client SDK |
| `packages/client` | Typed SDK (Hono RPC) for the API, shared by tests and the frontend |

Every external dependency under `packages/api/src/adapters` has a swappable implementation: `db` (Postgres / in-memory), `llm` (OpenAI-compatible / fake), `auth` (Better Auth / fake), `email` (SMTP / console). With no env vars set it falls back to in-memory + fake implementations, so it **runs locally without a database or an LLM provider**.

### Getting started

```bash
pnpm install      # install deps and set up git hooks
cp packages/api/.env.example packages/api/.env   # fill in as needed; leave blank for in-memory + fake adapters
pnpm dev          # run all packages in parallel (web: 5173, api: 8787)
```

See [`packages/api/.env.example`](packages/api/.env.example): database, Better Auth secret, SMTP, and LLM endpoint are all optional and default to the fake/in-memory path.

### Quality gates (Harness)

```bash
pnpm typecheck    # whole-repo type check
pnpm test         # whole-repo unit tests (Vitest)
pnpm dep-check    # architecture-boundary check (dependency-cruiser)
pnpm knip         # dead code / unused dependencies
pnpm cpd          # duplicate code (jscpd)
pnpm check        # Biome lint + format
```

husky runs these on pre-commit; CI runs them too. See [CLAUDE.md](CLAUDE.md), [contributing/architecture.md](contributing/architecture.md), and [contributing/testing.md](contributing/testing.md).

### Deployment

Self-hosted on a VPS: `packages/api/Dockerfile` builds a standalone API image; `deploy/nginx/` has an example nginx reverse proxy (SPA static assets + `/api` proxied to the container, with SSE streaming passed through). Replace the placeholder domain in the config with your own.

### License

[MIT](LICENSE)
