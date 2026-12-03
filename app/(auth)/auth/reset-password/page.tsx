"use client";

/** Opened from the "reset your password" e-mail: choose a new password and be signed in. */
import React, { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useCompletePasswordRecovery } from "@convex-dev/auth/methods/email-password/react";
import { authApi } from "@/lib/auth";
import { userErrorMessage } from "@/lib/errors";
import { useT } from "@/lib/i18n";
import { takeNext } from "@/lib/nav";
import { AuthCard, FullPageSpinner } from "@/components/auth";
import { LinkProblem, NoCode, Working } from "@/components/authPages";
import { Button, Notice, PasswordField } from "@/components/ui";

function Reset({ emailCode }: { emailCode: string }) {
  const router = useRouter();
  const { t: tr } = useT();
  const state = useCompletePasswordRecovery(authApi, { emailCode });
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (state.status === "complete") router.replace(takeNext());
  }, [state.status, router]);

  if (state.status === "error") {
    return <LinkProblem userError={state.userError} retryLabel={tr("au_resetRequestTitle")} onRetry={() => router.replace("/auth/forgot")} />;
  }
  if (state.status !== "ready") return <Working label={tr("au_signingIn")} />;

  const submit = async () => {
    if (state.pending) return;
    setError(null);
    const result = await state.completePasswordRecovery({ newPassword: password });
    if (result.status === "error") setError(userErrorMessage(tr, result.userError));
  };

  return (
    <AuthCard title={tr("au_resetTitle")}>
      <PasswordField label={tr("au_newPassword")} value={password} onChange={setPassword} hint={tr("au_passwordHint")} autoComplete="new-password" onEnter={submit} showLabel={tr("au_show")} hideLabel={tr("au_hide")} />
      {error ? <Notice tone="error">{error}</Notice> : null}
      <Button full onClick={submit} loading={state.pending}>
        {tr("au_savePassword")}
      </Button>
    </AuthCard>
  );
}

function Page() {
  const code = useSearchParams().get("code");
  return code !== null && code !== "" ? <Reset emailCode={code} /> : <NoCode />;
}

export default function ResetPage() {
  return (
    <Suspense fallback={<FullPageSpinner />}>
      <Page />
    </Suspense>
  );
}
