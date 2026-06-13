"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useActor } from "@/app/providers";
import { Icon, type IconName, Badge } from "./ui";

const NAV: { href: string; label: string; icon: IconName }[] = [
  { href: "/", label: "Overview", icon: "grid" },
  { href: "/reservations", label: "Reservations", icon: "receipt" },
  { href: "/integrations", label: "Integrations", icon: "key" },
  { href: "/payments", label: "Payments", icon: "card" },
  { href: "/fees", label: "Fees & payouts", icon: "coins" },
  { href: "/providers", label: "Providers", icon: "users" },
  { href: "/white-label", label: "White-label", icon: "palette" },
  { href: "/markets", label: "Markets", icon: "globe" },
  { href: "/roles", label: "Roles & access", icon: "shield" },
];

export function Sidebar() {
  const pathname = usePathname();
  const { adminName, loading } = useActor();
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
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-line p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-pill bg-lavender text-sm font-bold text-plum">
            {(adminName ?? "A").slice(0, 1)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-ink">{loading ? "…" : adminName ?? "Admin"}</p>
            <p className="text-xs text-subtle">Signed in</p>
          </div>
          <Badge tone="plum">Demo</Badge>
        </div>
      </div>
    </aside>
  );
}
