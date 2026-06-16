"use client";

import { useState } from "react";
import { useMutation, usePaginatedQuery, useQuery } from "convex/react";
import { api } from "@/lib/api";
import { useActor } from "@/app/providers";
import { PageHeader, Card, Badge, Button, Spinner } from "@/components/ui";
import { formatMoney, formatDate, STATUS_LABEL } from "@/lib/format";

function tone(status: string) {
  if (status === "active" || status === "confirmed") return "success" as const;
  if (status === "cancelled" || status === "disputed") return "danger" as const;
  return "plum" as const;
}

export default function Reservations() {
  const { actorUserId } = useActor();
  const { results: rows, status, loadMore } = usePaginatedQuery(
    api.admin.listReservationsPaged,
    actorUserId ? { actorUserId } : "skip",
    { initialNumItems: 25 },
  );
  const [selected, setSelected] = useState<string | null>(null);
  const detail = useQuery(api.admin.getReservation, selected ? { reservationId: selected } : "skip");
  const lifecycle = useQuery(api.payments.lifecycle, selected ? { reservationId: selected } : "skip");
  const payouts = useQuery(api.payouts.listForReservation, selected ? { reservationId: selected } : "skip");
  const refund = useMutation(api.admin.refundReservation);
  const release = useMutation(api.admin.releaseDeposit);
  const capture = useMutation(api.payments.captureDeposit);
  const settle = useMutation(api.payouts.settle);
  const settleable = detail ? ["returned", "completed", "disputed"].includes(detail.status) : false;

  return (
    <>
      <PageHeader title="Reservations" subtitle="All orders across regions — refund, release deposits, override status" />
      {status === "LoadingFirstPage" ? (
        <Spinner />
      ) : (
        <div className="grid grid-cols-1 gap-6 p-8 xl:grid-cols-3">
          <Card className="overflow-hidden xl:col-span-2">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-line text-left text-xs uppercase tracking-wide text-subtle">
                  <th className="px-5 py-3 font-bold">Customer</th>
                  <th className="px-5 py-3 font-bold">Kit · Region</th>
                  <th className="px-5 py-3 font-bold">Status</th>
                  <th className="px-5 py-3 text-right font-bold">Total</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r: any) => (
                  <tr
                    key={r._id}
                    onClick={() => setSelected(r._id)}
                    className={`cursor-pointer border-b border-line/60 hover:bg-canvas ${selected === r._id ? "bg-lavender/50" : ""}`}
                  >
                    <td className="px-5 py-3 font-semibold text-ink">{r.customerName}</td>
                    <td className="px-5 py-3 text-subtle">{r.tierName} · {r.regionName}</td>
                    <td className="px-5 py-3"><Badge tone={tone(r.status)}>{STATUS_LABEL[r.status] ?? r.status}</Badge></td>
                    <td className="px-5 py-3 text-right font-bold text-ink">{formatMoney(r.totalMinor, r.currency)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {status === "CanLoadMore" || status === "LoadingMore" ? (
              <div className="border-t border-line p-3 text-center">
                <Button size="sm" variant="secondary" disabled={status === "LoadingMore"} onClick={() => loadMore(25)}>
                  {status === "LoadingMore" ? "Loading…" : "Load more"}
                </Button>
              </div>
            ) : null}
          </Card>

          <Card className="p-6">
            {!detail ? (
              <p className="text-sm text-subtle">Select a reservation to manage it.</p>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-extrabold text-ink">{detail.tierName}</h2>
                  <Badge tone={tone(detail.status)}>{STATUS_LABEL[detail.status] ?? detail.status}</Badge>
                </div>
                <div className="text-sm text-subtle">
                  <p>{detail.customerName} · {detail.regionName}</p>
                  <p>{formatDate(detail.startAt)} → {formatDate(detail.endAt)}</p>
                </div>
                <div className="rounded-tile bg-canvas p-3 text-sm">
                  <Row label="Total" value={formatMoney(detail.totalMinor, detail.currency)} />
                  <Row label="Deposit" value={formatMoney(detail.depositMinor, detail.currency)} />
                </div>

                {lifecycle ? (
                  <div className="rounded-tile border border-line p-3 text-sm">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wide text-subtle">Payments</span>
                      <span className="flex items-center gap-1.5">
                        <Badge tone="plum">{lifecycle.provider}</Badge>
                        <Badge tone={lifecycle.mode === "live" ? "success" : "neutral"}>
                          {lifecycle.mode === "live" ? "Live" : "Test mode"}
                        </Badge>
                        {lifecycle.merchantOfRecord ? <Badge tone="neutral">MoR</Badge> : null}
                      </span>
                    </div>
                    <Row
                      label="Deposit state"
                      value={
                        lifecycle.depositState === "held"
                          ? "Held (refundable)"
                          : lifecycle.depositState === "captured"
                            ? "Captured"
                            : lifecycle.depositState === "released"
                              ? "Released"
                              : "—"
                      }
                    />
                  </div>
                ) : null}
                <div>
                  <p className="mb-2 text-xs font-bold uppercase tracking-wide text-subtle">Payment ledger</p>
                  <div className="space-y-1">
                    {detail.payments.map((p: any) => (
                      <div key={p._id} className="flex justify-between text-sm">
                        <span className="capitalize text-subtle">{p.type.replace(/_/g, " ")}</span>
                        <span className="font-semibold text-ink">{formatMoney(p.amountMinor, p.currency)} · {p.status}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <p className="text-xs font-bold uppercase tracking-wide text-subtle">Provider payouts</p>
                    <Button
                      size="sm"
                      variant="secondary"
                      disabled={!actorUserId || !settleable}
                      onClick={() => settle({ actorUserId, reservationId: detail._id })}
                    >
                      Settle parties
                    </Button>
                  </div>
                  <div className="space-y-1">
                    {payouts && payouts.length > 0 ? (
                      payouts.map((p: any) => (
                        <div key={p._id} className="flex justify-between text-sm">
                          <span className="text-subtle">
                            <span className="font-semibold capitalize text-ink">{p.role}</span>
                            {p.payeeName ? ` · ${p.payeeName}` : ""}
                          </span>
                          <span className="font-semibold text-ink">{formatMoney(p.amountMinor, p.currency)} · {p.status}</span>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-subtle">
                        {settleable ? "No payouts yet — settle to split the rental across parties." : "Payouts generate when the order is returned/completed."}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 pt-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    disabled={!actorUserId || (lifecycle ? lifecycle.depositState !== "held" : false)}
                    onClick={() => release({ actorUserId, reservationId: detail._id })}
                  >
                    Release deposit
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    disabled={!actorUserId || (lifecycle ? lifecycle.depositState !== "held" : false)}
                    onClick={() => capture({ actorUserId, reservationId: detail._id })}
                  >
                    Capture deposit
                  </Button>
                  <Button size="sm" variant="danger" disabled={!actorUserId} onClick={() => refund({ actorUserId, reservationId: detail._id })}>
                    Refund
                  </Button>
                </div>
              </div>
            )}
          </Card>
        </div>
      )}
    </>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between py-0.5">
      <span className="text-subtle">{label}</span>
      <span className="font-bold text-ink">{value}</span>
    </div>
  );
}
