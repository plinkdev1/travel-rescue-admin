# Changelog

All notable changes to **Rebound — Admin & Merchant**. Format follows
[Keep a Changelog](https://keepachangelog.com/); versioning is [SemVer](https://semver.org/).

## [0.1.0] — 2026-06-13

First live console (Phase 4) against the canonical Convex backend.

### Added
- **Next.js App Router** console (Tailwind, Rebound tokens) with a role-gated sidebar; demo-mode
  sign-in resolves the seeded `admin` user (RBAC behind every action is real).
- **Overview** — KPIs (reservations, multi-currency revenue, spots/regions, deposits held) + status breakdown + active provider.
- **Reservations** — table + detail with refund, deposit release, and state-machine-checked status override; payment ledger.
- **Integrations (E6)** — per-service API-key editor; secrets encrypted at rest, never returned to the client.
- **Payments (E5)** — single-active-provider selector (Lemon Squeezy MoR / Stripe / PayPal) with capability chips + active config.
- **White-label (E1)** — brand-token editor with a live preview; writes `tenants.theme`.
- **Markets (E8)** — country toggles + add; region active toggles + add region with a polygonal geofence.
- **Roles & access (E4)** — system roles + custom-role builder over the permission catalogue.
- Showcase README with screenshots captured from the live backend; release ZIP workflow.

### Notes
- Consumes the shared backend by function reference; the published `@rebound/api` typed client is a Phase-4 finalisation step.
