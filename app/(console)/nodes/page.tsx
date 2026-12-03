"use client";

import type { FunctionArgs, FunctionReturnType } from "convex/server";

import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/lib/api";
import { PageHeader, Card, Badge, Button, Spinner, Note, Icon } from "@/components/ui";

const ALL_ROLES = ["assembly_hub", "qc_hub", "dispense_point", "return_point", "locker", "concierge"] as const;
type NodeRole = (typeof ALL_ROLES)[number];
const SEALED_SAFE: readonly NodeRole[] = ["dispense_point", "return_point", "locker"];
const NODE_TYPES = ["shop", "cafe", "hotel", "locker", "warehouse", "operated", "host"] as const;

function tierTone(tier: string) {
  return tier === "trusted" ? ("brand" as const) : ("neutral" as const);
}

export default function Nodes() {
  const nodes = useQuery(api.nodes.list, {});
  const regions = useQuery(api.regions.list, {});
  const create = useMutation(api.nodes.create);
  const update = useMutation(api.nodes.update);
  const migrate = useMutation(api.nodes.migrate);
  const [error, setError] = useState<string | null>(null);

  const run = async (fn: () => Promise<unknown>) => {
    setError(null);
    try { await fn(); } catch (e: any) { setError(e?.data?.message ?? e?.message ?? "Action blocked."); }
  };

  return (
    <>
      <PageHeader
        title="Nodes & trust"
        subtitle="Trusted hubs may open kits (assemble / QC / concierge); sealed-only nodes handle sealed units only."
        actions={
          <Button variant="secondary" onClick={() => run(() => migrate({}))}>
            <Icon name="history" size={16} /> Migrate spots → nodes
          </Button>
        }
      />
      {!nodes || !regions ? (
        <Spinner />
      ) : (
        <div className="grid grid-cols-1 gap-6 p-8 xl:grid-cols-3">
          <div className="space-y-4 xl:col-span-2">
            {error ? <Note tone="danger"><span>{error}</span></Note> : null}
            <Card className="overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-line text-left text-xs uppercase tracking-wide text-subtle">
                    <th className="px-5 py-3 font-bold">Node</th>
                    <th className="px-5 py-3 font-bold">Trust</th>
                    <th className="px-5 py-3 font-bold">Roles</th>
                    <th className="px-5 py-3 font-bold">Status</th>
                    <th className="px-5 py-3 text-right font-bold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {nodes.map((n) => (
                    <tr key={n._id} className="border-b border-line/60 align-top">
                      <td className="px-5 py-3">
                        <p className="font-semibold text-ink">{n.name}</p>
                        <p className="text-xs capitalize text-subtle">{n.type}</p>
                      </td>
                      <td className="px-5 py-3"><Badge tone={tierTone(n.trustTier)}>{n.trustTier === "trusted" ? "trusted" : "sealed-only"}</Badge></td>
                      <td className="px-5 py-3">
                        <div className="flex flex-wrap gap-1">
                          {n.roles.map((r: string) => <Badge key={r} tone="plum">{r.replace(/_/g, " ")}</Badge>)}
                        </div>
                      </td>
                      <td className="px-5 py-3"><Badge tone={n.status === "active" ? "success" : "neutral"}>{n.status}</Badge></td>
                      <td className="px-5 py-3">
                        <div className="flex flex-col items-end gap-1.5">
                          {n.trustTier === "sealed_only" ? (
                            <Button size="sm" variant="ghost" onClick={() => run(() => update({ nodeId: n._id, trustTier: "trusted" }))}>Promote to trusted</Button>
                          ) : (
                            <Button size="sm" variant="ghost" onClick={() => run(() => update({ nodeId: n._id, trustTier: "sealed_only" }))}>Demote to sealed</Button>
                          )}
                          <Button size="sm" variant="secondary" onClick={() => run(() => update({ nodeId: n._id, status: n.status === "active" ? "paused" : "active" }))}>
                            {n.status === "active" ? "Pause" : "Activate"}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          </div>

          <CreateNode regions={regions} onCreate={(args) => run(() => create(args))} disabled={false} />
        </div>
      )}
    </>
  );
}

