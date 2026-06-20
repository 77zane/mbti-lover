# MBTI 恋爱大师

基于 MBTI 的恋爱攻略陪伴。pnpm monorepo,全 TypeScript,面向边缘部署(Cloudflare Workers)。

## 结构

| 包 | 说明 |
|---|---|
| `apps/server` | Hono API on Workers — 全部业务逻辑(端口与适配器分层) |
| `apps/web` | React + Vite SPA — client 之上的"一层皮" |
| `packages/shared` | zod 契约 + 类型,前后端共享 |
| `packages/client` | API 的 typed SDK,测试与前端共用 |

## 开发

```bash
pnpm install      # 安装依赖并装好 git hooks
pnpm dev          # 并行启动各包
pnpm typecheck    # 全仓类型检查
pnpm test         # 全仓单测
pnpm dep-check    # 架构边界检查(dependency-cruiser)
pnpm knip         # 死代码/无用依赖
pnpm cpd          # 重复代码
pnpm check        # Biome lint + format
```

提交前 husky 会自动跑 typecheck / dep-check / knip / lint-staged。约定见 [CLAUDE.md](CLAUDE.md) 与 [contributing/](contributing/)。
