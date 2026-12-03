"use client";

import { useEffect, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { useStartChangeEmail, useStartPasswordRecovery } from "@convex-dev/auth/methods/email-password/react";
import { api } from "@/lib/api";
import { authApi } from "@/lib/auth";
import { useConsole } from "@/lib/console";
import { userErrorMessage } from "@/lib/errors";
import { useT } from "@/lib/i18n";
import { ago } from "@/lib/format";
import { useRun } from "@/lib/useRun";
import { PageHeader, Card, Badge, Button, Notice, PasswordField, TextField } from "@/components/ui";

/**
 * The signed-in person's own account: name, how they sign in, and where they
 * are signed in. Every console user has this page, whatever their role.
 */
export default function Account() {
  const { me } = useConsole();
  const { t: tr } = useT();
  const locked = me.isDemo;
  const hasPassword = me.signInMethods.includes("emailPassword");

  return (
    <>
      <PageHeader title={tr("co_account")} subtitle={tr("co_accountSubtitle")} />
      <div className="grid max-w-5xl grid-cols-1 gap-6 p-8 lg:grid-cols-2">
        {locked ? <div className="lg:col-span-2"><Notice tone="info">{tr("ac_demoLocked")}</Notice></div> : null}
        <Details locked={locked} />
        <Card className="space-y-4 p-6">
          <h2 className="text-lg font-extrabold text-ink">{tr("ac_emailAddress")}</h2>
          <p className="font-bold text-ink">{me.email ?? "—"}</p>
          {locked ? null : hasPassword ? <ChangeEmail /> : <p className="text-sm text-subtle">{tr("ac_emailChangeNeedsPassword")}</p>}
        </Card>
        {locked ? null : (
          <Card className="space-y-4 p-6">
            <h2 className="text-lg font-extrabold text-ink">{tr("au_password")}</h2>
            {hasPassword ? <ChangePassword /> : <SetPassword email={me.email} />}
          </Card>
        )}
        <Devices />
      </div>
    </>
  );
}

function Details({ locked }: { locked: boolean }) {
  const { me } = useConsole();
  const { t: tr } = useT();
  const update = useMutation(api.users.updateProfile);
  const { run, busy, error, notice } = useRun();
  const [name, setName] = useState("");
  useEffect(() => setName(me.name ?? ""), [me.name]);
  return (
    <Card className="space-y-4 p-6">
      <h2 className="text-lg font-extrabold text-ink">{tr("ac_personal")}</h2>
      <TextField label={tr("ac_name")} value={name} onChange={setName} disabled={locked} autoComplete="name" maxLength={80} />
      <div className="flex flex-wrap gap-1">
        {[...me.roles, ...me.customRoleKeys].map((r) => <Badge key={r} tone="plum">{r.replace("_", " ")}</Badge>)}
      </div>
      {error ? <Notice tone="error">{error}</Notice> : null}
      {notice ? <Notice tone="success">{notice}</Notice> : null}
      <Button onClick={() => run("save", () => update({ name: name.trim() }), tr("ac_saved"))} loading={busy === "save"} disabled={locked || name.trim() === "" || name.trim() === (me.name ?? "")}>
        {tr("save")}
      </Button>
    </Card>
  );
}

function ChangePassword() {
  const { t: tr } = useT();
  const change = useMutation(authApi.changePassword);
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<{ tone: "error" | "success"; text: string } | null>(null);
  const submit = async () => {
    setPending(true);
    setMessage(null);
    try {
      const result = await change({ currentPassword: current, newPassword: next, signOutOtherSessions: true });
      if (result.success) {
        setMessage({ tone: "success", text: tr("ac_passwordChanged") });
        setCurrent("");
        setNext("");
      } else setMessage({ tone: "error", text: userErrorMessage(tr, result.userError) });
    } catch (cause) {
      setMessage({ tone: "error", text: userErrorMessage(tr, { error: "OTHER_ERROR", cause }) });
    } finally {
      setPending(false);
    }
  };
  return (
    <div className="space-y-3">
      <PasswordField label={tr("au_currentPassword")} value={current} onChange={setCurrent} autoComplete="current-password" showLabel={tr("au_show")} hideLabel={tr("au_hide")} />
      <PasswordField label={tr("au_newPassword")} value={next} onChange={setNext} hint={tr("au_passwordHint")} autoComplete="new-password" showLabel={tr("au_show")} hideLabel={tr("au_hide")} />
      <p className="text-xs text-subtle">{tr("ac_signOutOthers")}.</p>
      {message ? <Notice tone={message.tone}>{message.text}</Notice> : null}
      <Button variant="secondary" onClick={submit} loading={pending} disabled={current === "" || next === ""}>{tr("ac_changePassword")}</Button>
    </div>
  );
}

function SetPassword({ email }: { email: string | null }) {
  const { t: tr } = useT();
  const { startPasswordRecovery, pending } = useStartPasswordRecovery(authApi);
  const [message, setMessage] = useState<{ tone: "error" | "success"; text: string } | null>(null);
  return (
    <div className="space-y-3">
      <p className="text-sm text-subtle">{tr("ac_setPasswordBody")}</p>
      {message ? <Notice tone={message.tone}>{message.text}</Notice> : null}
      <Button
        variant="secondary"
        loading={pending}
        disabled={email === null}
        onClick={async () => {
          if (email === null) return;
          const r = await startPasswordRecovery({ email });
          setMessage(r.success ? { tone: "success", text: tr("ac_passwordResetSent", { email: r.sentTo }) } : { tone: "error", text: userErrorMessage(tr, r.userError) });
        }}
      >
        {tr("ac_setPassword")}
      </Button>
    </div>
  );
}

function ChangeEmail() {
  const { t: tr } = useT();
  const { startChangeEmail, pending } = useStartChangeEmail(authApi);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<{ tone: "error" | "success"; text: string } | null>(null);
  const submit = async () => {
    setMessage(null);
    const address = email.trim();
    const r = await startChangeEmail({ newEmail: address, currentPassword: password });
    if (r.success) {
      setMessage({ tone: "success", text: tr("au_checkInboxChange", { email: address }) });
      setPassword("");
    } else setMessage({ tone: "error", text: userErrorMessage(tr, r.userError) });
  };
  return (
    <div className="space-y-3 border-t border-line pt-4">
      <TextField label={tr("ac_newEmail")} type="email" value={email} onChange={setEmail} autoComplete="email" inputMode="email" />
      <PasswordField label={tr("au_currentPassword")} value={password} onChange={setPassword} autoComplete="current-password" showLabel={tr("au_show")} hideLabel={tr("au_hide")} />
      {message ? <Notice tone={message.tone}>{message.text}</Notice> : null}
      <Button variant="secondary" onClick={submit} loading={pending} disabled={email.trim() === "" || password === ""}>{tr("ac_changeEmail")}</Button>
    </div>
  );
}

function Devices() {
  const { t: tr } = useT();
  const sessions = useQuery(api.users.mySessions, {});
  const signOutEverywhere = useMutation(api.users.signOutEverywhere);
  const { run, busy, error } = useRun();
  return (
    <Card className="space-y-3 p-6">
      <h2 className="text-lg font-extrabold text-ink">{tr("ac_devices")}</h2>
      {sessions === undefined ? null : (
        <>
          <p className="text-sm text-subtle">{tr("ac_devicesCount", { count: sessions.length })}</p>
          <ul className="space-y-1.5">
            {sessions.map((s, i) => (
              <li key={i} className="flex items-center justify-between text-sm">
                <span className="text-ink">{tr("ac_lastActive", { when: ago(s.lastActiveAt) })}</span>
                {s.current ? <Badge tone="success">{tr("ac_thisDevice")}</Badge> : null}
              </li>
            ))}
          </ul>
        </>
      )}
      {error ? <Notice tone="error">{error}</Notice> : null}
      <Button variant="secondary" onClick={() => run("all", () => signOutEverywhere({}))} loading={busy === "all"}>{tr("ac_signOutEverywhere")}</Button>
      <p className="text-xs text-subtle">{tr("ac_signOutEverywhereBody")}</p>
    </Card>
  );
}
