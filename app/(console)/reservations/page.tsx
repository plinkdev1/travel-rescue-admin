"use client";

import { useState } from "react";
import { useMutation, usePaginatedQuery, useQuery } from "convex/react";
import { api, type Id } from "@/lib/api";
import { useConsole } from "@/lib/console";
import { useRun } from "@/lib/useRun";
import { PageHeader, Card, Badge, Button, EmptyState, Modal, Notice, Spinner } from "@/components/ui";
import { formatMoney, formatDate, formatDateTime, STATUS_LABEL } from "@/lib/format";

function tone(status: string) {
  if (status === "active" || status === "confirmed") return "success" as const;
  if (status === "cancelled" || status === "disputed") return "danger" as const;
  return "plum" as const;
}

const DEPOSIT_STATE: Record<string, string> = { held: "Held (refundable)", captured: "Captured", released: "Released" };

type MoneyAction = "refund" | "release" | "capture" | "settle";
const CONFIRM: Record<MoneyAction, { title: string; body: string; button: string; done: string }> = {
  refund: { title: "Refund this booking?", body: "The rental is returned to the traveller through the payment provider. This cannot be undone.", button: "Refund", done: "Refunded." },
  release: { title: "Release the deposit?", body: "The hold on the traveller's deposit is lifted. This cannot be undone.", button: "Release deposit", done: "Deposit released." },
  capture: { title: "Capture the deposit?", body: "The held deposit is charged — for damage or loss. This cannot be undone.", button: "Capture deposit", done: "Deposit captured." },
  settle: { title: "Pay the providers on this booking?", body: "The rental is split between the people who handled this booking, at the rates in Fees & payouts. Each party is paid once.", button: "Settle parties", done: "Parties settled." },
};

/**
 * Every booking of the business, with the money actions the signed-in account's
 * permissions allow. Each action asks first, shows that it is running, and
 * reports a refusal in words.
 */
