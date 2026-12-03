"use client";

/** Opened from the "sign-in link" e-mail: signs the person in (creating the account on first use). */
import React, { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useSignInWithEmailMagicLink } from "@convex-dev/auth/methods/email-magic-link/react";
import { authApi } from "@/lib/auth";
import { useT } from "@/lib/i18n";
import { takeNext } from "@/lib/nav";
import { FullPageSpinner } from "@/components/auth";
import { LinkProblem, NoCode, Working } from "@/components/authPages";

function OpenLink({ emailCode }: { emailCode: string }) {
  const router = useRouter();
  const { t: tr } = useT();
  const state = useSignInWithEmailMagicLink(authApi, { emailCode });
  useEffect(() => {
    if (state.status === "complete") router.replace(takeNext());
  }, [state.status, router]);
  if (state.status === "error") return <LinkProblem userError={state.userError} />;
  return <Working label={tr("au_signingIn")} />;
}

function Page() {
  const code = useSearchParams().get("code");
  return code !== null && code !== "" ? <OpenLink emailCode={code} /> : <NoCode />;
}

export default function LinkPage() {
  return (
    <Suspense fallback={<FullPageSpinner />}>
      <Page />
    </Suspense>
  );
}
