# Quickstart: Ozon跨境卖家运营平台

**Feature**: 001-ozon-seller-platform
**Last Updated**: 2026-05-07

## Prerequisites

- Node.js 18+ (LTS)
- PostgreSQL 14+ (local or cloud)
- pnpm (recommended) or npm
- Ozon Seller API test credentials (for development)

## Setup

```bash
# 1. Clone and install
git clone <repo-url>
cd ozonhelper-win
pnpm install

# 2. Environment variables
cp .env.example .env.local

# 3. Edit .env.local with your values:
#   DATABASE_URL=postgresql://user:pass@localhost:5432/ozonhelper
#   AUTH_SECRET=<random-64-char-hex>
#   ENCRYPTION_KEY=<random-64-char-hex>
#   OZON_API_BASE_URL=https://api-seller.ozon.ru

# 4. Setup database
pnpm prisma migrate dev
pnpm prisma generate

# 5. Start dev server
pnpm dev
# → http://localhost:3000
```

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `DATABASE_URL` | PostgreSQL connection string | Yes |
| `AUTH_SECRET` | NextAuth.js secret (`openssl rand -hex 32`) | Yes |
| `ENCRYPTION_KEY` | AES-256 key for API key encryption (`openssl rand -hex 32`) | Yes |
| `OZON_API_BASE_URL` | Ozon Seller API base URL | Yes |
| `AI_SERVICE_URL` | AI image processing service endpoint | Optional |
| `AI_SERVICE_API_KEY` | AI service API key | Optional |
| `EXCHANGE_RATE_API_KEY` | Exchange rate API key | Optional |
| `BLOB_STORAGE_URL` | Image upload storage (Vercel Blob / S3) | Optional |

## Project Structure

```
app/                    # Next.js App Router (pages + API routes)
├── (auth)/             # Public: login/register
├── (dashboard)/        # Protected: all features
│   └── ...             # 10 feature modules
├── api/                # Route Handlers (see contracts/api-contracts.md)
└── layout.tsx          # Root layout

src/
├── services/ozon/      # Ozon API client (typed, retry, logging)
├── lib/                # Shared utilities (db, auth, crypto, logger)
├── components/         # UI components (Apple design system)
└── hooks/              # Shared React hooks

prisma/
└── schema.prisma       # Database schema

tests/
├── unit/services/ozon/ # Unit tests (mocked Ozon API)
├── integration/api/    # API Route handler tests
└── e2e/                # Playwright end-to-end tests
```

## Key Design Decisions

1. **Server Components by default** — All data-fetching pages use RSC with direct `fetch()`. Only interactive elements (forms, modals) are Client Components.
2. **No separate backend** — API Routes handle all server-side logic. Ozon API is called from Route Handlers → Ozon service layer.
3. **Prisma for database** — Type-safe queries, auto-generated types, easy migrations.
4. **Encryption at the field level** — Ozon API keys are AES-256-GCM encrypted before storage; only decrypted in the Ozon service layer.
5. **Async image processing** — AI tasks are fire-and-poll: create task → poll status → download result.

## Running Tests

```bash
# Unit tests (Ozon service layer)
pnpm test:unit

# Integration tests (API routes)
pnpm test:integration

# E2E tests (full user flows)
pnpm test:e2e

# All tests
pnpm test
```

## Common Tasks

### Add a new Ozon API endpoint

1. Add TypeScript types in `src/services/ozon/types/`
2. Add method in `src/services/ozon/<module>.ts`
3. Create Route Handler in `app/api/<path>/route.ts`
4. Add Zod validation in `src/lib/validators.ts`
5. Write unit test in `tests/unit/services/ozon/`

### Add a new page

1. Create `app/(dashboard)/<feature>/page.tsx` (Server Component)
2. Add loading state: `app/(dashboard)/<feature>/loading.tsx`
3. Add error boundary: `app/(dashboard)/<feature>/error.tsx`
4. Add navigation entry in dashboard layout sidebar

### Apply Apple design system

1. Use `src/components/ui/` primitives (Button, Card, Tile, Input, Table)
2. Tailwind tokens defined in `tailwind.config.ts` map to DESIGN.md
3. Reference colors as `bg-surface-canvas`, `text-primary`, rounded as `rounded-pill`
4. Typography: `font-display` for headings, `font-body` for text

## Useful Commands

```bash
pnpm dev              # Start dev server
pnpm build            # Production build
pnpm lint             # Run ESLint
pnpm format           # Run Prettier
pnpm prisma studio    # Open Prisma database GUI
pnpm prisma migrate   # Run database migrations
```
