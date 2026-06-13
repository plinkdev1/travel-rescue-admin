"use client";

import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/lib/api";
import { useActor } from "@/app/providers";
import { PageHeader, Card, Badge, Button, Toggle, TextField, Note, Spinner, Icon } from "@/components/ui";

type Integ = {
  _id: string; service: string; label: string; enabled: boolean; mode: "test" | "live";
  publicKey: string | null; hasSecret: boolean; secretMasked: string | null;
};

function IntegrationRow({ integ, actorUserId }: { integ: Integ; actorUserId?: string }) {
  const save = useMutation(api.admin.setIntegration);
  const [enabled, setEnabled] = useState(integ.enabled);
  const [mode, setMode] = useState<"test" | "live">(integ.mode);
  const [publicKey, setPublicKey] = useState(integ.publicKey ?? "");
  const [secret, setSecret] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const onSave = async () => {
    if (!actorUserId) return;
    setSaving(true);
    await save({
      actorUserId,
      service: integ.service,
      enabled,
      mode,
      publicKey: publicKey || undefined,
      secret: secret || undefined,
    });
    setSecret("");
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  };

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
          <Toggle checked={enabled} onChange={setEnabled} />
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
        <TextField label="Public key / ID" value={publicKey} onChange={setPublicKey} placeholder="pk_… / client id" />
        <TextField
          label={integ.hasSecret ? "Secret (saved — type to replace)" : "Secret key"}
          type="password"
          value={secret}
          onChange={setSecret}
          placeholder={integ.hasSecret ? "•••••••• saved" : "sk_… (encrypted at rest)"}
        />
      </div>

      <div className="mt-4 flex items-center justify-between">
        <div className="inline-flex rounded-pill border border-line p-0.5">
          {(["test", "live"] as const).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`rounded-pill px-4 py-1.5 text-sm font-bold capitalize ${mode === m ? "bg-brand-cta text-white" : "text-subtle"}`}
            >
              {m}
            </button>
          ))}
        </div>
        <Button size="sm" onClick={onSave} disabled={!actorUserId || saving}>
          {saved ? "Saved ✓" : saving ? "Saving…" : "Save"}
        </Button>
      </div>
    </Card>
  );
}

export default function Integrations() {
  const { actorUserId } = useActor();
  const list = useQuery(api.admin.listIntegrations, actorUserId ? { actorUserId } : "skip");

  return (
    <>
      <PageHeader title="Integrations" subtitle="Enter your own API keys — no code, no redeploy" />
      <div className="space-y-4 p-8">
        <Note>
          <Icon name="lock" size={18} />
          <span>Secrets are <b>encrypted at rest</b> and read server-side only — they are never sent back to the browser. Set a key here and the feature goes live for your tenant.</span>
        </Note>
        {!list ? (
          <Spinner />
        ) : (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {list.map((i: Integ) => (
              <IntegrationRow key={i._id} integ={i} actorUserId={actorUserId} />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
