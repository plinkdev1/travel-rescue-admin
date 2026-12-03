"use client";

import React, { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api, type Id } from "@/lib/api";
import { errorMessage } from "@/lib/errors";
import { useT } from "@/lib/i18n";
import type { Catalogue } from "@/lib/locale";
import { Button, Icon, Notice } from "./ui";

/**
 * Invitations waiting for the signed-in person's e-mail address. Accepting one
 * is what gives an account its role: nobody can give themselves one.
 */
export function Invitations() {
  const { t: tr } = useT();
  const invitations = useQuery(api.invitations.mine, {});
  const accept = useMutation(api.invitations.accept);
  const decline = useMutation(api.invitations.decline);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [accepted, setAccepted] = useState<string | null>(null);

  /** A catalogue entry whose key is built from a value the backend sent; falls back to that value. */
  const named = (prefix: string, value: string) => {
    const key = `${prefix}${value}` as keyof Catalogue;
    const text = tr(key);
    return text === key ? value : text;
  };

  const act = async (invitationId: Id<"invitations">, action: "accept" | "decline") => {
    if (busy !== null) return;
    setBusy(`${action}:${invitationId}`);
    setError(null);
    try {
      if (action === "accept") {
        const result = await accept({ invitationId });
        setAccepted(tr("ac_invitationAccepted", { app: named("wk_app_", result.app) }));
      } else {
        await decline({ invitationId });
      }
    } catch (cause) {
      setError(errorMessage(tr, cause));
    } finally {
      setBusy(null);
    }
  };

  if (accepted !== null) return <Notice tone="success">{accepted}</Notice>;
  if (invitations === undefined || invitations.length === 0) return null;
  return (
    <div className="space-y-3">
      {invitations.map((invitation) => {
        const roles = [...invitation.roles.map((role) => named("wk_roleName_", role)), ...invitation.customRoleKeys].join(", ");
        return (
          <div key={invitation._id} className="space-y-3 rounded-tile bg-lavender p-4">
            <div className="flex items-center gap-2 text-plum">
              <Icon name="mail" size={18} />
              <p className="font-extrabold text-ink">{tr("ac_invitations")}</p>
            </div>
            <p className="text-sm text-ink">{tr("ac_invitationBody", { brand: invitation.tenantName, roles })}</p>
            {invitation.blocked !== null ? <Notice tone="error">{named("ac_invitationBlocked_", invitation.blocked)}</Notice> : null}
            <div className="flex gap-2">
              <Button size="sm" onClick={() => act(invitation._id, "accept")} loading={busy === `accept:${invitation._id}`} disabled={invitation.blocked !== null || busy !== null}>
                {tr("ac_accept")}
              </Button>
              <Button size="sm" variant="secondary" onClick={() => act(invitation._id, "decline")} loading={busy === `decline:${invitation._id}`} disabled={busy !== null}>
                {tr("ac_decline")}
              </Button>
            </div>
          </div>
        );
      })}
      {error ? <Notice tone="error">{error}</Notice> : null}
    </div>
  );
}