export default function Reservations() {
  const { can } = useConsole();
  const { results: rows, status, loadMore } = usePaginatedQuery(api.admin.listReservationsPaged, {}, { initialNumItems: 25 });
  const [selected, setSelected] = useState<Id<"reservations"> | null>(null);
  const detail = useQuery(api.admin.getReservation, selected ? { reservationId: selected } : "skip");
  const lifecycle = useQuery(api.payments.lifecycle, selected ? { reservationId: selected } : "skip");
  const payouts = useQuery(api.payouts.listForReservation, selected ? { reservationId: selected } : "skip");
  const refund = useMutation(api.admin.refundReservation);
  const release = useMutation(api.admin.releaseDeposit);
  const capture = useMutation(api.payments.captureDeposit);
  const settle = useMutation(api.payouts.settle);
  const { run, busy, error, notice, clear } = useRun();
  const [confirming, setConfirming] = useState<MoneyAction | null>(null);

  const settleable = detail ? ["returned", "completed", "disputed"].includes(detail.status) : false;
  const depositHeld = lifecycle?.depositState === "held";

  const perform = async (action: MoneyAction) => {
    if (selected === null) return;
    const reservationId = selected;
    const call = { refund: () => refund({ reservationId }), release: () => release({ reservationId }), capture: () => capture({ reservationId }), settle: () => settle({ reservationId }) }[action];
    await run(action, call, CONFIRM[action].done);
    setConfirming(null);
  };

  return (
    <>
      <PageHeader title="Reservations" subtitle="Every booking — its payments, its deposit and what each provider is owed" />
      {status === "LoadingFirstPage" ? (
        <Spinner />
      ) : (
        <div className="grid grid-cols-1 gap-6 p-8 xl:grid-cols-3">
          <Card className="overflow-hidden xl:col-span-2">
            {rows.length === 0 ? (
              <EmptyState icon="receipt" title="No bookings yet">Bookings appear here as travellers reserve kits.</EmptyState>
            ) : (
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
                  {rows.map((r) => (
                    <tr
                      key={r._id}
                      tabIndex={0}
                      aria-selected={selected === r._id}
                      onClick={() => {
                        setSelected(r._id);
                        clear();
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          setSelected(r._id);
                          clear();
                        }
                      }}
                      className={`cursor-pointer border-b border-line/60 outline-none hover:bg-canvas focus-visible:bg-canvas ${selected === r._id ? "bg-lavender/50" : ""}`}
                    >
                      <td className="px-5 py-3 font-semibold text-ink">{r.customerName}</td>
                      <td className="px-5 py-3 text-subtle">{[r.tierName, r.regionName].filter(Boolean).join(" · ")}</td>
                      <td className="px-5 py-3"><Badge tone={tone(r.status)}>{STATUS_LABEL[r.status] ?? r.status}</Badge></td>
                      <td className="px-5 py-3 text-right font-bold text-ink">{formatMoney(r.totalMinor, r.currency)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            {status === "CanLoadMore" || status === "LoadingMore" ? (
              <div className="border-t border-line p-3 text-center">
                <Button size="sm" variant="secondary" loading={status === "LoadingMore"} onClick={() => loadMore(25)}>
                  Load more
                </Button>
              </div>
            ) : null}
          </Card>

          <Card className="self-start p-6">
            {selected === null ? (
              <p className="text-sm text-subtle">Select a booking to see its payments and manage it.</p>
            ) : !detail ? (
              <Spinner />
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-lg font-extrabold text-ink">{detail.tierName ?? "Rescue kit"}</h2>
                  <Badge tone={tone(detail.status)}>{STATUS_LABEL[detail.status] ?? detail.status}</Badge>
                </div>
                <div className="text-sm text-subtle">
                  <p>{[detail.customerName, detail.customerEmail, detail.regionName].filter(Boolean).join(" · ")}</p>
                  <p>{formatDate(detail.startAt)} → {formatDate(detail.endAt)}{detail.spotName ? ` · ${detail.spotName}` : ""}</p>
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
                        <Badge tone={lifecycle.mode === "live" ? "success" : "neutral"}>{lifecycle.mode === "live" ? "Live" : "Test mode"}</Badge>
                        {lifecycle.merchantOfRecord ? <Badge tone="neutral">MoR</Badge> : null}
                      </span>
                    </div>
                    <Row label="Deposit state" value={DEPOSIT_STATE[lifecycle.depositState] ?? "—"} />
                  </div>
                ) : null}

                <div>
                  <p className="mb-2 text-xs font-bold uppercase tracking-wide text-subtle">Payment ledger</p>
                  <div className="space-y-1">
                    {detail.payments.map((p) => (
                      <div key={p._id} className="flex justify-between gap-3 text-sm">
                        <span className="capitalize text-subtle">{p.type.replace(/_/g, " ")}</span>
                        <span className="font-semibold text-ink">{formatMoney(p.amountMinor, p.currency)} · {p.status}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <p className="text-xs font-bold uppercase tracking-wide text-subtle">Provider payouts</p>
                    {can("payouts:manage") ? (
                      <Button size="sm" variant="secondary" disabled={!settleable || busy !== null} onClick={() => setConfirming("settle")}>
                        Settle parties
                      </Button>
                    ) : null}
                  </div>
                  <div className="space-y-1">
                    {payouts && payouts.length > 0 ? (
                      payouts.map((p) => (
                        <div key={p._id} className="flex justify-between gap-3 text-sm">
                          <span className="text-subtle">
                            <span className="font-semibold capitalize text-ink">{p.role}</span>
                            {p.payeeName ? ` · ${p.payeeName}` : ""}
                          </span>
                          <span className="font-semibold text-ink">{formatMoney(p.amountMinor, p.currency)} · {p.status}</span>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-subtle">
                        {settleable ? "No payouts yet — settle to split the rental between the parties." : "Payouts are created when the booking is returned or completed."}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <p className="mb-2 text-xs font-bold uppercase tracking-wide text-subtle">Timeline</p>
                  <ol className="space-y-1">
                    {detail.timeline.map((entry, index) => (
                      <li key={index} className="flex justify-between gap-3 text-sm">
                        <span className="text-ink">{STATUS_LABEL[entry.status] ?? entry.status}{entry.note ? <span className="text-subtle"> · {entry.note}</span> : null}</span>
                        <span className="shrink-0 text-subtle">{formatDateTime(entry.at)}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                {error ? <Notice tone="error">{error}</Notice> : null}
                {notice ? <Notice tone="success">{notice}</Notice> : null}

                <div className="flex flex-wrap gap-2 pt-1">
                  {can("deposit:manage") ? (
                    <>
                      <Button size="sm" variant="secondary" disabled={!depositHeld || busy !== null} onClick={() => setConfirming("release")}>
                        Release deposit
                      </Button>
                      <Button size="sm" variant="secondary" disabled={!depositHeld || busy !== null} onClick={() => setConfirming("capture")}>
                        Capture deposit
                      </Button>
                    </>
                  ) : null}
                  {can("reservations:refund") ? (
                    <Button size="sm" variant="danger" disabled={busy !== null} onClick={() => setConfirming("refund")}>
                      Refund
                    </Button>
                  ) : null}
                </div>
              </div>
            )}
          </Card>
        </div>
      )}

      {confirming !== null ? (
        <Modal
          title={CONFIRM[confirming].title}
          onClose={() => (busy === null ? setConfirming(null) : undefined)}
          footer={
            <>
              <Button variant="secondary" onClick={() => setConfirming(null)} disabled={busy !== null}>
                Cancel
              </Button>
              <Button variant={confirming === "settle" ? "primary" : "danger"} onClick={() => perform(confirming)} loading={busy === confirming}>
                {CONFIRM[confirming].button}
              </Button>
            </>
          }
        >
          <p className="text-sm text-subtle">{CONFIRM[confirming].body}</p>
          {detail ? (
            <div className="rounded-tile bg-canvas p-3 text-sm">
              <Row label={detail.customerName} value={formatMoney(confirming === "refund" || confirming === "settle" ? detail.rentalMinor : detail.depositMinor, detail.currency)} />
            </div>
          ) : null}
        </Modal>
      ) : null}
    </>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-3 py-0.5">
      <span className="text-subtle">{label}</span>
      <span className="font-bold text-ink">{value}</span>
    </div>
  );
}
