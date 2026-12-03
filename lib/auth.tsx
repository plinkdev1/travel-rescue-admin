"use client";

/**
 * Sign-in for the console: the provider that owns the session, and the hooks
 * that answer "who is signed in, and what may they do?".
 *
 * A session is a short-lived access token (ten minutes, renewed silently) and a
 * refresh token, kept in this origin's localStorage. A refresh token is used
 * once and replaced; presenting an old one ends the session. The backend works
 * out who is calling from the session on every request — the console never
 * sends a user id to say who it is, and what it shows is only a convenience:
 * every function checks the caller's permissions again.
 */
import React from "react";
import { useConvexAuth, useQuery } from "convex/react";
import { ConvexAuthProvider } from "@convex-dev/auth/react";
import type { FunctionReturnType } from "convex/server";
import { api } from "./api";
import { convex } from "./convex";

/** The e-mail sign-in functions whose links land on the console. */
export const authApi = api.auth.admin;

export function AuthProvider({ children }: { children: React.ReactNode }) {
  return (
    <ConvexAuthProvider
      client={convex}
      api={{
        refreshSession: api.auth.refreshSession,
        signOut: api.auth.signOut,
        isAuthenticated: api.auth.isAuthenticated,
      }}
    >
      {children}
    </ConvexAuthProvider>
  );
}

/** The signed-in account as the backend reports it (`users.me`). */
export type Me = NonNullable<FunctionReturnType<typeof api.users.me>>;

export type Session =
  | { status: "loading"; user: null }
  | { status: "signedOut"; user: null }
  | { status: "signedIn"; user: Me };

const LOADING: Session = { status: "loading", user: null };
const SIGNED_OUT: Session = { status: "signedOut", user: null };

/**
 * Who is using the console right now. `loading` lasts only while the stored
 * session is being read or the account is being fetched.
 */
export function useSession(): Session {
  const { isLoading, isAuthenticated } = useConvexAuth();
  const me = useQuery(api.users.me, isAuthenticated ? {} : "skip");
  if (isLoading) return LOADING;
  if (!isAuthenticated) return SIGNED_OUT;
  if (me === undefined) return LOADING;
  // The session was ended on the server (signed out elsewhere, account disabled):
  // the provider is about to clear it locally.
  if (me === null) return SIGNED_OUT;
  return { status: "signedIn", user: me };
}

/** Whether the account holds a permission (`*` holds them all). */
export function can(me: Pick<Me, "permissions">, permission: string): boolean {
  return me.permissions.includes("*") || me.permissions.includes(permission);
}
