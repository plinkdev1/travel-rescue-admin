/**
 * Every page of the console, with the permission the backend requires for what
 * that page reads. One list drives three things: the sidebar (what is offered),
 * the guard in front of every page (what opens), and where someone lands.
 *
 * Access follows permissions, never role names: a custom role that holds
 * `reviews:moderate` sees Reviews, whatever it is called. The list only shapes
 * the console — the backend checks every call again (docs/API-ACCESS.md in the
 * main repository lists the permission of every function).
 */
import type { Catalogue } from "./locale";
import type { IconName } from "@/components/ui";

export type ConsoleRoute = {
  href: string;
  /** Translation key of the label. */
  label: keyof Catalogue;
  icon: IconName;
  /** The permission the page's main data needs. */
  permission: string;
  group: "operations" | "catalogue" | "money" | "people" | "platform";
};

export const ROUTES: ConsoleRoute[] = [
  { href: "/", label: "aOverview", icon: "grid", permission: "analytics:read", group: "operations" },
  { href: "/reservations", label: "aReservations", icon: "receipt", permission: "reservations:read_all", group: "operations" },
  { href: "/nodes", label: "aNodes", icon: "node", permission: "spots:manage", group: "operations" },
  { href: "/custody", label: "aCustody", icon: "seal", permission: "audit:read", group: "operations" },
  { href: "/protection", label: "aProtection", icon: "umbrella", permission: "payouts:manage", group: "operations" },
  { href: "/reviews", label: "aReviews", icon: "star", permission: "reviews:moderate", group: "operations" },

  { href: "/catalogue", label: "aCatalogue", icon: "layers", permission: "catalogue:manage", group: "catalogue" },
  { href: "/catalogue-manage", label: "aCatalogueManage", icon: "layers", permission: "tiers:manage", group: "catalogue" },
  { href: "/brand", label: "aBrand", icon: "spark", permission: "brand:portal", group: "catalogue" },

  { href: "/payments", label: "aPayments", icon: "card", permission: "payments:config", group: "money" },
  { href: "/fees", label: "aFees", icon: "coins", permission: "fees:config", group: "money" },
  { href: "/monetization", label: "aMonetization", icon: "tag", permission: "payments:config", group: "money" },

  { href: "/users", label: "aUsers", icon: "users", permission: "users:manage", group: "people" },
  { href: "/providers", label: "aProviders", icon: "users", permission: "users:manage", group: "people" },
  { href: "/roles", label: "aRoles", icon: "shield", permission: "roles:manage", group: "people" },

  { href: "/markets", label: "aMarkets", icon: "globe", permission: "regions:manage", group: "platform" },
  { href: "/white-label", label: "aWhiteLabel", icon: "palette", permission: "theme:manage", group: "platform" },
  { href: "/deployment", label: "aDeployment", icon: "sliders", permission: "theme:manage", group: "platform" },
  { href: "/integrations", label: "aIntegrations", icon: "key", permission: "integrations:manage", group: "platform" },
  { href: "/audit", label: "aAudit", icon: "history", permission: "audit:read", group: "platform" },
];

/** Pages every signed-in console user has, whatever their permissions. */
export const ACCOUNT_PATH = "/account";

/** The route a path belongs to (`/reservations/…` → Reservations), or null for a path that is not a console page. */
export function routeFor(pathname: string): ConsoleRoute | null {
  if (pathname === "/") return ROUTES[0];
  return ROUTES.find((route) => route.href !== "/" && (pathname === route.href || pathname.startsWith(route.href + "/"))) ?? null;
}

/** The pages this account may open, in sidebar order. */
export function allowedRoutes(permissions: readonly string[]): ConsoleRoute[] {
  const all = permissions.includes("*");
  return ROUTES.filter((route) => all || permissions.includes(route.permission));
}

/** An in-console path (`/users`), or null for anything else (a full URL, `//host`, a sign-in page). */
export function safePath(value: unknown): string | null {
  if (typeof value !== "string" || value.length > 300) return null;
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return null;
  if (value.startsWith("/signin") || value.startsWith("/auth/")) return null;
  return value;
}
