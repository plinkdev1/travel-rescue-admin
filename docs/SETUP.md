# 🏗️ B2B Setup — the Admin & Merchant console

The Admin console is where you **operate a tenant**: branding, payments, fees, markets, users/RBAC, the
multi-party payout ledger, monetization and the brand portal. It's a **satellite** of the canonical
`travel-rescue-customer` repo (which owns the Convex backend) — set the backend up there first.

> Full standup order lives in `travel-rescue-customer/docs/SETUP.md`; the rollout cadence is the
> **30/60/90 Launch Playbook** in the `travel-rescue-ecosystem` bundle.

## 0. Prerequisites

- **Node ≥ 20** + **pnpm**.
- A **running backend** — your Convex deployment URL (local `http://127.0.0.1:3210` for eval, or your
  production `https://<deployment>` from `npx convex deploy`).

## 1. Point it at your backend

```bash
cp .env.example .env.local
# edit .env.local:
NEXT_PUBLIC_CONVEX_URL=http://127.0.0.1:3210     # or your production deployment URL
```
No third-party keys go here — those live encrypted in **Admin → Integrations**.

## 2. Run

```bash
pnpm install
pnpm dev          # http://localhost:3000
pnpm build        # production build (deploy to Vercel or any Node host)
```

## 3. What you configure here (the operator's cockpit)

| Tab | You set |
|---|---|
| **White-label** | theme (colours/type/buttons/logos) — paste the JSON from operator-toolkit Theme Studio; restyles every app at runtime |
| **Payments** | the **single active** provider (Lemon Squeezy MoR / Stripe / PayPal) — exactly one |
| **Integrations** | encrypted third-party **keys** (payments, maps, email/push) — server-side only |
| **Markets** | launch cities + service-area **geofences** |
| **Fees & payouts** | the **multi-party splits** + the payout ledger |
| **Monetization** | subscriptions · discount codes · referrals |
| **Brand portal** | sponsored items · brand revenue-share |
| **Users / Roles** | provisioned accounts + least-privilege **RBAC** (`owner` = superadmin) |
| **Reservations / Reviews** | operate the lifecycle; moderate ratings |

## 4. Deploy

Host the Next.js app (Vercel or any Node host). Set `NEXT_PUBLIC_CONVEX_URL` in the host's env to your
production deployment. That's the only env the console needs.

## Guardrails

One active payment provider per tenant · keys in Integrations (never in code) · provisioned accounts +
least-privilege RBAC · the platform never custodies funds (Stripe/PayPal/Lemon Squeezy rails) · privacy by
design (GDPR).
