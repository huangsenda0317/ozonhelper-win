# Implementation Plan: Ozon跨境卖家运营平台

**Branch**: `001-ozon-seller-platform` | **Date**: 2026-05-07 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-ozon-seller-platform/spec.md`

## Summary

构建面向中国Ozon卖家的全功能跨境电商运营平台，覆盖选品→上架→定价→订单→消息的完整运营链路。系统为 Next.js 全栈应用，前端采用 Apple 设计系统风格（SF Pro 字体、Action Blue 单色交互、全幅磁贴交替布局），后端 API Routes 集中封装 Ozon API 调用。v1 包含 8 个功能模块：店铺授权、选品分析、商品上架、AI 改图、定价工具、订单管理、消息管理、积分体系。

## Technical Context

**Language/Version**: TypeScript 5.x / Node.js 18+
**Primary Dependencies**: Next.js 14+ (App Router), React 18, Tailwind CSS, Zod, Zustand, Prisma, next-auth
**Storage**: PostgreSQL (user accounts, store configs, templates, points, synced data cache)
**Testing**: Vitest + React Testing Library + Playwright (E2E for critical flows)
**Target Platform**: Vercel (primary) or Node.js server; modern browsers (Chrome/Firefox/Safari/Edge latest 2 versions); responsive 320px–1440px
**Project Type**: web-application (Next.js full-stack with App Router)
**Performance Goals**: Page LCP < 2.5s, keyword analysis API < 5s, AI image processing < 30s/task
**Constraints**: Ozon API 429 retry with exponential backoff; AES-256 encryption for stored API keys; all Chinese UI; Apple design system compliance
**Scale/Scope**: 8 user story modules, ~20 pages, 10 entity types, support 10+ Ozon stores per account

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Status | Evidence |
|-----------|--------|----------|
| I. Next.js 框架优先 | ✅ PASS | App Router (`app/`), RSC for product tiles, API Routes in `app/api/`, middleware for auth |
| II. Ozon API 集成规范 | ✅ PASS | Centralized `src/services/ozon/` layer, typed request/response, Zod validation, retry with backoff |
| III. 类型安全 (NON-NEGOTIABLE) | ✅ PASS | TypeScript strict mode, Zod for Ozon response validation, explicit Props interfaces |
| IV. 测试纪律 | ✅ PASS | Vitest for unit (Ozon service mocks), integration tests for API routes, Playwright E2E for auth+listing+order flows |
| V. 可观测性 | ✅ PASS | Structured JSON logging with traceId, Ozon API call logging (URL, duration, status), error context |
| Technology Constraints | ✅ PASS | No CSS-in-JS (Tailwind only), Zustand for client state, Zod validation, ESLint+Prettier |
| Development Workflow | ✅ PASS | Feature branch `001-ozon-seller-platform`, Conventional Commits, PR review required |

**Gate Result**: ALL PASS — No violations to justify.

**Post-Phase-1 Re-check (2026-05-07)**:

| Principle | Status | Verified Against |
|-----------|--------|------------------|
| I. Next.js 框架优先 | ✅ PASS | App Router with (auth)/(dashboard) route groups, RSC for data pages, API Routes in app/api/, middleware for auth |
| II. Ozon API 集成规范 | ✅ PASS | `src/services/ozon/` typed client layer, Zod validation in Route Handlers, exponential backoff retry implemented in base client, structured logging per call |
| III. 类型安全 | ✅ PASS | Prisma auto-generated types, Zod schemas in `src/lib/validators.ts`, all Props explicitly typed via interfaces |
| IV. 测试纪律 | ✅ PASS | Test structure in `tests/unit/`, `tests/integration/`, `tests/e2e/` aligned with plan |
| V. 可观测性 | ✅ PASS | JSON logger with traceId in `src/lib/logger.ts`, Ozon client logs URL+duration+status per call |
| Technology Constraints | ✅ PASS | Tailwind config maps DESIGN.md tokens 1:1, Zustand for client state, Zod for validation, no CSS-in-JS |
| Data Model Integrity | ✅ PASS | 10 entities with proper FK relationships, indexes, state transitions documented |
| API Contract Coverage | ✅ PASS | All 8 modules have defined contracts in `contracts/api-contracts.md` |

**Post-Phase-1 Gate Result**: ALL PASS — Design aligns with all constitutional principles.

## Project Structure

### Documentation (this feature)

```text
specs/001-ozon-seller-platform/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output (API route contracts)
└── tasks.md             # Phase 2 output (/speckit-tasks)
```

### Source Code (repository root)

```text
ozonhelper-win/
├── app/                          # Next.js App Router
│   ├── layout.tsx                # Root layout (Apple nav + footer)
│   ├── page.tsx                  # Home / Dashboard
│   ├── (auth)/                   # Auth group (login/register)
│   │   ├── login/page.tsx
│   │   └── register/page.tsx
│   ├── (dashboard)/              # Authenticated dashboard group
│   │   ├── layout.tsx            # Dashboard shell (sidebar + header)
│   │   ├── stores/               # 店铺授权管理
│   │   │   ├── page.tsx          # Store list
│   │   │   └── add/page.tsx      # Add store API key
│   │   ├── sourcing/             # 选品 (中国馆 + 热销商品)
│   │   │   ├── china/page.tsx
│   │   │   └── hot/page.tsx
│   │   ├── analysis/             # 关键词分析
│   │   │   ├── blue-ocean/page.tsx
│   │   │   └── trending/page.tsx
│   │   ├── listing/              # 商品上架
│   │   │   ├── page.tsx          # 在线商品列表
│   │   │   ├── create/page.tsx   # 商品上架表单
│   │   │   ├── templates/page.tsx # 上架模板
│   │   │   └── watermark/page.tsx # 水印模板
│   │   ├── ai-image/             # AI改图
│   │   │   ├── page.tsx          # 改图任务列表
│   │   │   └── create/page.tsx   # 上传图片处理
│   │   ├── pricing/              # 定价精灵
│   │   │   └── page.tsx
│   │   ├── orders/               # 订单管理
│   │   │   ├── page.tsx
│   │   │   └── [id]/page.tsx     # 订单详情
│   │   ├── messages/             # 消息管理
│   │   │   ├── page.tsx
│   │   │   └── [id]/page.tsx
│   │   └── points/               # 积分消费
│   │       └── page.tsx
│   └── api/                      # API Route Handlers
│       ├── auth/[...nextauth]/   # NextAuth.js
│       ├── stores/               # Store CRUD + Ozon auth
│       ├── products/             # Product sync + listing
│       ├── orders/               # Order sync
│       ├── messages/             # Message sync + reply
│       ├── analysis/             # Keyword analysis proxy
│       ├── pricing/              # Pricing calculation
│       ├── ai-image/             # AI image processing
│       ├── templates/            # Listing/watermark templates
│       └── points/               # Points management
├── src/
│   ├── services/
│   │   └── ozon/                 # Ozon API client layer
│   │       ├── client.ts         # Base HTTP client (auth, retry, logging)
│   │       ├── auth.ts           # Store authorization
│   │       ├── products.ts       # Product CRUD
│   │       ├── orders.ts         # Order operations
│   │       ├── messages.ts       # Message operations
│   │       ├── analytics.ts      # Keyword/trend analysis
│   │       └── types/            # Ozon API type definitions
│   ├── lib/
│   │   ├── db.ts                 # Prisma client
│   │   ├── auth.ts               # Auth helpers
│   │   ├── crypto.ts             # AES-256 encryption utilities
│   │   ├── logger.ts             # Structured JSON logger
│   │   └── validators.ts         # Zod schemas (shared)
│   ├── components/
│   │   ├── ui/                   # Apple design system primitives
│   │   │   ├── button.tsx
│   │   │   ├── card.tsx
│   │   │   ├── tile.tsx          # Full-bleed product tile
│   │   │   ├── nav-global.tsx    # Slim black global nav
│   │   │   ├── nav-sub.tsx       # Frosted sub-nav
│   │   │   ├── input.tsx
│   │   │   ├── table.tsx
│   │   │   ├── badge.tsx
│   │   │   └── skeleton.tsx
│   │   ├── stores/               # Store-specific components
│   │   ├── products/             # Product cards, grids
│   │   ├── orders/               # Order tables, detail views
│   │   └── layout/               # Dashboard shell, sidebar
│   └── hooks/                    # Shared React hooks
├── prisma/
│   └── schema.prisma             # Database schema
├── tests/
│   ├── unit/
│   │   └── services/ozon/        # Ozon service mock tests
│   ├── integration/
│   │   └── api/                  # API Route handler tests
│   └── e2e/                      # Playwright E2E specs
├── public/                       # Static assets
├── tailwind.config.ts
├── tsconfig.json
├── next.config.ts
└── package.json
```

**Structure Decision**: Web application structure (Option 2) — `app/` for Next.js App Router pages and API routes, `src/` for business logic (services, components, lib, hooks). This aligns with constitution principle I (Next.js 框架优先) and keeps the backend logic co-located within the Next.js project rather than splitting into a separate backend service.

## Complexity Tracking

> No constitution violations — this section intentionally left empty.
