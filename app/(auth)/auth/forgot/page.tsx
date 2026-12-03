"use client";

/** Ask for a link to choose a new password. */
import React, { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useStartPasswordRecovery } from "@convex-dev/auth/methods/email-password/react";
import { authApi } from "@/lib/auth";
import { userErrorMessage } from "@/lib/errors";
import { useT } from "@/lib/i18n";
import { AuthCard, FullPageSpinner, TextLink } from "@/components/auth";
import { Button, Notice, TextField } from "@/components/ui";

function Forgot() {
  const router = useRouter();
  const { t: tr } = useT();
  const { startPasswordRecovery, pending } = useStartPasswordRecovery(authApi);
  const [email, setEmail] = useState(useSearchParams().get("email") ?? "");
  const [error, setError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const back = () => router.replace("/signin");

  const submit = async () => {
    if (pending) return;
    setError(null);
    const address = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) {
      setError(tr("err_INVALID_EMAIL"));
      return;
    }
    const result = await startPasswordRecovery({ email: address });
    if (result.success) setSentTo(address);
    else setError(userErrorMessage(tr, result.userError));
  };

  if (sentTo !== null) {
    return (
      <AuthCard title={tr("au_checkInbox")}>
        <Notice tone="info">
          <p>{tr("au_checkInboxReset", { email: sentTo })}</p>
          <p className="mt-1.5 text-xs">{tr("au_sameDevice")}</p>
        </Notice>
        <Button variant="secondary" full onClick={back}>
          {tr("au_backToSignIn")}
        </Button>
      </AuthCard>
    );
  }

  return (
    <AuthCard title={tr("au_resetRequestTitle")} subtitle={tr("au_resetRequestBody")}>
      <TextField label={tr("au_email")} type="email" value={email} onChange={setEmail} placeholder={tr("au_emailPlaceholder")} autoComplete="email" inputMode="email" onEnter={submit} />
      {error ? <Notice tone="error">{error}</Notice> : null}
      <Button full onClick={submit} loading={pending}>
        {tr("au_sendResetLink")}
      </Button>
      <div className="text-center">
        <TextLink onClick={back}>{tr("au_backToSignIn")}</TextLink>
      </div>
    </AuthCard>
  );
}

export default function ForgotPage() {
  return (
    <Suspense fallback={<FullPageSpinner />}>
      <Forgot />
    </Suspense>
  );
}
