# Local SEO Suite

AI-powered local SEO platform — GBP optimization, citation management, review responses, and intelligent keyword research.

This is an **MVP build**. The AI Keyword Research Assistant (Section 18 of the spec) is the headline feature and works end-to-end against the Anthropic Claude API. The remaining modules (GBP audit, citations, reviews, rankings, competitors) run against deterministic mock providers so the UI and data model are fully exercised — swap in real APIs (Google Places, BrightLocal, Yelp Fusion, etc.) without touching the UI.

## Quick start

```bash
cd local-seo-suite
cp .env.example .env
# Edit .env and set ANTHROPIC_API_KEY + SESSION_SECRET

npm install
npm run db:push      # apply Prisma schema to SQLite
npm run db:seed      # create demo user + business + reviews + audits

npm run dev
# open http://localhost:3000
# sign in with demo@local.test / demodemo
```

## Stack

- **Next.js 14** (App Router, server components, server actions)
- **TypeScript** + **Tailwind CSS**
- **Prisma** + **SQLite** (swap to Postgres by changing `DATABASE_URL`)
- **Anthropic Claude SDK** (`claude-opus-4-7` for strategy, `claude-haiku-4-5` for review responses)
- Cookie-based sessions backed by the DB (no NextAuth for MVP simplicity)

## What's actually working vs. stubbed

| Module | Status | Notes |
|---|---|---|
| Auth (signup/login/sessions) | Real | bcrypt + DB-backed cookie sessions |
| Multi-business owner support | Real | Top-bar location picker |
| AI Keyword Research | **Real (Claude)** | Generates personalized strategy with reasoning, tiering, content recs |
| AI Keyword Chat | **Real (Claude)** | Conversational follow-ups using business context |
| AI Review Responses | **Real (Claude)** | 3 tone-controlled drafts per review |
| GBP Audit | Mocked | Deterministic per-business mock scores + findings |
| Citation Scan (100+ directories) | Mocked | Tier-1/2/industry directories with NAP variance simulation |
| Rank Tracking | Demo data | Last-measured positions; live grid tracking needs SerpApi |
| Competitors | Demo data | Surface; backlink/content gap needs Ahrefs/SEMrush |
| Reports | UI only | White-label PDFs are Phase-2 |
| Billing | UI only | Stripe wiring is stubbed |

## Project structure

```
app/
  page.tsx                       # public landing
  auth/                          # login, signup, logout
  dashboard/
    page.tsx                     # overview
    keywords/                    # AI keyword research (the headline feature)
    gbp/                         # GBP audit
    reviews/                     # multi-platform review inbox + AI responses
    citations/                   # 100+ directory NAP scan
    rankings/                    # rank tracking
    competitors/                 # competitor analysis
    reports/                     # reporting (Phase 2)
    settings/                    # account + integrations + billing
  api/                           # JSON routes for AI + tracking calls
lib/
  prisma.ts                      # Prisma singleton
  session.ts                     # cookie session helpers
  claude.ts                      # Anthropic client
  keyword-ai.ts                  # keyword strategy + chat
  review-ai.ts                   # owner response generator
  mock-providers.ts              # GBP / citation mocks (swap with real APIs)
  current-business.ts            # resolves the selected business from search params
  utils.ts                       # cn(), formatters, badge colors
components/
  ui.tsx                         # Card, Metric, Badge, ProgressBar, EmptyState
prisma/
  schema.prisma                  # full data model
scripts/
  seed.ts                        # demo data
```

## Replacing mocks with real APIs

When credentials become available:

- **Google Business Profile / Places**: replace `mockGbpAudit` in `app/dashboard/gbp/actions.ts` with a call to the GBP API. Field shapes already match.
- **Citation services (BrightLocal / Yext / Whitespark)**: replace `mockCitationScan` in `app/dashboard/citations/actions.ts`. The `Citation` Prisma model is provider-agnostic.
- **Yelp/Trustpilot reviews**: write a sync job that upserts into `Review`. The inbox UI works against whatever's in the DB.
- **Stripe**: wire `app/dashboard/settings/billing` to checkout sessions and a webhook.

## Demo credentials

- Email: `demo@local.test`
- Password: `demodemo`

The seed business is "Brooklyn Heights Pizza Co." with 5 reviews, 6 tracked keywords with rankings, a completed GBP audit, and ~20 scanned directories.

## Spec coverage

This build delivers Phase 1 (MVP) of the spec:

- ✅ User auth + dashboard
- ✅ GBP audit + optimization suggestions
- ✅ Citation audit (top sources)
- ✅ Review monitoring + AI responses
- ✅ AI Keyword Research Assistant (Section 18) — full end-to-end
- ✅ Basic keyword tracking
- ✅ Simple competitor view
- ⏸ Stripe (UI only)
- ⏸ Email reporting (Phase 2)

Phases 2 and 3 (advanced rank grid, link building, social, mobile app, etc.) need the corresponding API access and product investment.
