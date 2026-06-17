# PackScan AI — Full-Stack SaaS Frontend

A complete Next.js 14 SaaS application for AI-powered product data extraction from images.

## Stack

- **Framework**: Next.js 14 (App Router)
- **Auth**: NextAuth v5 (Google + GitHub OAuth)
- **Database**: PostgreSQL via Prisma ORM
- **AI**: Anthropic Claude (claude-opus-4-5 vision)
- **Payments**: Stripe (subscriptions + webhooks)
- **Styling**: Tailwind CSS
- **Deployment**: Vercel + Supabase/Neon

## Project structure

```
src/
├── app/
│   ├── (dashboard)/         # Protected dashboard pages
│   │   ├── scan/            # Core upload + extract page
│   │   ├── history/         # Scan history + export
│   │   └── billing/         # Plans + Stripe portal
│   ├── api/
│   │   ├── auth/            # NextAuth handler
│   │   ├── scan/            # Extraction endpoint
│   │   ├── scans/           # History endpoint
│   │   └── billing/         # Stripe checkout, portal, webhook
│   └── login/               # Auth page
├── components/
│   ├── layout/Sidebar.tsx
│   ├── scan/ScanClient.tsx  # Dropzone + field selector + result viewer
│   └── billing/BillingClient.tsx
├── lib/
│   ├── auth.ts              # NextAuth config
│   ├── prisma.ts            # Prisma singleton
│   └── stripe.ts            # Stripe client + PLANS config
└── types/index.ts
```

## Quick start

### 1. Install dependencies
```bash
npm install
```

### 2. Environment variables
```bash
cp .env.example .env
# Fill in all values — see .env.example for details
```

### 3. Database setup
```bash
npx prisma migrate dev --name init
npx prisma generate
```

### 4. Run locally
```bash
npm run dev
```

### 5. Stripe webhook (local dev)
```bash
stripe listen --forward-to localhost:3000/api/billing/webhook
```

## Deployment (Vercel + Supabase)

1. Push to GitHub
2. Import into Vercel — it auto-detects Next.js
3. Add all env vars in Vercel dashboard
4. Create Supabase project → copy DATABASE_URL
5. Run `npx prisma migrate deploy` from CI or Vercel build command
6. Add Stripe webhook endpoint → `https://yourdomain.com/api/billing/webhook`

## Stripe setup

1. Create products for STARTER, PRO, ENTERPRISE in Stripe dashboard
2. Copy price IDs to `.env`:
   - `STRIPE_PRICE_STARTER`
   - `STRIPE_PRICE_PRO`
   - `STRIPE_PRICE_ENTERPRISE`

## Adding more OAuth providers

In `src/lib/auth.ts`, add any NextAuth v5 provider:
```ts
import Twitter from "next-auth/providers/twitter";
// ...
providers: [Google(...), GitHub(...), Twitter(...)],
```

## Human-in-the-loop review (premium tier)

To add manual review, extend the `Scan` model with a `reviewStatus` field and create a `/review` dashboard page that renders scans with `confidence < 0.75` for a human operator to correct before delivery.
