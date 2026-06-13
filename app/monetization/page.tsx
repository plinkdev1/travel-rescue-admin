"use client";

import { useQuery } from "convex/react";
import { api } from "@/lib/api";
import { useActor } from "@/app/providers";
import { useT } from "@/lib/i18n";
import { PageHeader, Card, Badge, Note, Spinner, Icon } from "@/components/ui";
import { formatMoney } from "@/lib/format";

export default function Monetization() {
  const { actorUserId } = useActor();
  const { t: tr } = useT();
  const data = useQuery(api.admin.listMonetization, actorUserId ? { actorUserId } : "skip");

  return (
    <>
      <PageHeader title={tr("aMonetization")} subtitle="Discount codes, referrals & subscriptions (Lemon Squeezy capabilities)" />
      <div className="space-y-6 p-8">
        {!data ? (
          <Spinner />
        ) : (
          <>
            <Note>
              <Icon name="tag" size={18} />
              <span>
                Active provider: <b className="capitalize">{data.provider}</b>. Subscriptions{" "}
                <b>{data.flags.subscriptions ? "on" : "off"}</b> · Discount codes <b>{data.flags.discountCodes ? "on" : "off"}</b> · Referrals{" "}
                <b>{data.flags.referrals ? "on" : "off"}</b> — toggled with the provider in Payments.
              </span>
            </Note>

            <Card className="p-6">
              <h2 className="mb-4 text-lg font-extrabold text-ink">Discount codes</h2>
              <div className="space-y-2">
                {data.discounts.map((d: any) => (
                  <div key={d._id} className="flex items-center justify-between rounded-tile bg-canvas px-4 py-3">
                    <div>
                      <p className="font-bold text-ink">{d.code} <Badge tone={d.active ? "success" : "neutral"}>{d.active ? "active" : "off"}</Badge></p>
                      <p className="text-xs text-subtle">{d.kind === "percent" ? `${d.value}% off` : `${formatMoney(d.value, d.currency ?? "EUR")} off`}</p>
                    </div>
                    <p className="text-sm text-subtle">{d.redeemedCount}{d.maxRedemptions ? ` / ${d.maxRedemptions}` : ""} redeemed</p>
                  </div>
                ))}
              </div>
            </Card>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <Card className="p-6">
                <h2 className="mb-4 text-lg font-extrabold text-ink">Referrals</h2>
                <div className="space-y-2">
                  {data.referrals.map((r: any) => (
                    <div key={r._id} className="flex items-center justify-between rounded-tile bg-canvas px-4 py-3">
                      <div>
                        <p className="font-bold text-ink">{r.code}</p>
                        <p className="text-xs text-subtle">{r.referrerName} · reward {formatMoney(r.rewardMinor, r.currency)}</p>
                      </div>
                      <Badge tone={r.status === "credited" ? "success" : "brand"}>{r.status}</Badge>
                    </div>
                  ))}
                </div>
              </Card>

              <Card className="p-6">
                <h2 className="mb-4 text-lg font-extrabold text-ink">Subscriptions</h2>
                <div className="space-y-2">
                  {data.subscriptions.length === 0 ? (
                    <p className="text-sm text-subtle">No subscriptions yet.</p>
                  ) : (
                    data.subscriptions.map((s: any) => (
                      <div key={s._id} className="flex items-center justify-between rounded-tile bg-canvas px-4 py-3">
                        <div>
                          <p className="font-bold text-ink">{s.plan}</p>
                          <p className="text-xs text-subtle">{s.userName} · {s.provider}</p>
                        </div>
                        <Badge tone={s.status === "active" ? "success" : s.status === "trialing" ? "brand" : "neutral"}>{s.status}</Badge>
                      </div>
                    ))
                  )}
                </div>
              </Card>
            </div>
          </>
        )}
      </div>
    </>
  );
}
