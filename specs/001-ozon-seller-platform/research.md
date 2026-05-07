# Research: Ozon跨境卖家运营平台

**Feature**: 001-ozon-seller-platform
**Date**: 2026-05-07

## 1. Ozon API Integration

**Decision**: Centralized service layer with typed client, Zod validation, exponential backoff retry, and structured logging.

**Rationale**:
- Ozon Seller API (https://docs.ozon.ru/api/seller/) provides REST endpoints for products, orders, messages, analytics
- API uses `Client-Id` + `Api-Key` header authentication per store
- Rate limit: ~100 requests/minute per store (varies by endpoint)
- Responses are in Russian; need field mapping layer to Chinese
- Key endpoints for v1: `/v1/product/list`, `/v2/product/info`, `/v3/posting/fbs/list`, `/v1/chat/list`

**Alternatives considered**:
- Direct API calls in components → Rejected: violates constitution II (must centralize)
- Separate backend service → Rejected: violates constitution I (prefer Next.js built-in)
- GraphQL wrapper over Ozon API → Rejected: unnecessary complexity for v1

**Implementation pattern**:
```
app/api/*/route.ts  →  src/services/ozon/*.ts  →  Ozon REST API
    (Route Handler)       (typed client + retry)      (external)
```

## 2. Next.js App Router Architecture

**Decision**: App Router with Route Groups for auth/dashboard separation, Server Components by default, client islands for interactivity.

**Rationale**:
- Route Groups `(auth)` and `(dashboard)` allow separate layouts without URL impact
- Server Components for product tiles, data tables (fetch directly in RSC)
- Client Components only for forms, modals, interactive filters
- Streaming/Suspense for Ozon API-dependent pages to avoid blocking renders

**Key patterns**:
- Dashboard shell: Server Component layout with persistent sidebar + top nav
- Data loading: `fetch()` in RSC with `cache: 'no-store'` for real-time Ozon data, `next: { revalidate: 300 }` for cached data (categories, hot products)
- Loading states: `loading.tsx` per route segment, Suspense boundaries within pages
- Error states: `error.tsx` per route segment, unified error UI component

**Alternatives considered**:
- Pages Router → Rejected: App Router is the current standard per constitution
- SPA-only (all client) → Rejected: violates RSC-first principle, worse performance
- Island architecture (Astro) → Rejected: Next.js is the constitution-mandated framework

## 3. Authentication

**Decision**: NextAuth.js v5 (Auth.js) with Credentials provider (email/phone + password), session stored in JWT, password hashed with bcrypt.

**Rationale**:
- Spec requires email/phone + password registration/login
- NextAuth.js integrates natively with Next.js App Router (middleware, server sessions)
- JWT sessions avoid database lookups on every request
- Middleware protects `(dashboard)` route group, redirects unauthenticated users to `/login`

**Flow**:
1. User registers (email/phone + password) → hashed with bcrypt → stored in User table
2. Login → validate credentials → issue JWT session token
3. Each request → middleware reads JWT → attaches user to request context
4. Ozon API keys are fetched per-request from encrypted Store table (never in session)

**Alternatives considered**:
- OAuth-only (微信) → Rejected: spec chose email/password
- Custom JWT implementation → Rejected: NextAuth.js is mature, well-tested, and has middleware support
- Session-based (database) → Rejected: adds latency to every request

## 4. Database & ORM

**Decision**: PostgreSQL + Prisma ORM.

**Rationale**:
- PostgreSQL: mature, hosted on Vercel Postgres or Supabase, supports encryption functions
- Prisma: TypeScript-first, auto-generated types align with constitution III, migration tooling built-in
- Schema design: separate tables per entity, foreign keys to User and Store

**Key design choices**:
- Ozon API Keys: stored as AES-256 encrypted text, decrypted only in service layer
- Synced data (products, orders, messages): cached copies with `syncedAt` timestamp
- Soft deletes for templates (listing, watermark) so users can recover

**Alternatives considered**:
- SQLite → Rejected: not suitable for multi-user web app
- MongoDB → Rejected: relational data model fits SQL better
- Drizzle → Considered but Prisma has better migration DX and ecosystem

## 5. AI Image Processing

**Decision**: Async task queue pattern with third-party AI service integration.

**Rationale**:
- Image processing is slow (seconds to tens of seconds), must be async
- Database-backed task queue: `AiImageTask` table with status (pending/processing/done/failed)
- API route creates task → background processing → updates task status → user polls or SSE for completion
- AI backend: abstracted behind interface so provider can be swapped (initial: 阿里云视觉智能 or Replicate)

**Flow**:
1. User uploads image → stored in Vercel Blob / S3-compatible storage
2. Task record created (status: pending)
3. API route fires background job (or calls external AI API directly for <30s tasks)
4. Result image saved to blob storage, task status updated
5. Client polls `/api/ai-image/[taskId]` or subscribes to SSE

**Alternatives considered**:
- Synchronous processing → Rejected: request would timeout for large images
- Dedicated queue (Redis/BullMQ) → Deferred to v2: database queue sufficient for v1 scale
- Client-side AI (WebGPU) → Rejected: inconsistent across devices, limited model support

## 6. Apple Design System Implementation

**Decision**: Tailwind CSS custom theme implementing DESIGN.md tokens, with a component library wrapping Apple visual primitives.

**Rationale**:
- Tailwind theme maps DESIGN.md colors, typography, spacing, border-radius tokens 1:1
- Custom `src/components/ui/` provides Apple-specific components (Tile, NavGlobal, NavSub, PillButton)
- `fontFamily`: SF Pro Display for headings, SF Pro Text for body — system font stack with Inter fallback
- `colors`: Action Blue (#0066cc), Parchment (#f5f5f7), near-black tiles (#272729, #2a2a2c, #252527)
- `borderRadius`: pill (9999px) for CTAs, lg (18px) for cards, none for tiles
- No box-shadows except product imagery shadow

**Key Tailwind config**:
```js
theme: {
  fontFamily: {
    display: ['SF Pro Display', 'system-ui', 'sans-serif'],
    body: ['SF Pro Text', 'system-ui', 'sans-serif'],
  },
  colors: {
    primary: { DEFAULT: '#0066cc', focus: '#0071e3', 'on-dark': '#2997ff' },
    ink: { DEFAULT: '#1d1d1f', muted: { 80: '#333333', 48: '#7a7a7a' } },
    surface: { canvas: '#ffffff', parchment: '#f5f5f7', tile: { 1: '#272729', 2: '#2a2a2c', 3: '#252527' }, black: '#000000' },
  },
  borderRadius: { none: '0', xs: '5px', sm: '8px', md: '11px', lg: '18px', pill: '9999px' },
}
```

**Alternatives considered**:
- styled-components / CSS-in-JS → Rejected: constitution bans runtime CSS-in-JS for RSC compatibility
- CSS Modules → Considered but Tailwind's token system maps more directly to DESIGN.md
- Pre-built UI kit (shadcn/ui) → Will use as base but heavily customized to Apple aesthetic

## 7. Data Synchronization Strategy

**Decision**: On-demand sync with background refresh for orders and messages; cached with TTL for static data.

**Rationale**:
- Products, orders, messages: fetched from Ozon API on page load, cached for 5 minutes
- Categories, logistics tariffs: cached longer (1 hour) as they change infrequently
- Keyword/hot product data: fetched on demand (real-time analysis)
- Rate limit awareness: global rate limiter in Ozon client checks per-store limits before each call

**Sync triggers**:
- Page load → fetch if cache expired
- Manual refresh button → force re-fetch
- Webhook (if Ozon supports) → future enhancement for real-time order updates

**Alternatives considered**:
- Full sync to local DB on schedule → Rejected: unnecessary storage and consistency complexity for v1
- WebSocket real-time → Rejected: Ozon API doesn't support it; polling sufficient for 5-min freshness target

## 8. Responsive Design

**Decision**: Mobile-first Tailwind breakpoints with collapsible sidebar navigation.

**Rationale**:
- Spec requires responsive 320px–1440px support
- Breakpoints: `sm: 640px`, `md: 834px`, `lg: 1068px`, `xl: 1440px` (aligned with DESIGN.md)
- Collapsing strategy:
  - Sidebar: full on ≥1068px → hamburger drawer on <1068px
  - Product tiles: single column on <834px → 2-column on ≥834px
  - Data tables: horizontal scroll on <834px → full table on ≥834px
  - Global nav: full links on ≥834px → hamburger menu on <834px
- Touch targets: minimum 44×44px per DESIGN.md spec

**Alternatives considered**:
- Desktop-only → Rejected: spec requires responsive
- Separate mobile app → Deferred: v1 uses responsive web; native app can be considered later

## 9. Pricing Calculation Engine

**Decision**: Server-side calculation with configurable parameters, real-time preview via API.

**Rationale**:
- Factors: purchase cost (CNY), weight/volume, logistics tariff (Ozon), platform commission (%), exchange rate (CNY→RUB), target margin (%)
- Formula: `price_rub = (cost_cny * exchange_rate + logistics_rub) / (1 - commission_rate - target_margin)`
- Exchange rate: fetched from 中国银行 API or exchangerate-api.com, cached for 1 hour
- Logistics tariff: parsed from Ozon logistics API or manual configuration
- Real-time update: debounced API call on parameter change

**Alternatives considered**:
- Client-only calculation → Rejected: need server for exchange rate fetching
- Spreadsheet export → Deferred: nice-to-have for v2

## 10. Encryption Strategy

**Decision**: AES-256-GCM encryption for Ozon API keys, key stored in environment variable.

**Rationale**:
- Spec requires AES-256 encryption
- GCM mode provides authenticated encryption (confidentiality + integrity)
- Encryption key: 256-bit random key in `ENCRYPTION_KEY` environment variable
- Per-field encryption: `Store.apiKeyEncrypted` column stores `iv:authTag:ciphertext` (hex-encoded)
- Decryption only in `src/services/ozon/client.ts` when making API calls

**Implementation**:
```ts
import { createCipheriv, createDecipheriv, randomBytes } from 'crypto';
const ALGORITHM = 'aes-256-gcm';
const KEY = Buffer.from(process.env.ENCRYPTION_KEY, 'hex'); // 64 hex chars = 32 bytes

function encrypt(plaintext: string): string { /* iv + ciphertext + authTag */ }
function decrypt(encrypted: string): string { /* reverse */ }
```
