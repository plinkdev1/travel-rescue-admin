"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useActor } from "@/app/providers";
import { useT } from "@/lib/i18n";
import { Icon, type IconName } from "./ui";

const NAV: { href: string; tkey: string; icon: IconName }[] = [
  { href: "/", tkey: "aOverview", icon: "grid" },
  { href: "/reservations", tkey: "aReservations", icon: "receipt" },
  { href: "/integrations", tkey: "aIntegrations", icon: "key" },
  { href: "/payments", tkey: "aPayments", icon: "card" },
  { href: "/fees", tkey: "aFees", icon: "coins" },
  { href: "/monetization", tkey: "aMonetization", icon: "tag" },
  { href: "/providers", tkey: "aProviders", icon: "users" },
  { href: "/white-label", tkey: "aWhiteLabel", icon: "palette" },
  { href: "/markets", tkey: "aMarkets", icon: "globe" },
  { href: "/users", tkey: "aUsers", icon: "users" },
  { href: "/roles", tkey: "aRoles", icon: "shield" },
  { href: "/audit", tkey: "aAudit", icon: "history" },
];

export function Sidebar() {
  const pathname = usePathname();
  const { adminName, loading, signOut } = useActor();
  const { t: tr, locale, setLocale, locales } = useT();
  return (
    <aside className="flex w-64 shrink-0 flex-col border-r border-line bg-white">
      <div className="flex items-center gap-2.5 px-6 py-6">
        <div className="flex h-9 w-9 items-center justify-center rounded-pill bg-brand text-white">
          <Icon name="bag" size={20} />
        </div>
        <div>
          <p className="text-lg font-extrabold leading-none tracking-tight text-ink">Rebound</p>
          <p className="text-xs text-subtle">Admin & Merchant</p>
        </div>
      </div>

      <nav className="flex-1 px-3">
        {NAV.map((item) => {
          const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`mb-1 flex items-center gap-3 rounded-tile px-3 py-2.5 text-[15px] font-semibold transition ${
                active ? "bg-lavender text-brand" : "text-subtle hover:bg-canvas hover:text-ink"
              }`}
            >
              <Icon name={item.icon} size={20} />
              {tr(item.tkey as never)}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-line p-4">
        <select
          value={locale}
          onChange={(e) => setLocale(e.target.value)}
          className="mb-3 w-full rounded-tile border border-line bg-canvas px-2 py-2 text-sm font-semibold text-ink"
          aria-label="Language"
        >
          {locales.map((l) => (
            <option key={l.code} value={l.code}>
              {l.name} · {l.english}
            </option>
          ))}
        </select>
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-pill bg-lavender text-sm font-bold text-plum">
            {(adminName ?? "A").slice(0, 1)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-ink">{loading ? "…" : adminName ?? "Admin"}</p>
            <p className="text-xs text-subtle">Signed in</p>
          </div>
          <button
            onClick={signOut}
            title="Sign out"
            className="flex h-8 w-8 items-center justify-center rounded-pill text-subtle transition hover:bg-canvas hover:text-ink"
            aria-label="Sign out"
          >
            <Icon name="logout" size={18} />
          </button>
        </div>
      </div>
    </aside>
  );
}
