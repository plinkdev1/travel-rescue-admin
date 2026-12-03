"use client";

import { useQuery } from "convex/react";
import { api } from "@/lib/api";
import { PageHeader, StatCard, Card, Badge, Spinner } from "@/components/ui";
import { formatMoney, STATUS_LABEL } from "@/lib/format";

/** The figures are the signed-in account's own business: the backend reads them for the session. */
export default function Overview() {
  const o = useQuery(api.admin.overview, {});
  const w = useQuery(api.admin.metricsWindowed, { windowDays: 30 });

  return (
    <>
      <PageHeader title="Overview" subtitle={o ? `Live snapshot of ${o.tenantName}` : "Live snapshot"} />
      {!o ? (
        <Spinner />
      ) : (
        <div className="space-y-6 p-8">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatCard label="Reservations" value={o.reservationsTotal} sub={`${o.activeReservations} active now`} />
            <StatCard
              label="Revenue"
              value={o.revenueByCurrency.length ? formatMoney(o.revenueByCurrency[0].amountMinor, o.revenueByCurrency[0].currency) : "—"}
              sub={o.revenueByCurrency.map((r) => formatMoney(r.amountMinor, r.currency)).join(" · ")}
            />
            <StatCard label="Spots" value={o.counts.spots} sub={`${o.counts.regions} regions`} />
            <StatCard label="Customers" value={o.counts.users} sub={`${o.counts.brands} brands`} />
          </div>

          {w ? (
            <Card className="p-6">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-lg font-extrabold text-ink">Last {w.windowDays} days</h2>
                <Badge tone="neutral">rolling window</Badge>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div><p className="text-2xl font-extrabold text-ink">{w.reservations}</p><p className="text-sm text-subtle">Reservations</p></div>
                <div><p className="text-2xl font-extrabold text-ink">{w.newUsers}</p><p className="text-sm text-subtle">New users</p></div>
                <div>
                  <p className="text-2xl font-extrabold text-ink">
                    {w.revenueByCurrency.length ? w.revenueByCurrency.map((r) => formatMoney(r.amountMinor, r.currency)).join(" · ") : "—"}
                  </p>
                  <p className="text-sm text-subtle">Revenue</p>
                </div>
              </div>
            </Card>
          ) : null}

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <Card className="p-6 lg:col-span-2">
              <h2 className="mb-4 text-lg font-extrabold text-ink">Reservations by status</h2>
              <div className="space-y-3">
                {Object.entries(o.byStatus).map(([status, count]) => {
                  const max = Math.max(...Object.values(o.byStatus as Record<string, number>));
                  return (
                    <div key={status} className="flex items-center gap-3">
                      <span className="w-32 text-sm font-semibold text-subtle">{STATUS_LABEL[status] ?? status}</span>
                      <div className="h-3 flex-1 rounded-pill bg-canvas">
                        <div className="h-3 rounded-pill bg-brand-cta" style={{ width: `${(Number(count) / max) * 100}%` }} />
                      </div>
                      <span className="w-6 text-right text-sm font-bold text-ink">{Number(count)}</span>
                    </div>
                  );
                })}
              </div>
            </Card>

            <Card className="p-6">
              <h2 className="mb-4 text-lg font-extrabold text-ink">Payments</h2>
              <p className="text-sm text-subtle">Active provider</p>
              <div className="mt-1 flex items-center gap-2">
                <span className="text-xl font-extrabold capitalize text-ink">{o.provider}</span>
                {o.merchantOfRecord ? <Badge tone="success">Merchant of Record</Badge> : <Badge tone="brand">Direct</Badge>}
              </div>
              <div className="mt-5 border-t border-line pt-4">
                <p className="text-sm text-subtle">Refundable deposits held</p>
                <p className="mt-1 text-2xl font-extrabold text-ink">
                  {o.depositsHeldByCurrency.length
                    ? o.depositsHeldByCurrency.map((d) => formatMoney(d.amountMinor, d.currency)).join(" · ")
                    : "—"}
                </p>
              </div>
            </Card>
          </div>
        </div>
      )}
    </>
  );
}
