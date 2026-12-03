"use client";

/**
 * Sign in to the console.
 *
 * Ways in: an e-mail address with a password, a link e-mailed to that address,
 * Google or Apple where the deployment has them configured, and — where the
 * deployment allows it — the shared demo accounts.
 *
 * Anyone can create an account here, but an account has a role in the console
 * only once an owner has invited its address and the person has accepted. So a
 * new account lands on the "no access yet" page, where the invitation waits.
 */
import React, { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useMutation, useQuery } from "convex/react";
import { useAuthActions } from "@convex-dev/auth/react";
import { useSignInWithEmailPassword, useSignUpWithEmailPassword } from "@convex-dev/auth/methods/email-password/react";
import { useSendEmailMagicLink } from "@convex-dev/auth/methods/email-magic-link/react";
import { useOauth, useSignInWithGoogle } from "@convex-dev/auth/methods/google/react";
import { useSignInWithApple } from "@convex-dev/auth/methods/apple/react";
import { api } from "@/lib/api";
import { authApi, useSession } from "@/lib/auth";
import { errorMessage, userErrorMessage, type UserError } from "@/lib/errors";
import { useT } from "@/lib/i18n";
import { rememberNext, takeNext } from "@/lib/nav";
import { safePath } from "@/lib/routes";
import { AuthCard, FullPageSpinner, TextLink } from "@/components/auth";
import { Button, Notice, PasswordField, Segmented, TextField } from "@/components/ui";

type Mode = "signIn" | "create";
type Sent = { kind: "verify" | "link"; email: string } | null;
type DemoRole = "admin" | "merchant";

const DEMOS: DemoRole[] = ["admin", "merchant"];
const looksLikeEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

