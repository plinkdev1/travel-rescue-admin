"use client";

import { useEffect, useState } from "react";
import { useMutation, usePaginatedQuery, useQuery } from "convex/react";
import { api } from "@/lib/api";
import { useActor } from "@/app/providers";
import { PageHeader, Card, Badge, Button, Note, Spinner, Icon } from "@/components/ui";
import { formatMoney } from "@/lib/format";

type FeeRule = { kind: "bps" | "fixed"; value: number };

function RuleField({ label, hint, rule, onChange }: { label: string; hint: string; rule: FeeRule; onChange: (r: FeeRule) => void }) {
  return (
    <div className="rounded-tile border border-line p-3">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-sm font-bold text-ink">{label}</span>
        <div className="inline-flex rounded-pill border border-line p-0.5">
          {(["bps", "fixed"] as const).map((k) => (
            <button key={k} onClick={() => onChange({ ...rule, kind: k })} className={`rounded-pill px-3 py-1 text-xs font-bold ${rule.kind === k ? "bg-brand-cta text-white" : "text-subtle"}`}>
              {k === "bps" ? "%" : "flat"}
            </button>
          ))}
        </div>
      </div>
      <input
        type="number"
        value={rule.value}
        onChange={(e) => onChange({ ...rule, value: Number(e.target.value) })}
        className="h-10 w-full rounded-tile border border-line bg-canvas px-3 font-mono text-sm text-ink outline-none focus:border-brand"
      />
      <p className="mt-1 text-xs text-subtle">{rule.kind === "bps" ? `${(rule.value / 100).toFixed(2)}% of rental` : `flat (minor units) — ${hint}`}</p>
    </div>
  );
}

export default function Fees() {
  const { actorUserId } = useActor();
  const data = useQuery(api.admin.getFeeConfig, actorUserId ? { actorUserId } : "skip");
  const payouts = useQuery(api.admin.listPayouts, actorUserId ? { actorUserId } : "skip");
  const { results: payoutRows, status: payoutStatus, loadMore: loadMorePayouts } = usePaginatedQuery(
    api.admin.listPayoutsPaged,
    actorUserId ? { actorUserId } : "skip",
    { initialNumItems: 8 },
  );
  const save = useMutation(api.admin.setFeeConfig);
  const [cfg, setCfg] = useState<any>(null);
  const [saved, setSaved] = useState(false);
  useEffect(() => { if (data?.config && !cfg) setCfg(data.config); }, [data, cfg]);

  const set = (k: string, v: any) => setCfg((c: any) => ({ ...c, [k]: v }));
  const onSave = async () => { if (!actorUserId || !cfg) return; await save({ actorUserId, config: cfg }); setSaved(true); setTimeout(() => setSaved(false), 1500); };

  return (
    <>
      <PageHeader title="Fees & payouts" subtitle="Set the cut for every role — switching disables the others" />
      <div className="space-y-5 p-8">
        <Note>
          <Icon name="coins" size={18} />
          <span>Travel Rescue is multi-party: the <b>handler</b> dispenses the sealed bag, a different <b>returner</b> takes the used bag back (often another city), <b>drivers</b> do delivery/pickup legs, and a <b>servicer</b> launders/recycles it. Set each cut as a % of rental (bps) or a flat amount.</span>
        </Note>

        {!cfg ? (
          <Spinner />
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <Card className="space-y-4 p-6 lg:col-span-2">
              <h2 className="text-lg font-extrabold text-ink">Payout schedule</h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <RuleField label="Handler (dispense sealed bag)" hint="per handover" rule={cfg.handlerFee} onChange={(r) => set("handlerFee", r)} />
                <RuleField label="Returner (intake used bag)" hint="per return" rule={cfg.returnerFee} onChange={(r) => set("returnerFee", r)} />
                <RuleField label="Driver — delivery leg" hint="per delivery" rule={cfg.deliveryFee} onChange={(r) => set("deliveryFee", r)} />
                <RuleField label="Driver — pickup leg" hint="per pickup" rule={cfg.pickupFee} onChange={(r) => set("pickupFee", r)} />
                <RuleField label="Storage / day" hint="per day held" rule={cfg.storageFeePerDay} onChange={(r) => set("storageFeePerDay", r)} />
                <RuleField label="Servicer (per job)" hint="per service job" rule={cfg.servicerFee} onChange={(r) => set("servicerFee", r)} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <label className="rounded-tile border border-line p-3">
                  <span className="text-sm font-bold text-ink">Platform commission (bps)</span>
                  <input type="number" value={cfg.platformCommissionBps} onChange={(e) => set("platformCommissionBps", Number(e.target.value))} className="mt-2 h-10 w-full rounded-tile border border-line bg-canvas px-3 font-mono text-sm" />
                  <p className="mt-1 text-xs text-subtle">{(cfg.platformCommissionBps / 100).toFixed(2)}%</p>
                </label>
                <label className="rounded-tile border border-line p-3">
                  <span className="text-sm font-bold text-ink">Brand share (bps)</span>
                  <input type="number" value={cfg.brandShareBps} onChange={(e) => set("brandShareBps", Number(e.target.value))} className="mt-2 h-10 w-full rounded-tile border border-line bg-canvas px-3 font-mono text-sm" />
                  <p className="mt-1 text-xs text-subtle">{(cfg.brandShareBps / 100).toFixed(2)}%</p>
                </label>
              </div>
              <Button onClick={onSave} disabled={!actorUserId}>{saved ? "Saved ✓" : "Save payout schedule"}</Button>
            </Card>

            <Card className="p-6">
              <h2 className="mb-3 text-lg font-extrabold text-ink">Payouts</h2>
              {!payouts ? (
                <Spinner />
              ) : (
                <>
                  <div className="mb-4 space-y-1.5">
                    {payouts.totalsByRole.map((tr: any) => (
                      <div key={tr.role} className="flex items-center justify-between">
                        <Badge tone="plum">{tr.role}</Badge>
                        <span className="font-bold text-ink">{formatMoney(tr.amountMinor, "EUR")}</span>
                      </div>
                    ))}
                  </div>
                  <div className="space-y-2 border-t border-line pt-3">
                    {payoutRows.map((p: any) => (
                      <div key={p._id} className="flex items-center justify-between text-sm">
                        <div>
                          <p className="font-semibold capitalize text-ink">{p.payeeRole}</p>
                          <p className="text-xs text-subtle">{p.payeeName}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-ink">{formatMoney(p.amountMinor, p.currency)}</p>
                          <Badge tone={p.status === "paid" ? "success" : "neutral"}>{p.status}</Badge>
                        </div>
                      </div>
                    ))}
                    {payoutStatus === "CanLoadMore" || payoutStatus === "LoadingMore" ? (
                      <Button size="sm" variant="secondary" disabled={payoutStatus === "LoadingMore"} onClick={() => loadMorePayouts(8)}>
                        {payoutStatus === "LoadingMore" ? "Loading…" : "Load more"}
                      </Button>
                    ) : null}
                  </div>
                </>
              )}
            </Card>
          </div>
        )}
      </div>
    </>
  );
}
