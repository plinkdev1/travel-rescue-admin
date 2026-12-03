"use client";

/**
 * The door to the console. Every page under `app/(console)` is rendered inside
 * it, and only for a signed-in account that may open that page:
 *
 *  - while the stored session is being read: a spinner;
 *  - signed out: the sign-in page (coming back to the page that was asked for);
 *  - signed in without any console permission: an explanation, any invitation
 *    waiting for the address, and a way to switch accounts;
 *  - signed in, but the page needs a permission the account lacks: a page that
 *    says so and offers the first page the account does have;
 *  - otherwise: the console frame (sidebar + page), with the account available
 *    through `useConsole()`.
 *
 * This shapes what the console shows. It is not the protection: the backend
 * decides every call from the session, whatever the console displays.
 */
import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuthActions } from "@convex-dev/auth/react";
import { useSession, type Me } from "@/lib/auth";
import { ConsoleProvider } from "@/lib/console";
import { useT } from "@/lib/i18n";
import { rememberNext } from "@/lib/nav";
import { ACCOUNT_PATH, allowedRoutes, routeFor } from "@/lib/routes";
import { AuthCard, FullPageSpinner } from "./auth";
import { Invitations } from "./Invitations";
import { Sidebar } from "./Sidebar";
import { Button, Icon, Notice } from "./ui";

/** Signed in, but this account has no role in the console. */
function NoAccess({ me }: { me: Me }) {
  const { t: tr } = useT();
  const { signOut } = useAuthActions();
  const [leaving, setLeaving] = useState(false);
  const switchAccount = async () => {
    setLeaving(true);
    try {
      await signOut(); // the gate then goes to the sign-in page
    } finally {
      setLeaving(false);
    }
  };
  return (
    <AuthCard brand={me.tenant?.name} title={tr("co_noAccessTitle")}>
      <Notice tone="info">{tr("co_noAccessBody", { email: me.email ?? me.name ?? "" })}</Notice>
      {me.pendingInvitations > 0 ? <p className="text-sm text-subtle">{tr("wk_noAccessInvited")}</p> : null}
      <Invitations />
      <Button variant="secondary" full onClick={switchAccount} loading={leaving}>
        {tr("wk_otherAccount")}
      </Button>
    </AuthCard>
  );
}

/** A page that exists, but is not part of this account's role. */
function Forbidden({ page, home }: { page: string; home: { href: string; label: string } }) {
  const { t: tr } = useT();
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center gap-3 p-8 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-pill bg-lavender text-plum">
        <Icon name="lock" size={26} />
      </span>
      <h1 className="text-xl font-extrabold text-ink">{tr("co_forbiddenTitle")}</h1>
      <p className="max-w-md text-sm text-subtle">{tr("co_forbiddenBody", { page })}</p>
      <Link href={home.href} className="mt-2 inline-flex h-11 items-center rounded-pill bg-brand-cta px-5 text-[15px] font-bold text-white hover:bg-brand-pressed">
        {tr("co_goTo", { page: home.label })}
      </Link>
    </div>
  );
}

export function ConsoleGate({ children }: { children: React.ReactNode }) {
  const session = useSession();
  const pathname = usePathname();
  const router = useRouter();
  const { t: tr } = useT();
  // Someone who opens a link while signed out comes back to it after signing in.
  // Someone who signed out from inside the console does not: they chose to leave.
  const wasSignedIn = useRef(false);
  if (session.status === "signedIn") wasSignedIn.current = true;

  const signedOut = session.status === "signedOut";
  const me = session.user;
  const allowed = me === null ? [] : allowedRoutes(me.permissions);
  const route = routeFor(pathname);
  const lacksThisPage = me !== null && route !== null && !allowed.includes(route) && pathname !== ACCOUNT_PATH;
  // The first page is the overview; someone whose role does not include it starts on their own first page.
  const redirectHome = lacksThisPage && pathname === "/" && allowed.length > 0 ? allowed[0].href : null;

  useEffect(() => {
    if (signedOut) {
      if (!wasSignedIn.current) rememberNext(pathname);
      router.replace("/signin");
    } else if (redirectHome !== null) {
      router.replace(redirectHome);
    }
  }, [signedOut, redirectHome, pathname, router]);

  if (session.status !== "signedIn" || redirectHome !== null) return <FullPageSpinner />;
  if (allowed.length === 0) return <NoAccess me={session.user} />;
  return (
    <ConsoleProvider value={session.user}>
      <div className="flex min-h-screen">
        <Sidebar />
        <main className="min-w-0 flex-1">
          {lacksThisPage ? <Forbidden page={tr(route!.label)} home={{ href: allowed[0].href, label: tr(allowed[0].label) }} /> : children}
        </main>
      </div>
    </ConsoleProvider>
  );
}
