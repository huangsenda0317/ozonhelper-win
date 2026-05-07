<!--
Sync Impact Report
==================
Version change: 0.0.0 → 1.0.0 (initial ratification)
Added sections:
  - Core Principles (5 principles)
  - Technology Constraints
  - Development Workflow
  - Governance

Templates requiring updates:
  ✅ plan-template.md — Constitution Check section aligns with principles
  ✅ spec-template.md — Requirements section compatible
  ✅ tasks-template.md — Phase structure supports principles
  ✅ checklist-template.md — Compatible with quality gates
  ⚠ No dependent artifacts to migrate (first version)

Follow-up TODOs: None
-->
# OzonHelper 跨境电商系统 Constitution

## Core Principles

### I. Next.js 框架优先

所有功能 MUST 基于 Next.js 框架构建，遵循其核心设计模式：

- MUST 使用 Next.js App Router (app/ 目录) 作为路由方案
- MUST 优先使用 React Server Components (RSC) 以减少客户端 JS 体积
- API 路由 MUST 放置在 `app/api/` 下，遵循 Next.js Route Handler 规范
- 非必要场景 SHOULD NOT 引入独立后端服务；优先使用 Next.js 内置能力（API Routes、Middleware、ISR/SSG）
- 客户端交互 MUST 遵循 "use client" 边界最小化原则，仅在需要交互性时标记

**理由**：统一的技术栈降低认知负荷，Next.js 全栈能力避免前后端分离带来的类型断层和部署复杂度。

### II. Ozon API 集成规范

所有与 Ozon 平台的 API 通信 MUST 遵循统一集成标准：

- Ozon API 调用 MUST 集中在 `src/services/ozon/` 服务层，禁止在组件中直接调用
- 每个 API 端点 MUST 有对应的 TypeScript 类型定义（请求参数 + 响应体）
- MUST 实现统一的错误处理：Ozon 错误码映射为应用内错误类型
- MUST 实现请求重试策略（429 限频时指数退避重试，最多 3 次）
- MUST 缓存 Ozon API 响应（如商品类目树），缓存策略需明确 TTL
- 所有 Ozon API 调用 MUST 携带结构化日志（请求 ID、耗时、状态码）

**理由**：Ozon API 是系统的核心数据来源，其稳定性直接影响业务；集中管理确保可维护性和故障隔离。

### III. 类型安全 (NON-NEGOTIABLE)

TypeScript 类型安全是强制要求，不可降级：

- MUST 启用 TypeScript strict 模式（`strict: true`）
- API 请求/响应 MUST 定义显式类型，禁止 `any` 逃逸（除非有明确注释说明原因）
- Ozon API 响应数据 MUST 经过 Zod 或类似运行时校验，确保外部数据符合预期结构
- 组件 Props MUST 使用 `interface` 或 `type` 显式声明
- `tsconfig.json` MUST 配置 `noUncheckedIndexedAccess: true`

**理由**：跨境电商涉及多币种、多语言、多仓库等复杂数据结构，类型错误在生产环境难以排查，严格类型是质量底线。

### IV. 测试纪律

虽不做 TDD 硬性要求，但关键路径 MUST 有测试覆盖：

- Ozon API 服务层（`src/services/ozon/`）MUST 有单元测试（mock API 响应）
- API Route Handlers MUST 有集成测试（使用 `next-test-api-route-handler` 或类似工具）
- 关键业务流程（授权、订单同步、库存更新）MUST 有端到端验证脚本
- 测试 MUST 在 CI 流水线中运行，失败时阻断合并
- Vitest 或 Jest 作为测试运行时，与 Next.js 生态兼容

**理由**：Ozon API 存在限频、响应格式变更等外部不确定性，测试是唯一可靠的回归防线。

### V. 可观测性

系统运行状态 MUST 可追踪、可诊断：

- MUST 使用结构化日志（JSON 格式），包含 traceId、spanId、timestamp
- Ozon API 调用 MUST 记录：请求 URL、耗时(ms)、状态码、重试次数
- 错误 MUST 包含堆栈信息及上下文数据（用户 ID、操作类型）
- SHOULD 集成性能监控（如 Vercel Analytics 或自定义方案）追踪 Core Web Vitals
- 生产环境 MUST 有告警规则：API 错误率 > 5% 或 P95 延迟 > 2000ms 触发通知

**理由**：跨境电商涉及外部 API 依赖，故障定位必须快速精准；结构化日志是分布式系统调试的基础。

## Technology Constraints

技术选型与约束：

- **运行时**: Node.js 18+ (LTS)
- **框架**: Next.js 14+ (App Router)
- **语言**: TypeScript 5.x (strict mode)
- **样式方案**: Tailwind CSS（优先）或 CSS Modules；禁止 CSS-in-JS 运行时方案以支持 RSC
- **状态管理**: 服务端状态优先（React Server Components + fetch）；客户端状态必要时使用 Zustand 或 React Context
- **数据校验**: Zod（API 输入校验 + Ozon 响应校验）
- **测试**: Vitest + React Testing Library
- **代码检查**: ESLint + Prettier，pre-commit hooks 强制通过
- **部署**: 目标平台为 Vercel 或兼容 Next.js 的 Node.js 服务器
- **环境配置**: 使用 `.env.local` / `.env.production` 模式，敏感信息 MUST NOT 硬编码

## Development Workflow

开发流程规范：

- **分支策略**: 从 `main` 创建功能分支（`###-feature-name` 格式），通过 PR 合并
- **代码审查**: 所有 PR MUST 至少一人审查通过后方可合并
- **提交规范**: 遵循 Conventional Commits（`feat:` / `fix:` / `docs:` / `refactor:` / `test:`）
- **质量门禁**:
  - TypeScript 编译无错误
  - ESLint 无警告
  - 测试全部通过
  - PR 描述包含测试计划
- **构建验证**: 合并前 MUST 验证 `next build` 成功（含 RSC/SSG 编译）
- **文档**: 新功能 MUST 更新对应的 spec 文档，API 变更 MUST 更新 contracts

## Governance

本章程是该项目的最高开发准则，所有开发实践 MUST 遵循本章程：

- **修订流程**: 章程修订需提交 PR 并说明变更理由，经团队评审后更新版本号
- **版本策略**: 遵循 SEMVER（MAJOR.MINOR.PATCH）
  - MAJOR: 原则移除或重新定义（向后不兼容）
  - MINOR: 新增原则或扩展章节
  - PATCH: 措辞澄清、修正、非语义调整
- **合规审查**: 每个 PR 的 Constitution Check 环节 MUST 验证是否符合本章程原则
- **复杂性论证**: 任何偏离章程原则的实现 MUST 在 plan.md 的 Complexity Tracking 表格中记录并论证

**Version**: 1.0.0 | **Ratified**: 2026-05-07 | **Last Amended**: 2026-05-07
