"use client";

import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { api } from "@/lib/api";
import { useRun } from "@/lib/useRun";
import { PageHeader, Card, Badge, Button, Toggle, TextField, Note, Notice, Spinner, Icon } from "@/components/ui";

type Integ = FunctionReturnType<typeof api.admin.listIntegrations>[number];

function IntegrationRow({ integ, canStoreKeys }: { integ: Integ; canStoreKeys: boolean }) {
  const save = useMutation(api.admin.setIntegration);
  const clearSecret = useMutation(api.admin.clearIntegrationSecret);
  const { run, busy, error, notice } = useRun();
  const [enabled, setEnabled] = useState(integ.enabled);
  const [mode, setMode] = useState<"test" | "live">(integ.mode);
  const [publicKey, setPublicKey] = useState(integ.publicKey ?? "");
  const [secret, setSecret] = useState("");

  const onSave = async () => {
    const ok = await run("save", () => save({ service: integ.service, enabled, mode, publicKey: publicKey || undefined, secret: secret || undefined }), "Saved.");
    if (ok) setSecret("");
  };
  const onClear = () => run("clear", () => clearSecret({ service: integ.service }), "Secret removed.");

  return (
    <Card className="p-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-tile bg-lavender text-plum">
            <Icon name="key" size={20} />
          </div>
          <div>
            <p className="font-bold text-ink">{integ.label}</p>
            <p className="text-xs text-subtle">{integ.service}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge tone={enabled ? "success" : "neutral"}>{enabled ? "Enabled" : "Off"}</Badge>
          <Toggle label={`${integ.label} enabled`} checked={enabled} onChange={setEnabled} />
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
        <TextField label="Public key / ID" value={publicKey} onChange={setPublicKey} placeholder="pk_… / client id" />
        <TextField
          label={integ.hasSecret ? "Secret (saved — type to replace)" : "Secret key"}
          type="password"
          value={secret}
          onChange={setSecret}
          placeholder={integ.hasSecret ? (integ.secretMasked ?? "•••••••• saved") : "sk_… (encrypted at rest)"}
          autoComplete="off"
          disabled={!canStoreKeys}
        />
      </div>
      {error ? <div className="mt-3"><Notice tone="error">{error}</Notice></div> : null}
      {notice ? <div className="mt-3"><Notice tone="success">{notice}</Notice></div> : null}

      <div className="mt-4 flex items-center justify-between">
        <div className="inline-flex rounded-pill border border-line p-0.5">
          {(["test", "live"] as const).map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={mode === m}
              onClick={() => setMode(m)}
              className={`rounded-pill px-4 py-1.5 text-sm font-bold capitalize ${mode === m ? "bg-brand-cta text-white" : "text-subtle"}`}
            >
              {m}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          {integ.hasSecret ? (
            <Button size="sm" variant="ghost" onClick={onClear} loading={busy === "clear"} disabled={busy !== null}>Remove secret</Button>
          ) : null}
          <Button size="sm" onClick={onSave} loading={busy === "save"} disabled={busy !== null}>Save</Button>
        </div>
      </div>
    </Card>
  );
}

/** What the person running the deployment should know before real users arrive. */
function DeploymentChecks() {
  const status = useQuery(api.admin.deploymentStatus, {});
  if (status === undefined) return null;
  return (
    <Card className="space-y-3 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-extrabold text-ink">Deployment</h2>
        <div className="flex flex-wrap gap-1.5">
          <Badge tone={status.canStoreKeys ? "success" : "danger"}>{status.canStoreKeys ? "Keys can be stored" : "Keys cannot be stored"}</Badge>
          <Badge tone={status.emailDelivery === "provider" ? "success" : "neutral"}>{status.emailDelivery === "provider" ? "E-mail is sent" : "E-mail is captured, not sent"}</Badge>
          <Badge tone={status.signIn.google ? "success" : "neutral"}>Google sign-in {status.signIn.google ? "on" : "off"}</Badge>
          <Badge tone={status.signIn.apple ? "success" : "neutral"}>Apple sign-in {status.signIn.apple ? "on" : "off"}</Badge>
        </div>
      </div>
      {status.checks.length === 0 ? (
        <p className="text-sm text-subtle">Nothing to fix.</p>
      ) : (
        <ul className="space-y-2">
          {status.checks.map((check) => (
            <li key={check.code + check.message}><Notice tone={check.level === "error" ? "error" : "info"}>{check.message}</Notice></li>
          ))}
        </ul>
      )}
      <p className="text-xs text-subtle">These are settings of the deployment itself, not keys: they are changed where the backend is hosted, as the setup guide describes.</p>
    </Card>
  );
}

export default function Integrations() {
  const list = useQuery(api.admin.listIntegrations, {});
  const status = useQuery(api.admin.deploymentStatus, {});

  return (
    <>
      <PageHeader title="Integrations" subtitle="Enter your own API keys — no code, no redeploy" />
      <div className="space-y-4 p-8">
        <Note>
          <Icon name="lock" size={18} />
          <span>Secrets are <b>encrypted at rest</b> and read server-side only — they are never sent back to the browser. Set a key here and the feature goes live for your tenant.</span>
        </Note>
        <DeploymentChecks />
        {!list ? (
          <Spinner />
        ) : (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {list.map((i) => (
              <IntegrationRow key={i._id} integ={i} canStoreKeys={status?.canStoreKeys ?? true} />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
