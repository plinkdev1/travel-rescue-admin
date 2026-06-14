"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { ConvexProvider, useMutation, useQuery } from "convex/react";
import { convex } from "@/lib/convex";
import { api } from "@/lib/api";
import { I18nProvider } from "@/lib/i18n";
import { Card, Button, Icon, Spinner } from "@/components/ui";

const TOKEN_KEY = "rebound-admin-session";
// Console personas — RBAC still guards every function server-side, this just
// gates entry to the console UI.
const PRIVILEGED = ["admin", "merchant"];

type Actor = {
  actorUserId?: string;
  adminName?: string;
  roles?: string[];
  permissions?: string[];
  loading: boolean;
  signOut: () => void;
};
const ActorContext = createContext<Actor>({ loading: true, signOut: () => {} });
export const useActor = () => useContext(ActorContext);

function AdminSignIn({ onToken, notice }: { onToken: (t: string) => void; notice?: string }) {
  const providers = useQuery(api.auth.providers, {});
  const signInDemo = useMutation(api.auth.signInDemo);
  const signInStaff = useMutation(api.auth.signInStaff);
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const demo = async () => {
    setBusy(true);
    try {
      const out = await signInDemo({ role: "admin" });
      onToken(out.token);
    } finally {
      setBusy(false);
    }
  };
  const staff = async () => {
    if (!email.includes("@")) return;
    setBusy(true);
    setError(null);
    try {
      const out = await signInStaff({ email: email.trim() });
      onToken(out.token);
    } catch {
      setError("No staff account for that email.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas p-6">
      <Card className="w-full max-w-sm p-8">
        <div className="mb-6 flex flex-col items-center gap-2 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-pill bg-brand text-white">
            <Icon name="bag" size={24} />
          </div>
          <h1 className="text-xl font-extrabold text-ink">{providers?.brandName ?? "Travel Rescue"} Admin</h1>
          <p className="text-sm text-subtle">Sign in to manage your tenant.</p>
        </div>

        {notice ? (
          <div className="mb-4 rounded-tile bg-danger-bg px-3 py-2 text-sm font-semibold text-danger">{notice}</div>
        ) : null}

        <div className="[&>button]:w-full">
          <Button onClick={demo} disabled={busy}>
            Continue as demo admin
          </Button>
        </div>

        <div className="my-4 flex items-center gap-3 text-xs text-subtle">
          <div className="h-px flex-1 bg-line" /> or staff email <div className="h-px flex-1 bg-line" />
        </div>

        <input
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && staff()}
          placeholder="demo.admin@travelrescue.app"
          autoCapitalize="none"
          className="mb-2 w-full rounded-tile border border-line bg-canvas px-3 py-2.5 text-sm text-ink outline-none focus:border-brand"
        />
        {error ? <p className="mb-2 text-xs font-semibold text-danger">{error}</p> : null}
        <div className="[&>button]:w-full">
          <Button onClick={staff} disabled={busy} variant="secondary">
            Continue with email
          </Button>
        </div>
        <p className="mt-4 text-center text-xs text-subtle">
          Demo staff: demo.admin@travelrescue.app · demo.merchant@travelrescue.app
        </p>
      </Card>
    </div>
  );
}

function ActorGate({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setToken(localStorage.getItem(TOKEN_KEY));
    setReady(true);
  }, []);

  const me = useQuery(api.auth.currentUser, token ? { token } : "skip");
  const signOutServer = useMutation(api.auth.signOut);

  const persist = (t: string | null) => {
    if (typeof window !== "undefined") {
      if (t) localStorage.setItem(TOKEN_KEY, t);
      else localStorage.removeItem(TOKEN_KEY);
    }
    setToken(t);
  };
  const signOut = async () => {
    if (token) {
      try {
        await signOutServer({ token });
      } catch {
        /* clear locally regardless */
      }
    }
    persist(null);
  };

  if (!ready) return null;
  if (!token) return <AdminSignIn onToken={persist} />;
  if (me === undefined) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas">
        <Spinner />
      </div>
    );
  }
  const privileged = !!me && (me.roles ?? []).some((r: string) => PRIVILEGED.includes(r));
  if (!privileged) {
    return <AdminSignIn onToken={persist} notice={me ? "That account isn't a console user." : undefined} />;
  }

  const value: Actor = { actorUserId: me._id, adminName: me.name, roles: me.roles, permissions: me.permissions ?? [], loading: false, signOut };
  return <ActorContext.Provider value={value}>{children}</ActorContext.Provider>;
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <I18nProvider>
      <ConvexProvider client={convex}>
        <ActorGate>{children}</ActorGate>
      </ConvexProvider>
    </I18nProvider>
  );
}
