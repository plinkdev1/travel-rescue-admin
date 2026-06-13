<div align="center">

# Rebound — Admin & Merchant Console

### Run the entire Rebound ecosystem from one role-gated web console.

Platform operations **and** the brand/merchant portal: KPIs, reservations & money management,
catalogue, white-label theming, payments configuration, API-key management, geofenced
markets, RBAC, guided-tour authoring, and merchant analytics.

![Status](https://img.shields.io/badge/status-Phase%204%20(planned)-6E7079)
![Platform](https://img.shields.io/badge/platform-Next.js%20App%20Router-000000)
![UI](https://img.shields.io/badge/ui-Tailwind%20%2B%20shadcn%2Fui-38BDF8)
![Backend](https://img.shields.io/badge/backend-Convex%20(shared)-4F46E5)
![Payments](https://img.shields.io/badge/payments-Lemon%20Squeezy%20(MoR)-FFC233)

</div>

> **Satellite app.** This repo is a type-safe client of the **Convex backend owned by
> [`travel-rescue-customer`](https://github.com/plinkdev1/travel-rescue-customer)** (canonical).
> It consumes the published `@rebound/api` + `@rebound/ui`. One web app, **role-gated**:
> `admin` sees everything; `merchant` sees only their brand.

## What is Rebound?

The **inverse of Bounce** — on-demand rental of pre-packed emergency "rescue kit" bags. This
console is the back office for the whole multi-tenant, white-label platform. See the canonical
repo for full product context.

## The ecosystem

| App | Persona | Platform | Repo |
|-----|---------|----------|------|
| Customer | Traveller in need | Expo | `travel-rescue-customer` *(canonical — owns Convex)* |
| Partner | Spot staff / agents | Expo | `travel-rescue-partner` |
| **Admin + Merchant** | **Ops + brand partners** | **Next.js** | **this repo** |

## Planned features

**Admin**
- 📊 **Overview KPIs** — active reservations, GMV, deposit exposure, tier utilisation, ratings
- 🧾 **Reservations** — searchable table + detail: refund, capture/release deposit, override status, open dispute
- 🏪 **CRUD** — spots, tiers, catalogue (items/variations/sponsored flags), brands
- 🌍 **Markets** — add countries (on/off toggles) + cities/regions with **polygonal geofences** on demand
- 🔑 **Integrations** — enter all third-party API keys (payments, maps, email, push, AI) — no code edits
- 💰 **Payments** — select the active provider (**Lemon Squeezy MoR** / Stripe / PayPal, mutually exclusive); subscriptions, discount codes, referrals
- 🎨 **White-label editor** — colours, type, button shape, logo/icon/splash/favicon per tenant
- 🧭 **Guided-tour authoring** + onboarding content · 📝 reviews moderation · 💸 payouts · 🧮 audit logs
- 🔐 **Full RBAC** — system + custom roles, enforced server-side

**Merchant portal** (brand role)
- Brand profile & partnership terms · catalogue contribution (items/variations/stock) · tier placement · **sponsored-item analytics** · payout statements

## Tech stack

Next.js App Router · Tailwind CSS + shadcn/ui · Convex (shared, real-time) ·
`@rebound/api` (typed client) · `@rebound/ui` (shared design tokens) · Recharts (analytics).

## Status

⏳ **Phase 4** in the [ecosystem roadmap](https://github.com/plinkdev1/travel-rescue-customer/blob/main/ROADMAP.md).
Built after the customer app + shared backend, once `@rebound/api` is published.
UI screenshots will be added here per release.

## License

Proprietary — © 2026. No third-party trademarks or Bounce IP are used.