function SignIn() {
  const router = useRouter();
  const params = useSearchParams();
  const { t: tr } = useT();
  const invitedParam = params.get("email");
  const invitedEmail = params.get("invited") === "1" && invitedParam !== null && looksLikeEmail(invitedParam) ? invitedParam.trim().toLowerCase() : null;

  const session = useSession();
  const providers = useQuery(api.auth.providers, {});
  const { signIn, pending: signingIn } = useSignInWithEmailPassword(authApi);
  const { signUp, pending: signingUp } = useSignUpWithEmailPassword(authApi);
  const { sendMagicLink, pending: sendingLink } = useSendEmailMagicLink(authApi);
  const google = useSignInWithGoogle(api.auth);
  const apple = useSignInWithApple(api.auth);
  const { flowError } = useOauth();
  const signInDemo = useMutation(api.auth.signInDemo);
  const { setSession } = useAuthActions();

  const [mode, setMode] = useState<Mode>(params.get("mode") === "create" || invitedEmail !== null ? "create" : "signIn");
  const [withLink, setWithLink] = useState(false);
  const [email, setEmail] = useState(invitedEmail ?? "");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState<Sent>(null);
  const [resent, setResent] = useState(false);
  const [other, setOther] = useState<"google" | "apple" | DemoRole | null>(null);
  const busy = signingIn || signingUp || sendingLink || other !== null;

  // Come back to the page that was asked for.
  const next = safePath(params.get("next"));
  useEffect(() => {
    if (next !== null) rememberNext(next);
  }, [next]);

  // Signed in — by this page, by another tab, or by returning from Google/Apple.
  useEffect(() => {
    if (session.status === "signedIn") router.replace(takeNext());
  }, [session.status, router]);

  const fail = (userError: UserError) => setError(userErrorMessage(tr, userError));

  const submit = async () => {
    if (busy) return;
    setError(null);
    setResent(false);
    const address = email.trim();
    if (!looksLikeEmail(address)) {
      setError(tr("err_INVALID_EMAIL"));
      return;
    }
    if (withLink) {
      const result = await sendMagicLink({ email: address });
      if (result.success) setSent({ kind: "link", email: address });
      else fail(result.userError);
      return;
    }
    if (mode === "create") {
      const result = await signUp({ email: address, password });
      if (result.success) setSent({ kind: "verify", email: address });
      else if (result.userError.error === "EMAIL_TAKEN") {
        // The address has an account: this is a sign-in.
        setMode("signIn");
        fail(result.userError);
      } else fail(result.userError);
      return;
    }
    const result = await signIn({ email: address, password });
    if (result.status === "error") fail(result.userError);
  };

  const resend = async () => {
    if (sent === null || busy) return;
    setError(null);
    const result = sent.kind === "link" ? await sendMagicLink({ email: sent.email }) : await signUp({ email: sent.email, password });
    if (result.success) setResent(true);
    else fail(result.userError);
  };

  const withProvider = async (provider: "google" | "apple") => {
    if (busy) return;
    setError(null);
    setOther(provider);
    const result = await (provider === "google" ? google : apple).signIn();
    // On success the browser has already left for the provider.
    if (result.status === "error") {
      fail(result.userError);
      setOther(null);
    }
  };

  const tryDemo = async (role: DemoRole) => {
    if (busy) return;
    setError(null);
    setOther(role);
    try {
      const result = await signInDemo({ role });
      if (result.status === "complete") await setSession(result.tokens);
      else fail(result.userError);
    } catch (cause) {
      setError(errorMessage(tr, cause));
    } finally {
      setOther(null);
    }
  };

  const brand = providers?.brandName;

  if (sent !== null) {
    return (
      <AuthCard brand={brand} title={tr("au_checkInbox")}>
        <Notice tone="info">
          <p>{tr(sent.kind === "link" ? "au_checkInboxLink" : "au_checkInboxVerify", { email: sent.email })}</p>
          <p className="mt-1.5 text-xs">{tr("au_sameDevice")}</p>
        </Notice>
        {error ? <Notice tone="error">{error}</Notice> : null}
        {resent ? <Notice tone="success">{tr("au_resent")}</Notice> : null}
        <Button variant="secondary" full onClick={resend} loading={signingUp || sendingLink}>
          {tr("au_resend")}
        </Button>
        <div className="text-center">
          <TextLink
            onClick={() => {
              setSent(null);
              setError(null);
              setResent(false);
            }}
          >
            {tr("au_useDifferentEmail")}
          </TextLink>
        </div>
      </AuthCard>
    );
  }

  const creating = mode === "create";
  const showGoogle = providers?.google === true;
  const showApple = providers?.apple === true;
  const demos = providers?.demo === true ? DEMOS.filter((role) => providers.demoRoles.includes(role)) : [];
  const shownError = error ?? (flowError === null ? null : userErrorMessage(tr, flowError));

  return (
    <AuthCard brand={brand} title={creating ? tr("au_createTitle") : tr("co_signInTitle")} subtitle={creating ? tr("co_createSubtitle") : tr("co_signInSubtitle")}>
      {invitedEmail !== null ? <Notice tone="info">{tr("au_invited", { email: invitedEmail })}</Notice> : null}

      <Segmented<Mode>
        value={mode}
        onChange={(value) => {
          setMode(value);
          setError(null);
        }}
        options={[
          { value: "signIn", label: tr("au_signIn") },
          { value: "create", label: tr("au_createAccount") },
        ]}
      />
      {creating && invitedEmail === null ? <p className="text-sm text-subtle">{tr("co_createNote")}</p> : null}

      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          void submit();
        }}
      >
        <TextField label={tr("au_email")} type="email" name="email" value={email} onChange={setEmail} placeholder={tr("au_emailPlaceholder")} autoComplete="email" inputMode="email" />
        {!withLink ? (
          <PasswordField
            label={tr("au_password")}
            value={password}
            onChange={setPassword}
            hint={creating ? tr("au_passwordHint") : undefined}
            autoComplete={creating ? "new-password" : "current-password"}
            showLabel={tr("au_show")}
            hideLabel={tr("au_hide")}
          />
        ) : null}
        {shownError ? <Notice tone="error">{shownError}</Notice> : null}
        <Button type="submit" full loading={signingIn || signingUp || sendingLink} disabled={other !== null}>
          {withLink ? tr("au_sendLink") : creating ? tr("au_createAccount") : tr("au_signIn")}
        </Button>
      </form>

      <div className="flex flex-wrap justify-between gap-x-4 gap-y-1">
        <TextLink
          onClick={() => {
            setWithLink((v) => !v);
            setError(null);
          }}
        >
          {withLink ? tr("au_usePasswordInstead") : tr("au_emailLinkInstead")}
        </TextLink>
        {!withLink && !creating ? (
          <TextLink onClick={() => router.push(looksLikeEmail(email) ? `/auth/forgot?email=${encodeURIComponent(email.trim())}` : "/auth/forgot")}>{tr("au_forgot")}</TextLink>
        ) : null}
      </div>

      {showGoogle || showApple || demos.length > 0 ? (
        <div className="flex items-center gap-3 text-xs text-subtle">
          <div className="h-px flex-1 bg-line" />
          {tr("orLabel")}
          <div className="h-px flex-1 bg-line" />
        </div>
      ) : null}

      {showGoogle ? (
        <Button variant="secondary" full onClick={() => withProvider("google")} loading={other === "google"} disabled={busy && other !== "google"}>
          {tr("au_continueGoogle")}
        </Button>
      ) : null}
      {showApple ? (
        <Button variant="secondary" full onClick={() => withProvider("apple")} loading={other === "apple"} disabled={busy && other !== "apple"}>
          {tr("au_continueApple")}
        </Button>
      ) : null}
      {demos.length > 0 ? (
        <div className="space-y-2">
          {demos.map((role) => (
            <Button key={role} variant="secondary" full onClick={() => tryDemo(role)} loading={other === role} disabled={busy && other !== role}>
              {tr(`co_demoAs_${role}`)}
            </Button>
          ))}
          <p className="text-center text-xs text-subtle">{tr("co_demoNote")}</p>
        </div>
      ) : null}

      <p className="text-center text-xs text-subtle">{tr("au_terms")}</p>
    </AuthCard>
  );
}

export default function SignInPage() {
  return (
    <Suspense fallback={<FullPageSpinner />}>
      <SignIn />
    </Suspense>
  );
}
