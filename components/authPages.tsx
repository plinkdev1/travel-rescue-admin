"use client";

/**
 * Shared pieces for the pages that e-mailed links open (`app/(auth)/auth/…`).
 */
import React from "react";
import { useRouter } from "next/navigation";
import { userErrorMessage, type UserError } from "@/lib/errors";
import { useT } from "@/lib/i18n";
import { AuthCard } from "./auth";
import { Button, Notice } from "./ui";

/** "Working on it" — shown while a link is being checked. */
export function Working({ label }: { label: string }) {
  return (
    <AuthCard title={label}>
      <div role="status" className="flex justify-center py-6">
        <span className="h-8 w-8 animate-spin rounded-pill border-[3px] border-brand border-t-transparent" aria-hidden />
      </div>
    </AuthCard>
  );
}

/** A link that could not be used, with the way forward. */
export function LinkProblem({ userError, retryLabel, onRetry }: { userError: UserError; retryLabel?: string; onRetry?: () => void }) {
  const router = useRouter();
  const { t: tr } = useT();
  return (
    <AuthCard title={tr("au_linkProblemTitle")}>
      <Notice tone="error">{userErrorMessage(tr, userError)}</Notice>
      <Button full onClick={onRetry ?? (() => router.replace("/signin"))}>
        {retryLabel ?? tr("au_backToSignIn")}
      </Button>
    </AuthCard>
  );
}

/** A link with no code in it at all. */
export function NoCode() {
  return <LinkProblem userError={{ error: "INVALID_CHALLENGE" }} />;
}

export function Done({ title, onContinue }: { title: string; onContinue: () => void }) {
  const { t: tr } = useT();
  return (
    <AuthCard title={title}>
      <Button full onClick={onContinue}>
        {tr("continue")}
      </Button>
    </AuthCard>
  );
}
