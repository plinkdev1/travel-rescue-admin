"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useAuthActions } from "@convex-dev/auth/react";
import { useConsole } from "@/lib/console";
import { useT } from "@/lib/i18n";
import { ACCOUNT_PATH, allowedRoutes, type ConsoleRoute } from "@/lib/routes";
import { Icon } from "./ui";

const GROUPS: ConsoleRoute["group"][] = ["operations", "catalogue", "money", "people", "platform"];

/**
 * The console's navigation. It offers exactly the pages the signed-in account's
 * permissions open (lib/routes.ts) — the same list the gate uses to guard them.
 */
export function Sidebar() {
  const pathname = usePathname();
  const { me } = useConsole();
  const { signOut } = useAuthActions();
  const { t: tr, locale, setLocale, locales } = useT();
  const [leaving, setLeaving] = useState(false);
  const routes = allowedRoutes(me.permissions);

  const leave = async () => {
    if (leaving) return;
    setLeaving(true);
    try {
      await signOut(); // the gate then goes to the sign-in page
    } finally {
      setLeaving(false);
    }
  };

  const item = (route: ConsoleRoute) => {
    const active = route.href === "/" ? pathname === "/" : pathname === route.href || pathname.startsWith(route.href + "/");
    return (
      <Link
        key={route.href}
        href={route.href}
        aria-current={active ? "page" : undefined}
        className={`mb-0.5 flex items-center gap-3 rounded-tile px-3 py-2 text-[15px] font-semibold transition ${
          active ? "bg-lavender text-brand" : "text-subtle hover:bg-canvas hover:text-ink"
        }`}
      >
        <Icon name={route.icon} size={19} />
        {tr(route.label)}
      </Link>
    );
  };

  return (
    <aside className="sticky top-0 flex h-screen w-64 shrink-0 flex-col border-r border-line bg-white">
      <div className="flex items-center gap-2.5 px-6 py-5">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-pill bg-brand text-white">
          <Icon name="bag" size={20} />
        </div>
        <div className="min-w-0">
          <p className="truncate text-lg font-extrabold leading-tight tracking-tight text-ink">{me.tenant?.name ?? ""}</p>
          <p className="text-xs text-subtle">{tr("co_console")}</p>
        </div>
      </div>

      <nav aria-label={tr("co_console")} className="flex-1 overflow-y-auto px-3 pb-3">
        {GROUPS.map((group) => {
          const inGroup = routes.filter((route) => route.group === group);
          if (inGroup.length === 0) return null;
          return (
            <div key={group} className="mb-3">
              <p className="px-3 pb-1 pt-2 text-[11px] font-bold uppercase tracking-wider text-subtle">{tr(`co_group_${group}`)}</p>
              {inGroup.map(item)}
            </div>
          );
        })}
      </nav>

      <div className="border-t border-line p-4">
        <select
          value={locale}
          onChange={(e) => setLocale(e.target.value)}
          className="mb-3 w-full rounded-tile border border-line bg-canvas px-2 py-2 text-sm font-semibold text-ink"
          aria-label={tr("language")}
        >
          {locales.map((l) => (
            <option key={l.code} value={l.code}>
              {l.name} · {l.english}
            </option>
          ))}
        </select>
        <div className="flex items-center gap-2">
          <Link
            href={ACCOUNT_PATH}
            aria-current={pathname === ACCOUNT_PATH ? "page" : undefined}
            className={`flex min-w-0 flex-1 items-center gap-3 rounded-tile p-1.5 transition ${pathname === ACCOUNT_PATH ? "bg-lavender" : "hover:bg-canvas"}`}
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-pill bg-lavender text-sm font-bold text-plum">
              {(me.name ?? me.email ?? "?").slice(0, 1).toUpperCase()}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-bold text-ink">{me.name ?? me.email ?? ""}</span>
              <span className="block truncate text-xs text-subtle">{me.isDemo ? tr("ac_demoBadge") : tr("co_account")}</span>
            </span>
          </Link>
          <button
            type="button"
            onClick={leave}
            disabled={leaving}
            title={tr("co_signOut")}
            aria-label={tr("co_signOut")}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-pill text-subtle transition hover:bg-canvas hover:text-ink disabled:opacity-50"
          >
            <Icon name="logout" size={18} />
          </button>
        </div>
      </div>
    </aside>
  );
}
