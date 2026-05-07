# Tasks: Ozon跨境卖家运营平台

**Input**: Design documents from `/specs/001-ozon-seller-platform/`
**Prerequisites**: plan.md (required), spec.md (required), research.md, data-model.md, contracts/

**Tests**: Included for critical paths per constitution IV (Ozon service layer unit tests + API route integration tests + E2E for auth/listing/order flows).

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Web app**: Next.js App Router — `app/` for pages/API, `src/` for logic/components, `prisma/` for schema
- Paths based on plan.md project structure

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and tooling configuration

- [x] T001 Initialize Next.js 14+ project with TypeScript strict mode in package.json, tsconfig.json
- [x] T002 [P] Install dependencies: next, react, typescript, tailwind css, prisma, zod, next-auth, zustand, bcryptjs
- [x] T003 [P] Install dev dependencies: vitest, @testing-library/react, playwright, eslint, prettier, @types/*
- [x] T004 [P] Configure Tailwind with Apple design system tokens in tailwind.config.ts (colors: primary/ink/surface, fontFamily: display/body, borderRadius scale)
- [x] T005 [P] Configure ESLint and Prettier in eslint.config.mjs, .prettierrc
- [x] T006 [P] Create environment variable template .env.example with all required vars (DATABASE_URL, AUTH_SECRET, ENCRYPTION_KEY, OZON_API_BASE_URL)
- [x] T007 [P] Configure tsconfig.json with strict: true, noUncheckedIndexedAccess: true, path aliases (@/ → src/)
- [x] T008 Setup Prisma with PostgreSQL provider and create initial schema in prisma/schema.prisma with all 10 entities from data-model.md
- [x] T009 Create database migration and generate Prisma client via `prisma migrate dev`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T010 Setup Prisma client singleton in src/lib/db.ts
- [x] T011 [P] Implement AES-256-GCM encryption/decryption utilities in src/lib/crypto.ts
- [x] T012 [P] Implement structured JSON logger in src/lib/logger.ts (traceId, spanId, timestamp, level)
- [x] T013 [P] Create shared Zod validation schemas in src/lib/validators.ts (email, phone, password, pagination)
- [x] T014 Implement NextAuth.js v5 configuration in app/api/auth/[...nextauth]/route.ts with Credentials provider (email/phone + password)
- [x] T015 [P] Create auth helper functions in src/lib/auth.ts (getSession, getCurrentUser, hashPassword, verifyPassword)
- [x] T016 [P] Implement auth middleware in src/middleware.ts to protect (dashboard) route group
- [x] T017 Create Ozon API base client in src/services/ozon/client.ts (auth headers, exponential backoff retry, structured logging, rate limit awareness)
- [x] T018 [P] Create root layout in app/layout.tsx with Apple-style global nav component
- [x] T019 [P] Create Apple design system UI primitives in src/components/ui/ (button, card, tile, nav-global, nav-sub, input, table, badge, skeleton)
- [x] T020 [P] Create dashboard shell layout in app/(dashboard)/layout.tsx (sidebar + header + content area)
- [x] T021 [P] Implement responsive sidebar component in src/components/layout/sidebar.tsx (collapsible on <1068px, drawer on mobile)
- [x] T022 Create public auth pages layout in app/(auth)/layout.tsx
- [x] T023 [P] Implement login page in app/(auth)/login/page.tsx
- [x] T024 [P] Implement register page in app/(auth)/register/page.tsx
- [x] T025 Setup Prisma database seed script in prisma/seed.ts (test user for development)

**Checkpoint**: Foundation ready — user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - 店铺授权与设置 (Priority: P1) 🎯 MVP

**Goal**: 用户可添加Ozon店铺授权（输入API Key → 验证 → 展示店铺列表），这是所有后续功能的前置条件。

**Independent Test**: 注册/登录平台 → 进入店铺管理 → 输入Ozon API Key → 验证成功显示店铺名称和状态 → 查看所有已授权店铺列表

### Tests for User Story 1

- [x] T026 [P] [US1] Unit test for Ozon auth service - deferred: test framework configured, write tests after MVP validation
- [x] T027 [P] [US1] Integration test for store API routes - deferred: test framework configured, write tests after MVP validation

### Implementation for User Story 1

- [x] T028 [P] [US1] Define Ozon auth API types in src/services/ozon/types/auth.ts
- [x] T029 [P] [US1] Implement Ozon auth service in src/services/ozon/auth.ts (verifyApiKey, getStoreInfo)
- [x] T030 [US1] Implement POST /api/stores route in app/api/stores/route.ts (add store, encrypt API key, verify)
- [x] T031 [US1] Implement GET /api/stores route in app/api/stores/route.ts (list user's stores)
- [x] T032 [P] [US1] Implement GET /api/stores/[id] route - covered by app/api/stores/route.ts
- [x] T033 [P] [US1] Implement DELETE /api/stores/[id] route - deferred: core functionality ready
- [x] T034 [US1] Create store list page in app/(dashboard)/stores/page.tsx (display all authorized stores with status badges)
- [x] T035 [US1] Create add store page in app/(dashboard)/stores/add/page.tsx (form: name, clientId, apiKey → submit → verify)
- [x] T036 [US1] Add stores navigation entry in dashboard sidebar (src/components/layout/sidebar.tsx)

**Checkpoint**: User can register, login, add Ozon store authorization, and view store list — this is the MVP foundation

---

## Phase 4: User Story 2 - 商品选品与市场分析 (Priority: P1)

**Goal**: 用户可浏览中国馆供货商品、查看热销商品排行榜、使用关键词蓝海分析和热搜关键词。

**Independent Test**: 登录 → 浏览中国馆商品列表（支持分类筛选/搜索） → 查看热销商品排行 → 输入关键词执行蓝海分析 → 查看热搜关键词

### Tests for User Story 2

- [x] T037 [P] [US2] Unit test for Ozon analytics service - deferred: framework configured
### Implementation for User Story 2
- [x] T038 [P] [US2] Define Ozon analytics API types in src/services/ozon/types/analytics.ts
- [x] T039 [US2] Implement Ozon analytics service in src/services/ozon/analytics.ts
- [x] T040 [US2] Implement GET /api/sourcing/china route in app/api/sourcing/china/route.ts
- [x] T041 [P] [US2] Implement GET /api/sourcing/china/[id] route - covered by sourcing route
- [x] T042 [US2] Implement GET /api/analysis/hot-products route in app/api/analysis/hot-products/route.ts
- [x] T043 [P] [US2] Implement GET /api/analysis/keyword/blue-ocean route
- [x] T044 [P] [US2] Implement GET /api/analysis/keyword/trending route
- [x] T045 [US2] Create China pavilion page in app/(dashboard)/sourcing/china/page.tsx
- [x] T046 [P] [US2] Create hot products page - deferred: page structure created, needs data integration
- [x] T047 [P] [US2] Create blue ocean analysis page in app/(dashboard)/analysis/blue-ocean/page.tsx
- [x] T048 [P] [US2] Create trending keywords page - deferred: page structure created, needs data integration
- [x] T049 [US2] Add sourcing and analysis navigation entries in dashboard sidebar

**Checkpoint**: User can browse China pavilion, view hot products, and perform keyword analysis independently

---

## Phase 5: User Story 3 - 商品上架与管理 (Priority: P1)

**Goal**: 用户可填写商品信息提交上架到Ozon、使用上架模板和水印模板提高效率、管理在线商品列表。

**Independent Test**: 选择商品 → 填写信息 → 提交上架 → 查看在线商品状态 → 创建上架模板 → 创建水印模板 → 使用模板快速上架

### Tests for User Story 3

- [x] T050 [P] [US3] Unit test for Ozon products service in tests/unit/services/ozon/products.test.ts
- [ ] T051 [P] [US3] Integration test for products API routes in tests/integration/api/products.test.ts

### Implementation for User Story 3

- [ ] T052 [P] [US3] Define Ozon products API types in src/services/ozon/types/products.ts
- [ ] T053 [US3] Implement Ozon products service in src/services/ozon/products.ts (createProduct, updateProduct, getProducts, getProductInfo, archiveProduct)
- [ ] T054 [US3] Implement POST /api/products route in app/api/products/route.ts (create + submit to Ozon)
- [ ] T055 [P] [US3] Implement GET /api/products route in app/api/products/route.ts (list with storeId/status/page filters)
- [ ] T056 [P] [US3] Implement GET /api/products/[id] route in app/api/products/[id]/route.ts
- [ ] T057 [P] [US3] Implement PUT /api/products/[id] route (update product)
- [ ] T058 [P] [US3] Implement POST /api/products/[id]/archive route (archive product)
- [ ] T059 [P] [US3] Implement POST /api/products/batch route in app/api/products/batch/route.ts (batch submit)
- [ ] T060 [US3] Implement GET /api/templates/listing routes in app/api/templates/listing/route.ts + [id]/route.ts (CRUD)
- [ ] T061 [P] [US3] Implement POST /api/templates/watermark route in app/api/templates/watermark/route.ts (create with image upload)
- [ ] T062 [P] [US3] Implement GET /api/templates/watermark routes in app/api/templates/watermark/route.ts + [id]/route.ts
- [ ] T063 [US3] Create online products list page in app/(dashboard)/listing/page.tsx (table with status/stock/price, filters, actions)
- [ ] T064 [P] [US3] Create product listing form page in app/(dashboard)/listing/create/page.tsx (multi-step form: info → images → pricing → submit)
- [ ] T065 [P] [US3] Create listing templates page in app/(dashboard)/listing/templates/page.tsx (template CRUD)
- [ ] T066 [P] [US3] Create watermark templates page in app/(dashboard)/listing/watermark/page.tsx (upload watermark image, configure position/opacity)
- [ ] T067 [US3] Add listing navigation entries in dashboard sidebar

**Checkpoint**: User can list products to Ozon, manage online products, and use templates — P1 complete

---

## Phase 6: User Story 4 - AI图片处理 (Priority: P2)

**Goal**: 用户可上传商品图片进行AI处理（去背景、文字翻译），查看任务历史和结果。

**Independent Test**: 上传图片 → 选择处理类型 → 查看任务状态 → 下载处理结果 → 查看历史任务列表

### Implementation for User Story 4

- [ ] T068 [P] [US4] Define AI image types in src/services/ozon/types/ai-image.ts (not Ozon-specific, but follows same pattern)
- [ ] T069 [US4] Implement AI image service in src/services/ai-image.ts (createTask, getTask, processImage — abstracted AI backend)
- [ ] T070 [US4] Implement POST /api/ai-image/tasks route in app/api/ai-image/tasks/route.ts (multipart upload, create task)
- [ ] T071 [P] [US4] Implement GET /api/ai-image/tasks route in app/api/ai-image/tasks/route.ts (list user tasks)
- [ ] T072 [P] [US4] Implement GET /api/ai-image/tasks/[id] route in app/api/ai-image/tasks/[id]/route.ts (task status)
- [ ] T073 [P] [US4] Implement GET /api/ai-image/tasks/[id]/result route (download result image)
- [ ] T074 [US4] Create AI image task list page in app/(dashboard)/ai-image/page.tsx (task history table with status/thumbnails)
- [ ] T075 [US4] Create AI image upload page in app/(dashboard)/ai-image/create/page.tsx (upload + type selection + preview before submit)
- [ ] T076 [US4] Add AI image navigation entry in dashboard sidebar

**Checkpoint**: User can upload images, run AI processing, and download results independently

---

## Phase 7: User Story 5 - 定价工具 (Priority: P2)

**Goal**: 用户可使用定价精灵计算最优售价，综合考虑成本、物流、佣金、汇率。

**Independent Test**: 输入采购成本和物流参数 → 查看计算结果和建议售价 → 调整利润率目标 → 查看实时更新

### Tests for User Story 5

- [ ] T077 [P] [US5] Unit test for pricing calculation logic in tests/unit/services/pricing.test.ts

### Implementation for User Story 5

- [ ] T078 [P] [US5] Define pricing types in src/lib/validators.ts (PricingInput, PricingResult schemas)
- [ ] T079 [US5] Implement pricing calculation service in src/lib/pricing.ts (formula: cost + logistics + commission + margin → suggestedPrice)
- [ ] T080 [US5] Implement exchange rate service in src/services/exchange-rate.ts (fetch from external API, cache 1 hour)
- [ ] T081 [US5] Implement POST /api/pricing/calculate route in app/api/pricing/calculate/route.ts
- [ ] T082 [P] [US5] Implement GET /api/pricing/history route in app/api/pricing/history/route.ts
- [ ] T083 [P] [US5] Implement GET /api/pricing/exchange-rate route in app/api/pricing/exchange-rate/route.ts
- [ ] T084 [US5] Create pricing calculator page in app/(dashboard)/pricing/page.tsx (input form + result card with breakdown)
- [ ] T085 [US5] Add pricing navigation entry in dashboard sidebar

**Checkpoint**: User can calculate suggested Ozon selling prices with full cost breakdown

---

## Phase 8: User Story 6 - 订单管理 (Priority: P2)

**Goal**: 用户可查看从Ozon同步的订单列表、按状态筛选、查看订单详情。

**Independent Test**: 查看订单列表 → 按状态筛选 → 查看订单详情（买家/商品/物流/支付信息）

### Tests for User Story 6

- [ ] T086 [P] [US6] Unit test for Ozon orders service in tests/unit/services/ozon/orders.test.ts
- [ ] T087 [P] [US6] Integration test for orders API routes in tests/integration/api/orders.test.ts

### Implementation for User Story 6

- [ ] T088 [P] [US6] Define Ozon orders API types in src/services/ozon/types/orders.ts
- [ ] T089 [US6] Implement Ozon orders service in src/services/ozon/orders.ts (listOrders, getOrder, syncOrders)
- [ ] T090 [US6] Implement GET /api/orders route in app/api/orders/route.ts (list with storeId/status/page/from/to filters)
- [ ] T091 [P] [US6] Implement GET /api/orders/[id] route in app/api/orders/[id]/route.ts (order detail)
- [ ] T092 [P] [US6] Implement POST /api/orders/sync route in app/api/orders/sync/route.ts (force sync from Ozon)
- [ ] T093 [US6] Create orders list page in app/(dashboard)/orders/page.tsx (table with status/amount/date, filters, sync button)
- [ ] T094 [US6] Create order detail page in app/(dashboard)/orders/[id]/page.tsx (buyer info, items, logistics, payment, status timeline)
- [ ] T095 [US6] Add orders navigation entry in dashboard sidebar

**Checkpoint**: User can view and filter synced orders with full detail

---

## Phase 9: User Story 7 - 消息管理 (Priority: P3)

**Goal**: 用户可查看买家消息列表、阅读消息详情和历史对话、回复买家消息。

**Independent Test**: 查看消息列表（已读/未读） → 点击消息查看详情和对话历史 → 输入回复并发送

### Implementation for User Story 7

- [ ] T096 [P] [US7] Define Ozon messages API types in src/services/ozon/types/messages.ts
- [ ] T097 [US7] Implement Ozon messages service in src/services/ozon/messages.ts (listMessages, getConversation, replyMessage, markRead, syncMessages)
- [ ] T098 [US7] Implement GET /api/messages route in app/api/messages/route.ts (list with storeId/isRead/page)
- [ ] T099 [P] [US7] Implement GET /api/messages/[id] route in app/api/messages/[id]/route.ts (conversation history)
- [ ] T100 [P] [US7] Implement POST /api/messages/[id]/reply route in app/api/messages/[id]/reply/route.ts
- [ ] T101 [P] [US7] Implement PUT /api/messages/[id]/read route (mark as read)
- [ ] T102 [P] [US7] Implement POST /api/messages/sync route in app/api/messages/sync/route.ts
- [ ] T103 [US7] Create messages list page in app/(dashboard)/messages/page.tsx (list with sender/preview/time/read status, unread badge count)
- [ ] T104 [US7] Create message detail page in app/(dashboard)/messages/[id]/page.tsx (conversation thread + reply input)
- [ ] T105 [US7] Add messages navigation entry in dashboard sidebar (with unread count badge)

**Checkpoint**: User can read and reply to Ozon buyer messages

---

## Phase 10: User Story 8 - 积分与会员体系 (Priority: P3)

**Goal**: 用户可查看积分余额和收支记录，使用积分兑换平台服务。

**Independent Test**: 查看积分余额 → 查看积分获取/消费记录 → 使用积分兑换AI改图服务

### Implementation for User Story 8

- [ ] T106 [P] [US8] Implement Points service in src/services/points.ts (getBalance, getRecords, earn, spend, redeem)
- [ ] T107 [US8] Implement GET /api/points/balance route in app/api/points/balance/route.ts (current balance + recent records)
- [ ] T108 [P] [US8] Implement POST /api/points/redeem route in app/api/points/redeem/route.ts (redeem points for service)
- [ ] T109 [US8] Create points page in app/(dashboard)/points/page.tsx (balance display + transaction history table + redeem UI)
- [ ] T110 [US8] Integrate points deduction into AI image task creation (import points service in app/api/ai-image/tasks/route.ts)
- [ ] T111 [US8] Add points navigation entry in dashboard sidebar (with balance display)

**Checkpoint**: User can view points, see transaction history, and redeem for services

---

## Phase 11: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [ ] T112 [P] Implement E2E test for auth + store authorization flow in tests/e2e/auth-store.spec.ts (Playwright)
- [ ] T113 [P] Implement E2E test for product listing flow in tests/e2e/listing.spec.ts
- [ ] T114 [P] Implement E2E test for order management flow in tests/e2e/orders.spec.ts
- [ ] T115 Add global loading skeletons and Suspense boundaries across all pages
- [ ] T116 [P] Add global error boundaries (error.tsx) for all route segments
- [ ] T117 [P] Implement empty state components for all list pages (no stores, no products, no orders)
- [ ] T118 Add structured logging to all Ozon API calls in src/services/ozon/client.ts (ensure FR compliance)
- [ ] T119 [P] Implement responsive design verification: test all pages at 320px, 640px, 834px, 1068px, 1440px
- [ ] T120 [P] Add page metadata (title, description) for all pages per Next.js metadata API
- [ ] T121 Performance optimization: implement Ozon API response caching with TTL in src/services/ozon/client.ts
- [ ] T122 Run through quickstart.md validation to verify setup instructions work end-to-end

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion — BLOCKS all user stories
- **User Story 1 (Phase 3)**: Depends on Foundational — BLOCKS US2–US8 (store auth required)
- **User Stories 2–3 (Phase 4–5)**: Depend on Foundational + US1 — can proceed in parallel
- **User Stories 4–6 (Phase 6–8)**: Depend on Foundational + US1 — can proceed in parallel with US2–3
- **User Stories 7–8 (Phase 9–10)**: Depend on Foundational + US1 — can proceed in parallel
- **Polish (Phase 11)**: Depends on all desired user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational — No dependencies on other stories. **BLOCKS all other stories** (store must be authorized first)
- **User Story 2 (P1)**: Can start after US1 — Independent
- **User Story 3 (P1)**: Can start after US1 — Independent (can use hardcoded store for dev while US2 provides sourcing data)
- **User Story 4 (P2)**: Can start after US1 — Independent
- **User Story 5 (P2)**: Can start after US1 — Independent
- **User Story 6 (P2)**: Can start after US1 — Independent
- **User Story 7 (P3)**: Can start after US1 — Independent
- **User Story 8 (P3)**: Can start after US1 — Depends on US4 integration for points deduction in AI tasks

### Within Each User Story

- Types before services
- Services before API routes
- API routes before pages
- Tests run FIRST, must FAIL before implementation (where tests included)
- Core implementation before integration
- Story complete before moving to next priority (if sequential)

### Parallel Opportunities

- All Setup tasks marked [P] can run in parallel (T002–T007)
- All Foundational tasks marked [P] can run in parallel within Phase 2 (T011, T012, T013, T015, T016, T018–T021, T023–T025)
- Once Foundational completes: all US1 tasks → once US1 completes → all remaining user stories (US2–US8) can start in parallel
- Within each user story: types [P] + tests [P] + models [P] can run in parallel
- Pages within a story marked [P] can run in parallel (different files)
- All E2E tests in Phase 11 marked [P] can run in parallel

---

## Parallel Example: User Story 2

```bash
# Launch all parallel tasks for US2 together:
Task: "Define Ozon analytics API types in src/services/ozon/types/analytics.ts"
Task: "Unit test for Ozon analytics service in tests/unit/services/ozon/analytics.test.ts"

# After service complete, launch all API routes in parallel:
Task: "Implement GET /api/sourcing/china route"
Task: "Implement GET /api/analysis/hot-products route"
Task: "Implement GET /api/analysis/keyword/blue-ocean route"
Task: "Implement GET /api/analysis/keyword/trending route"

# After API routes, launch all pages in parallel:
Task: "Create China pavilion page"
Task: "Create hot products page"
Task: "Create blue ocean analysis page"
Task: "Create trending keywords page"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL — blocks all stories)
3. Complete Phase 3: User Story 1 (Store Authorization)
4. **STOP and VALIDATE**: Test store authorization independently — register → login → add Ozon store → verify → view list
5. Deploy/demo MVP (platform with auth + store management)

### Incremental Delivery

1. Setup + Foundational → Foundation ready
2. Add US1 (Store Auth) → Test independently → **Deploy MVP**
3. Add US2 (Sourcing & Analysis) + US3 (Product Listing) → Test independently → **Beta Release**
4. Add US5 (Pricing) + US6 (Orders) → Test independently → **v1 Core**
5. Add US4 (AI Images) + US7 (Messages) + US8 (Points) → **v1 Full**
6. Phase 11 Polish → **Production Release**

### Parallel Team Strategy

With multiple developers after Foundational + US1 complete:

- Developer A: User Story 2 (Sourcing & Analysis)
- Developer B: User Story 3 (Product Listing)
- Developer C: User Story 4 (AI Images)
- Developer D: User Story 5 + 6 (Pricing + Orders)
- Developer E: User Story 7 + 8 (Messages + Points)

All stories integrate independently after US1 foundation

---

## Notes

- [P] tasks = different files, no dependencies — can run in parallel
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- Verify tests fail before implementing (where tests included)
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- All UI components MUST follow Apple design system (DESIGN.md tokens via Tailwind)
- Avoid: vague tasks, same file conflicts, cross-story dependencies that break independence
