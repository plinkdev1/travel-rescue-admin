"use client";

import { useMutation, useQuery } from "convex/react";
import type { FunctionArgs } from "convex/server";
import { api } from "@/lib/api";
import { useConsole } from "@/lib/console";
import { useRun } from "@/lib/useRun";
import { PageHeader, Card, Badge, Notice, Toggle, Spinner, Note } from "@/components/ui";

type Patch = FunctionArgs<typeof api.config.setFeatureConfig>["patch"];
type Shape = NonNullable<Patch["deploymentShape"]>;
type Flag = "deliveryEnabled" | "lockersEnabled" | "conciergeEnabled" | "componentKeepEnabled" | "protectionEnabled" | "brandDropEnabled" | "ugcEngineEnabled";

const SHAPES: { key: Shape; title: string; desc: string }[] = [
  { key: "A_owned_hub", title: "A · Platform-owned hub", desc: "You operate a trusted hub; spots are sealed-only dispense/return points." },
  { key: "B_partner_hub", title: "B · Partner hub", desc: "A partner runs the trusted hub under your brand; you oversee QC." },
  { key: "C_central_sealed", title: "C · Central sealed", desc: "Central assembly; the field is entirely sealed-only (lockers + spots)." },
];

const FLAGS: { key: Flag; label: string; help: string }[] = [
  { key: "deliveryEnabled", label: "Delivery", help: "Couriers can deliver sealed kits to the traveller." },
  { key: "lockersEnabled", label: "Lockers", help: "Self-service sealed lockers act as dispense/return points." },
  { key: "conciergeEnabled", label: "Concierge", help: "Staffed concierge handover at trusted nodes." },
  { key: "componentKeepEnabled", label: "Component keep / buyout", help: "Travellers can keep individual pieces (rent→buyout)." },
  { key: "protectionEnabled", label: "Kit Protection", help: "Offer the discretionary guarantee at checkout." },
  { key: "brandDropEnabled", label: "Brand Drop", help: "Include free partner merch in eligible kits." },
  { key: "ugcEngineEnabled", label: "UGC engine", help: "Post-rescue share prompt + reward." },
];

export default function Deployment() {
  const { me } = useConsole();
  // The settings of the signed-in account's own business.
  const cfg = useQuery(api.config.effective, me.tenant ? { tenantId: me.tenant._id } : "skip");
  const save = useMutation(api.config.setFeatureConfig);
  const { run, busy, error } = useRun();
  const set = (patch: Patch) => run("save", () => save({ patch }));

  return (
    <>
      <PageHeader title="Deployment & features" subtitle="Flip the deployment shape and feature flags — no code change. Modes follow the shape." />
      {!cfg ? (
        <Spinner />
      ) : (
        <div className="grid grid-cols-1 gap-6 p-8 xl:grid-cols-2">
          {error ? <div className="xl:col-span-2"><Notice tone="error">{error}</Notice></div> : null}
          <Card className="p-6">
            <h2 className="mb-1 text-lg font-extrabold text-ink">Deployment shape</h2>
            <p className="mb-4 text-sm text-subtle">Determines the supply topology and the base set of fulfilment modes.</p>
            <div className="space-y-2">
              {SHAPES.map((s) => {
                const active = cfg.deploymentShape === s.key;
                return (
                  <button
                    key={s.key}
                    type="button"
                    disabled={busy !== null}
                    aria-pressed={active}
                    onClick={() => set({ deploymentShape: s.key })}
                    className={`w-full rounded-tile border p-4 text-left transition ${active ? "border-brand bg-lavender/60" : "border-line hover:bg-canvas"}`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-ink">{s.title}</span>
                      {active ? <Badge tone="brand">Active</Badge> : null}
                    </div>
                    <p className="mt-1 text-sm text-subtle">{s.desc}</p>
                  </button>
                );
              })}
            </div>
            <div className="mt-5">
              <p className="mb-2 text-xs font-bold uppercase tracking-wide text-subtle">Active fulfilment modes</p>
              <div className="flex flex-wrap gap-2">
                {cfg.fulfilmentModes.map((m) => (
                  <Badge key={m} tone="plum">{m.replace(/_/g, " ")}</Badge>
                ))}
              </div>
            </div>
          </Card>

          <div className="space-y-6">
            <Card className="p-6">
              <h2 className="mb-4 text-lg font-extrabold text-ink">Features</h2>
              <div className="space-y-3">
                {FLAGS.map((f) => (
                  <div key={f.key} className="flex items-center justify-between gap-4">
                    <div>
                      <p className="font-semibold text-ink">{f.label}</p>
                      <p className="text-xs text-subtle">{f.help}</p>
                    </div>
                    <Toggle label={f.label} checked={cfg[f.key]} disabled={busy !== null} onChange={(v) => set({ [f.key]: v })} />
                  </div>
                ))}
              </div>
            </Card>

            <Card className="p-6">
              <h2 className="mb-1 text-lg font-extrabold text-ink">Trust & sizing</h2>
              <div className="mt-3 space-y-4">
                <Selector
                  label="Trusted-hub ownership"
                  value={cfg.trustedHubOwnership}
                  options={[["platform", "Platform"], ["partner", "Partner"], ["mixed", "Mixed"]]}
                  onChange={(v) => set({ trustedHubOwnership: v as NonNullable<Patch["trustedHubOwnership"]> })}
                />
                <Selector
                  label="Sizing model"
                  value={cfg.sizingModel}
                  options={[["tiered_sizes", "Tiered sizes"], ["generous_unisex", "Generous unisex"]]}
                  onChange={(v) => set({ sizingModel: v as NonNullable<Patch["sizingModel"]> })}
                />
              </div>
              <Note tone="brand">
                <span><b>Kit Protection is a discretionary guarantee — never insurance.</b> The{" "}
                  <code className="font-mono">protectionIsInsurance</code> flag is locked off by the backend invariant
                  (currently <b>{String(cfg.protectionIsInsurance)}</b>).</span>
              </Note>
            </Card>
          </div>
        </div>
      )}
    </>
  );
}

function Selector({ label, value, options, onChange }: { label: string; value: string; options: [string, string][]; onChange: (v: string) => void }) {
  return (
    <div>
      <p className="mb-2 text-sm font-semibold text-ink">{label}</p>
      <div className="flex flex-wrap gap-2">
        {options.map(([val, lbl]) => (
          <button
            key={val}
            onClick={() => onChange(val)}
            className={`rounded-pill px-3.5 py-1.5 text-sm font-bold transition ${value === val ? "bg-brand-cta text-white" : "border border-line bg-white text-ink hover:bg-canvas"}`}
          >
            {lbl}
          </button>
        ))}
      </div>
    </div>
  );
}
