"use client";

import { useMutation, useQuery } from "convex/react";
import { api, type Id } from "@/lib/api";
import { useRun } from "@/lib/useRun";
import { PageHeader, Card, Badge, Button, Notice, Spinner, Note } from "@/components/ui";
import { formatMoney, formatDate } from "@/lib/format";

function tone(status: string) {
  if (status === "approved") return "success" as const;
  if (status === "denied") return "danger" as const;
  return "plum" as const;
}

export default function Protection() {
  const claims = useQuery(api.protection.listAll, {});
  const decide = useMutation(api.protection.decideClaim);
  const { run, busy, error, notice } = useRun();
  const act = (claimId: Id<"protectionClaims">, approve: boolean) =>
    run(`${approve ? "approve" : "deny"}:${claimId}`, () => decide({ claimId, approve }), approve ? "Claim approved — the amount was added to the traveller's wallet credit." : "Claim denied.");

  return (
    <>
      <PageHeader title="Protection claims" subtitle="Adjudicate Kit Protection — a discretionary guarantee, capped, paid to wallet. Never insurance." />
      {!claims ? (
        <Spinner />
      ) : (
        <div className="space-y-6 p-8">
          <Note tone="brand">
            <span>Approving pays the capped amount to the customer&apos;s wallet credit. Payouts are discretionary goodwill,
              not an insurance entitlement.</span>
          </Note>
          {error ? <Notice tone="error">{error}</Notice> : null}
          {notice ? <Notice tone="success">{notice}</Notice> : null}
          <Card className="overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-line text-left text-xs uppercase tracking-wide text-subtle">
                  <th className="px-5 py-3 font-bold">Customer · Kit</th>
                  <th className="px-5 py-3 font-bold">Type</th>
                  <th className="px-5 py-3 font-bold">Filed</th>
                  <th className="px-5 py-3 text-right font-bold">Claimed</th>
                  <th className="px-5 py-3 font-bold">Status</th>
                  <th className="px-5 py-3 text-right font-bold">Action</th>
                </tr>
              </thead>
              <tbody>
                {claims.length === 0 ? (
                  <tr><td colSpan={6} className="px-5 py-10 text-center text-subtle">No claims filed.</td></tr>
                ) : (
                  claims.map((c) => (
                    <tr key={c._id} className="border-b border-line/60">
                      <td className="px-5 py-3">
                        <p className="font-semibold text-ink">{c.customerName}</p>
                        <p className="text-xs text-subtle">{c.tierName}{c.evidenceCount > 0 ? ` · ${c.evidenceCount} photo${c.evidenceCount > 1 ? "s" : ""}` : ""}</p>
                      </td>
                      <td className="px-5 py-3 capitalize text-subtle">{c.type}</td>
                      <td className="px-5 py-3 text-subtle">{formatDate(c.createdAt)}</td>
                      <td className="px-5 py-3 text-right font-bold text-ink">{formatMoney(c.amountClaimedMinor, c.currency)}</td>
                      <td className="px-5 py-3">
                        <Badge tone={tone(c.status)}>{c.status}</Badge>
                        {c.status !== "open" && c.payoutMinor != null ? (
                          <span className="ml-2 text-xs text-subtle">paid {formatMoney(c.payoutMinor, c.currency)}</span>
                        ) : null}
                      </td>
                      <td className="px-5 py-3">
                        {c.status === "open" ? (
                          <div className="flex justify-end gap-2">
                            <Button size="sm" variant="secondary" onClick={() => act(c._id, true)} loading={busy === `approve:${c._id}`} disabled={busy !== null}>Approve</Button>
                            <Button size="sm" variant="danger" onClick={() => act(c._id, false)} loading={busy === `deny:${c._id}`} disabled={busy !== null}>Deny</Button>
                          </div>
                        ) : (
                          <p className="text-right text-xs text-subtle">decided</p>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </Card>
        </div>
      )}
    </>
  );
}
