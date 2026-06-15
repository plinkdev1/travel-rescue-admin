"use client";

import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/lib/api";
import { useActor } from "@/app/providers";
import { PageHeader, Card, Badge, Button, Spinner } from "@/components/ui";

const COMPONENTS = ["bag", "clothing", "footwear"] as const;
const FIELDS = [
  ["dailyMinor", "Daily"],
  ["buyoutMinor", "Buyout"],
  ["depositMinor", "Deposit"],
  ["replacementMinor", "Replace"],
] as const;

export default function Catalogue() {
  const skus = useQuery(api.pricing.listSkus, {});
  const grid = useQuery(api.pricing.componentPricing, {});

  return (
    <>
      <PageHeader title="Catalogue & pricing" subtitle="Kit SKUs (size/variant) and per-component rent / buyout / deposit pricing." />
      {!skus || !grid ? (
        <Spinner />
      ) : (
        <div className="space-y-6 p-8">
          <Card className="overflow-hidden">
            <div className="border-b border-line px-5 py-3 text-xs font-bold uppercase tracking-wide text-subtle">Kit SKUs</div>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-line text-left text-xs uppercase tracking-wide text-subtle">
                  <th className="px-5 py-3 font-bold">Tier</th>
                  <th className="px-5 py-3 font-bold">Size</th>
                  <th className="px-5 py-3 font-bold">Variant</th>
                  <th className="px-5 py-3 font-bold">Sealable</th>
                  <th className="px-5 py-3 font-bold">Active</th>
                </tr>
              </thead>
              <tbody>
                {skus.map((s: any) => (
                  <tr key={s._id} className="border-b border-line/60">
                    <td className="px-5 py-3 font-semibold text-ink">{s.tierName}</td>
                    <td className="px-5 py-3 text-subtle">{s.sizeCode}</td>
                    <td className="px-5 py-3 text-subtle">{s.variantKey}</td>
                    <td className="px-5 py-3">{s.sealable ? <Badge tone="success">sealable</Badge> : <Badge tone="neutral">no</Badge>}</td>
                    <td className="px-5 py-3">{s.active ? <Badge tone="brand">active</Badge> : <Badge tone="neutral">off</Badge>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>

          <div className="space-y-5">
            <h2 className="text-lg font-extrabold text-ink">Component pricing <span className="text-sm font-medium text-subtle">(EUR)</span></h2>
            {grid.map((tier: any) => (
              <Card key={tier.tierId} className="overflow-hidden">
                <div className="border-b border-line px-5 py-3 font-bold text-ink">{tier.tierName}</div>
                <div className="divide-y divide-line/60">
                  {tier.components.map((c: any) => (
                    <PricingRow key={c.componentType} tierId={tier.tierId} c={c} />
                  ))}
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}
    </>
  );
}

function PricingRow({ tierId, c }: { tierId: string; c: any }) {
  const { actorUserId } = useActor();
  const save = useMutation(api.pricing.setComponentPricing);
  const [vals, setVals] = useState<Record<string, string>>(() =>
    Object.fromEntries(FIELDS.map(([k]) => [k, (c[k] / 100).toString()])),
  );
  const [saving, setSaving] = useState(false);

  const onSave = async () => {
    if (!actorUserId) return;
    setSaving(true);
    try {
      await save({
        actorUserId,
        tierId,
        componentType: c.componentType,
        dailyMinor: Math.round(parseFloat(vals.dailyMinor || "0") * 100),
        buyoutMinor: Math.round(parseFloat(vals.buyoutMinor || "0") * 100),
        depositMinor: Math.round(parseFloat(vals.depositMinor || "0") * 100),
        replacementMinor: Math.round(parseFloat(vals.replacementMinor || "0") * 100),
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-wrap items-end gap-4 px-5 py-4">
      <div className="w-24">
        <p className="text-sm font-bold capitalize text-ink">{c.componentType}</p>
        {!c.configured ? <span className="text-xs text-subtle">unset</span> : null}
      </div>
      {FIELDS.map(([k, label]) => (
        <label key={k} className="block">
          <span className="mb-1 block text-xs font-semibold text-subtle">{label}</span>
          <input
            type="number"
            step="0.01"
            min="0"
            value={vals[k]}
            onChange={(e) => setVals((p) => ({ ...p, [k]: e.target.value }))}
            className="h-10 w-24 rounded-tile border border-line bg-canvas px-3 text-sm text-ink outline-none focus:border-brand"
          />
        </label>
      ))}
      <Button size="sm" variant="secondary" disabled={!actorUserId || saving} onClick={onSave}>{saving ? "Saving…" : "Save"}</Button>
    </div>
  );
}
