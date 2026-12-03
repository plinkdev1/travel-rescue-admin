"use client";

/** Opened from the "confirm your new address" e-mail: completes a change of e-mail address. */
import React, { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useConvexAuth, useMutation } from "convex/react";
import { useCompleteChangeEmail } from "@convex-dev/auth/methods/email-password/react";
import { api } from "@/lib/api";
import { authApi } from "@/lib/auth";
import { useT } from "@/lib/i18n";
import { FullPageSpinner } from "@/components/auth";
import { Done, LinkProblem, NoCode, Working } from "@/components/authPages";

function Confirm({ emailCode }: { emailCode: string }) {
  const router = useRouter();
  const { t: tr } = useT();
  const { isAuthenticated } = useConvexAuth();
  const state = useCompleteChangeEmail(authApi, { emailCode });
  const syncEmail = useMutation(api.users.syncEmail);
  const [synced, setSynced] = useState(false);

  // The sign-in service now knows the new address; copy it onto the account.
  // (Signed out, that happens by itself at the next sign-in.)
  useEffect(() => {
    if (state.status !== "complete" || synced) return;
    if (!isAuthenticated) {
      setSynced(true);
      return;
    }
    void syncEmail({})
      .catch(() => undefined)
      .finally(() => setSynced(true));
  }, [state.status, isAuthenticated, synced, syncEmail]);

  if (state.status === "error") return <LinkProblem userError={state.userError} retryLabel={tr("continue")} onRetry={() => router.replace("/account")} />;
  if (state.status !== "complete" || !synced) return <Working label={tr("au_confirmingChange")} />;
  return <Done title={tr("au_emailChanged")} onContinue={() => router.replace(isAuthenticated ? "/account" : "/signin")} />;
}

function Page() {
  const code = useSearchParams().get("code");
  return code !== null && code !== "" ? <Confirm emailCode={code} /> : <NoCode />;
}

export default function ConfirmEmailPage() {
  return (
    <Suspense fallback={<FullPageSpinner />}>
      <Page />
    </Suspense>
  );
}
