# Changelog

All notable changes to **Travel Rescue — Admin & Merchant**. Format follows
[Keep a Changelog](https://keepachangelog.com/); versioning is [SemVer](https://semver.org/).

## [0.14.4] — 2026-11-20

Security — **Next.js 15.5.19 → 15.5.29**, clearing 3 critical and 4 high advisories in the framework, plus patched transitive packages (`postcss`, `nanoid`, `browserslist`, `source-map-js`, `sharp`, `postcss-selector-parser`) through version-scoped pnpm overrides. `pnpm audit`: 16 critical/high → **0 advisories**. Also stops tracking the generated `tsconfig.tsbuildinfo`. Typecheck and production build verified.

## [0.14.0] — 2026-06-15

Licensing & ownership: proprietary **LICENSE** (vendor-retained IP + perpetual client license), **docs/OWNERSHIP.md** handover statement, and a README “Ownership & license” section. Placeholders ([Developer]/[Client]) to fill at handover.

## [0.13.0] — 2026-06-15

Revision v2 — Phase R11: walkthrough video (`docs/videos/admin-walkthrough.webm`) + README section.

## [0.12.0] — 2026-06-15

Revision v2 — Phase R10: admin console v2 (nodes / catalogue / custody / protection / deployment).

### Added
- **Nodes & trust** (`/nodes`) — node CRUD with the trust invariant enforced (sealed-only nodes can't take
  opening roles), promote/demote trust tier, pause/activate, and the idempotent **spots→nodes migrate**.
- **Catalogue & pricing** (`/catalogue`) — kit SKUs table + a per-component **rent / buyout / deposit / replacement**
  editor (saves through `pricing.setComponentPricing`).
- **Custody audit** (`/custody`) — the tamper-evident seal trail: every hop, handler, node trust tier, and seal
  integrity.
- **Protection claims** (`/protection`) — adjudicate Kit Protection (approve → capped wallet payout / deny),
  surfaced as the discretionary guarantee it is (never insurance).
- **Deployment** (`/deployment`) — flip deployment shape A/B/C and feature flags with no code change; the
  protection-never-insurance invariant is shown locked off.
- Sidebar nav entries + icons (`node`/`seal`/`sliders`/`umbrella`/`layers`) + i18n keys. Typecheck + `next build`
  clean (22 routes).

## [0.11.2] — 2026-06-14

Phase H — dependency security pass.

### Changed
- Bumped Next.js to 15.5.19 + postcss/esbuild pnpm overrides. **0 advisories**; production build clean (all routes prerendered).

## [0.11.1] — 2026-06-14

Phase H — B2B setup guide.

### Added
- **`docs/SETUP.md`** — operator-console standup guide (point at backend → white-label, single payment
  provider, keys, markets, fees, RBAC, deploy), plus **`.env.example`** (`NEXT_PUBLIC_CONVEX_URL` only —
  keys live in Admin → Integrations). Linked from the README.

## [0.11.0] — 2026-06-14

De-brand to Travel Rescue + competitor-brand sweep.

### Changed
- Renamed the console to **Travel Rescue** across strings, the 16-locale catalogue and README; swept all
  third-party/competitor brand names to generic descriptors; demo staff emails → `@travelrescue.app`.
  (Screenshots refresh in a follow-up pass.)

## [0.10.0] — 2026-06-14

Reviews moderation.

### Added
- A **Reviews** page (RBAC `reviews:moderate`): every rating across spots / drivers / servicers with
  **Hide / Restore** — hidden reviews never show to customers. Backed by `admin.listReviews` /
  `admin.moderateReview`. Sidebar nav (`aReviews`) + a star icon.

## [0.9.0] — 2026-06-14

Merchant/brand portal + permission-scoped console.

### Added
- A **Brand portal** page for the merchant persona: sponsored analytics (placements, tiers featured,
  revenue share), owned brands, and contributed catalogue items — backed by `admin.brandPortal`.
- The **sidebar is now permission-scoped**: each nav item declares the permission it needs and is hidden
  when the signed-in actor lacks it (a merchant sees only Brand portal). Uses the `permissions` hint from
  `auth.currentUser`; the server still enforces every action. `aBrand` i18n key.

## [0.8.0] — 2026-06-14

Users & access — account provisioning (no self-signup).

### Added
- A **Users & access** page: lists every account (name / email / roles, demo flag) and a **Create account**
  form (name, email, role multi-select incl. the new **owner** superadmin role). Backed by
  `admin.listUsers` / `admin.createUser` (RBAC `users:manage`) — only owners/admins can provision accounts;
  there is no self-signup anywhere. Sidebar nav + `aUsers` i18n key.

## [0.7.0] — 2026-06-13

Real session sign-in for the console (Convex Auth groundfloor).

### Added
- The console is now **session-gated**: a branded sign-in screen (`Continue as demo admin` or staff email
  via `auth.signInStaff`) issues a real bearer session; `ActorGate` resolves the actor from
  `auth.currentUser` (token persisted in `localStorage`) and requires a privileged role (admin/merchant) —
  RBAC still enforces every function server-side. **Sign out** from the sidebar invalidates the session.
- Replaces the demo-actor shortcut, so RBAC is tied to an actual signed-in actor. New `00-signin` screenshot.

## [0.6.0] — 2026-06-13

Multi-party payout ledger + manual settle (E11).

### Added
- Reservation detail now shows the **Provider payouts** ledger — handler / returner / storage / delivery /
  pickup / servicer with payee name, amount and status (`payouts.listForReservation`) — and a **"Settle
  parties"** action (`payouts.settle`, enabled for returned/completed/disputed orders) that splits the
  rental across the static parties via the fee engine. Completes the E11 loop in the console.

## [0.5.0] — 2026-06-13

Deposit lifecycle in the reservation detail (E5).

### Added
- Reservation detail now shows the **deposit lifecycle**: active-provider + test/live + MoR badges, the
  deposit state (held / captured / released), and **Capture deposit** alongside Release / Refund. All three
  route through the tenant's single active provider via the backend adapter (`payments.lifecycle`,
  `payments.captureDeposit`); double-settling a deposit is blocked.

## [0.4.0] — 2026-06-13

Monetization + Audit log.

### Added
- **Monetization** page — discount codes, referrals and subscriptions (Lemon Squeezy capabilities),
  with the provider's subscription/discount/referral flags.
- **Audit log** page — every privileged action (refunds, provider switches, integration/key edits,
  region toggles, role saves…), attributable + timestamped. Backed by `admin.listMonetization` /
  `admin.listAuditLogs`.

## [0.3.0] — 2026-06-13

Internationalization — 16 languages.

### Added
- Vendored `@rebound/i18n` (16 locales) + an `I18nProvider` and `useT()`; a **language picker in the
  sidebar** (persists to localStorage, flips `dir` for Arabic RTL) and localized navigation.

## [0.2.0] — 2026-06-13

Multi-party economy controls (E10/E11).

### Added
- **Fees & payouts** page — edit every role's cut (handler / returner / driver delivery + pickup /
  storage / servicer / platform commission / brand share) as bps or flat, with a live payouts ledger
  + totals by role.
- **Providers** page — directory of spots / agents / drivers / servicers with capabilities, ratings, status.
- Two new sidebar sections + icons; 9 screenshots refreshed from the live backend.

## [0.1.0] — 2026-06-13

First live console (Phase 4) against the canonical Convex backend.

### Added
- **Next.js App Router** console (Tailwind, Travel Rescue tokens) with a role-gated sidebar; demo-mode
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