function CreateNode({ regions, onCreate, disabled }: { regions: FunctionReturnType<typeof api.regions.list>; onCreate: (a: FunctionArgs<typeof api.nodes.create>) => void; disabled: boolean }) {
  const [name, setName] = useState("");
  type NodeArgs = FunctionArgs<typeof api.nodes.create>;
  const [type, setType] = useState<NodeArgs["type"]>("shop");
  const [trustTier, setTrustTier] = useState<"trusted" | "sealed_only">("sealed_only");
  const [roles, setRoles] = useState<NodeArgs["roles"]>(["dispense_point", "return_point"]);
  const [regionId, setRegionId] = useState<string>(regions[0]?._id ?? "");

  const available = trustTier === "trusted" ? ALL_ROLES : ALL_ROLES.filter((r) => SEALED_SAFE.includes(r));
  const toggleRole = (r: NodeRole) => setRoles((p) => (p.includes(r) ? p.filter((x) => x !== r) : [...p, r]));
  const region = regions.find((r) => r._id === regionId) ?? regions[0];

  const submit = () => {
    if (!name.trim() || !region || roles.length === 0) return;
    onCreate({ name: name.trim(), type, trustTier, roles, serviceRegionId: region._id, geo: region.centerGeo, addressFormatted: region.cityName ?? region.name });
    setName("");
  };

  return (
    <Card className="h-fit p-6">
      <h2 className="mb-4 text-lg font-extrabold text-ink">New node</h2>
      <div className="space-y-4">
        <label className="block">
          <span className="mb-1 block text-sm font-semibold text-ink">Name</span>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Baixa Kiosk" className="h-11 w-full rounded-tile border border-line bg-canvas px-3 text-[15px] text-ink outline-none focus:border-brand" />
        </label>

        <Field label="Region">
          <select value={regionId} onChange={(e) => setRegionId(e.target.value)} className="h-11 w-full rounded-tile border border-line bg-canvas px-3 text-[15px] text-ink">
            {regions.map((r) => <option key={r._id} value={r._id}>{r.cityName ?? r.name}</option>)}
          </select>
        </Field>

        <Field label="Type">
          <select value={type} onChange={(e) => setType(e.target.value as NodeArgs["type"])} className="h-11 w-full rounded-tile border border-line bg-canvas px-3 text-[15px] text-ink capitalize">
            {NODE_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </Field>

        <Field label="Trust tier">
          <div className="flex gap-2">
            {(["sealed_only", "trusted"] as const).map((tt) => (
              <button
                key={tt}
                onClick={() => { setTrustTier(tt); if (tt === "sealed_only") setRoles((p) => p.filter((r) => SEALED_SAFE.includes(r))); }}
                className={`flex-1 rounded-pill px-3 py-2 text-sm font-bold transition ${trustTier === tt ? "bg-brand-cta text-white" : "border border-line bg-white text-ink hover:bg-canvas"}`}
              >
                {tt === "trusted" ? "Trusted" : "Sealed-only"}
              </button>
            ))}
          </div>
        </Field>

        <Field label="Roles">
          <div className="flex flex-wrap gap-2">
            {available.map((r) => (
              <button
                key={r}
                onClick={() => toggleRole(r)}
                className={`rounded-pill px-3 py-1.5 text-xs font-bold transition ${roles.includes(r) ? "bg-lavender text-brand" : "border border-line bg-white text-subtle hover:bg-canvas"}`}
              >
                {r.replace(/_/g, " ")}
              </button>
            ))}
          </div>
          {trustTier === "sealed_only" ? <p className="mt-2 text-xs text-subtle">Sealed-only nodes can&apos;t hold opening roles (assembly / QC / concierge).</p> : null}
        </Field>

        <Button disabled={disabled || !name.trim() || roles.length === 0} onClick={submit}>
          <Icon name="plus" size={16} /> Create node
        </Button>
      </div>
    </Card>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-1 text-sm font-semibold text-ink">{label}</p>
      {children}
    </div>
  );
}
