"use client";

/** Opened from the "confirm your address" e-mail: finishes sign-up and signs the person in. */
import React, { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useCompleteSignUpWithEmailPassword } from "@convex-dev/auth/methods/email-password/react";
import { authApi } from "@/lib/auth";
import { useT } from "@/lib/i18n";
import { takeNext } from "@/lib/nav";
import { FullPageSpinner } from "@/components/auth";
import { LinkProblem, NoCode, Working } from "@/components/authPages";

function Verify({ emailCode }: { emailCode: string }) {
  const router = useRouter();
  const { t: tr } = useT();
  const state = useCompleteSignUpWithEmailPassword(authApi, { emailCode });
  useEffect(() => {
    if (state.status === "complete") router.replace(takeNext());
  }, [state.status, router]);
  if (state.status === "error") {
    return <LinkProblem userError={state.userError} retryLabel={tr("au_createAccount")} onRetry={() => router.replace("/signin?mode=create")} />;
  }
  return <Working label={tr("au_verifying")} />;
}

function Page() {
  const code = useSearchParams().get("code");
  return code !== null && code !== "" ? <Verify emailCode={code} /> : <NoCode />;
}

export default function VerifyPage() {
  return (
    <Suspense fallback={<FullPageSpinner />}>
      <Page />
    </Suspense>
  );
}
