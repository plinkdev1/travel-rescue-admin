<div align="center">

# Travel Rescue — Admin & Merchant Console

### Run the entire Travel Rescue ecosystem from one role-gated web console.

Platform operations **and** the brand/merchant portal: KPIs, reservations & money management,
white-label theming, payments configuration, API-key management, geofenced markets, and RBAC.

![Status](https://img.shields.io/badge/status-Phase%204%20%E2%80%94%20live%20console-5B52F0)
![Platform](https://img.shields.io/badge/platform-Next.js%20App%20Router-000000)
![UI](https://img.shields.io/badge/ui-Tailwind%20CSS-38BDF8)
![Backend](https://img.shields.io/badge/backend-Convex%20(shared)-4F46E5)
![Payments](https://img.shields.io/badge/payments-Lemon%20Squeezy%20(MoR)-FFC233)
![RBAC](https://img.shields.io/badge/RBAC-server--enforced-1E8A5F)

</div>

> **Satellite app.** This repo is a client of the **Convex backend owned by
> [`rebound-customer`](https://github.com/plinkdev1/rebound-customer)** (canonical).
> One web app, **role-gated**: `admin` sees everything; `merchant` sees only their brand. Every
> privileged action is enforced **server-side** via the backend's RBAC (`requireActor` + `lib/rbac`).

## What is Travel Rescue?

The **inverse of luggage-storage platforms** — on-demand rental of pre-packed emergency "rescue kit" bags for
travellers who lose access to their belongings. This console is the back office for the whole
multi-tenant, white-label platform. Full product context lives in the canonical repo.

## Screenshots

> Captured from the running console against the **live seeded Convex backend** (real data).

![Overview](./docs/screenshots/01-overview.png)

| Reservations + money actions | Integrations (your API keys) |
|:---:|:---:|
| ![Reservations](./docs/screenshots/02-reservations.png) | ![Integrations](./docs/screenshots/03-integrations.png) |
| **Payments — single active provider** | **Fees & payouts (multi-party splits)** |
| ![Payments](./docs/screenshots/04-payments.png) | ![Fees](./docs/screenshots/05-fees.png) |
| **Providers (spot/agent/driver/servicer)** | **White-label theme editor** |
| ![Providers](./docs/screenshots/06-providers.png) | ![White-label](./docs/screenshots/07-white-label.png) |
| **Markets — countries + geofenced regions** | **Roles & access (RBAC)** |
| ![Markets](./docs/screenshots/08-markets.png) | ![Roles](./docs/screenshots/09-roles.png) |
| **Monetization (discounts · referrals · subs)** | **Audit log** |
| ![Monetization](./docs/screenshots/10-monetization.png) | ![Audit](./docs/screenshots/11-audit.png) |

## Features (live)

- 📊 **Overview KPIs** — reservations, revenue (multi-currency), spots/regions, deposit exposure, active provider.
- 🧾 **Reservations** — table + detail with **refund**, **release deposit**, and **status override** (state-machine checked), full payment ledger.
- 🔑 **Integrations (E6)** — enter your own API keys (payments, maps, email, push, AI). Secrets are **encrypted at rest** and never returned to the browser. No code, no redeploy.
- 💰 **Payments (E5)** — pick the active provider: **Lemon Squeezy (Merchant of Record)** / Stripe / PayPal. **Exactly one active per tenant** — switching disables the others (no duplicate payouts).
- 🪙 **Fees & payouts (E11)** — set the cut for every role (handler / returner / driver legs / storage / servicer / platform / brand) as **% (bps) or flat**, with a live payouts ledger. Backs the multi-party economy in [`ECOSYSTEM-FLOWS.md`](https://github.com/plinkdev1/rebound-customer/blob/main/docs/ECOSYSTEM-FLOWS.md).
- 👥 **Providers (E10)** — directory of **spots / agents / drivers / servicers** with capabilities, ratings and status.
- 🏷️ **Monetization (E5/E11)** — discount codes, referrals & subscriptions (the Lemon Squeezy capability set).
- 🧾 **Audit log** — every privileged action, attributable + timestamped.
- 🌐 **16 languages** — sidebar language picker (persists; Arabic RTL-aware) with localized navigation.
- 🎨 **White-label (E1)** — edit brand tokens (colours, button shape) with a live preview; writes to `tenants.theme`, and the apps reskin at runtime.
- 🌍 **Markets (E8)** — toggle countries on/off and add cities/regions with **polygonal geofences** on demand.
- 🔐 **Roles & access (E4)** — system roles + tenant-defined custom roles with a permission catalogue; enforced server-side on every mutation.

## Tech stack

Next.js App Router · Tailwind CSS (Travel Rescue tokens) · Convex (`convex/react`, shared real-time
backend) · TypeScript. The satellite will consume the published `@rebound/api` for end-to-end
type-safety once it ships (Phase 4 finalise); today it calls the shared deployment by reference.

## Getting started

> **Standing up a tenant (B2B)?** See [`docs/SETUP.md`](docs/SETUP.md) — point the console at your backend,
> then configure white-label, the single payment provider, keys, markets, fees, RBAC. Rollout cadence: the
> **30/60/90 Launch Playbook** in the `rebound-ecosystem` bundle.

```bash
# 1) Start the canonical backend (from the rebound-customer repo):
#    CONVEX_AGENT_MODE=anonymous pnpm --filter @rebound/backend dev   # serves http://127.0.0.1:3210
#    pnpm --filter @rebound/backend seed

# 2) Run the console (this repo):
pnpm install
NEXT_PUBLIC_CONVEX_URL=http://127.0.0.1:3210 pnpm dev   # http://localhost:3000 — e-mailed links point here locally
```

**Signing in.** Staff sign in with an e-mail address and a password or an e-mailed link (Google and
Apple appear when the backend has credentials for them). Access comes from an invitation only: the
first owner is invited from the command line (`npx convex run bootstrap:inviteOwner '{"email":"…"}'`
in `travel-rescue-customer/packages/backend`), and owners invite everyone else from **Users &
access**. What each person sees follows their **permissions**, not role names (`lib/routes.ts`); a
page outside their role says so. The console never tells the backend who is using it — the backend
works that out from the session on every call and checks the permission again.

## Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Run the console (Next dev server) |
| `pnpm build` | Production build |
| `pnpm typecheck` | `tsc --noEmit` |
| `pnpm release` | Build a versioned source ZIP into `releases/` |

## License

Proprietary — © 2026. No third-party trademarks or third-party brand IP are used.

## 🎥 Walkthrough

A screen recording of the main flows is committed at
[`docs/videos/admin-walkthrough.webm`](docs/videos/admin-walkthrough.webm) (2.8M). GitHub shows a **View raw**
download for `.webm` files — click through to download and play. _(Optional: host it on YouTube/Loom and paste the
link in the table below for an inline player.)_

| Demo | What it shows | Hosted |
|---|---|---|
| **Admin & Merchant console** | Sign in → **Nodes & trust** → **Catalogue & pricing** → **Custody audit** → **Protection claims** → **Deployment & features** (shape A/B/C + flags) | _(add link)_ |

## 📄 Ownership & license

Proprietary software. Intellectual property is **retained by [Developer]**; **[Client]** holds a
**perpetual license** to run, modify, and deploy it (see [`LICENSE`](LICENSE)). Your deployment, data,
keys, and branding are yours. The builder's involvement ends at handover; ongoing support is a separate,
optional contract. Full statement: [`docs/OWNERSHIP.md`](docs/OWNERSHIP.md).

## Status & roadmap

**operator console — feature-complete PoC** (v0.14.1). Part of the Travel Rescue ecosystem — the full, canonical status register (what's shipped ecosystem-wide and the standards/hardening backlog) lives in **`rebound-customer/ROADMAP.md`**.

- **Shipped here:** reservations, fees & payouts, payments-provider selector, integrations/keys, white-label editor, markets, RBAC, audit, and the v2 consoles (nodes, catalogue, custody audit, protection claims, deployment).
- **Ahead (tracked centrally):** real auth, real payment capture, native mobile builds, and the trust/safety/compliance + testing/docs hardening backlog.
