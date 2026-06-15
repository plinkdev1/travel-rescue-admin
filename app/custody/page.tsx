"use client";

import { useQuery } from "convex/react";
import { api } from "@/lib/api";
import { PageHeader, Card, Badge, Spinner } from "@/components/ui";

const HOP_LABEL: Record<string, string> = {
  hub_sealed: "Sealed at hub",
  staged: "Staged at point",
  dispensed: "Dispensed",
  opened_by_customer: "Opened by customer",
  customer_resealed: "Resealed for return",
  received_at_node: "Received at node",
  opened_at_qc: "Opened at QC",
};

function timeLabel(ts: number) {
  const d = new Date(ts);
  return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

export default function Custody() {
  const events = useQuery(api.fulfilment.custodyAudit, { limit: 100 });

  return (
    <>
      <PageHeader title="Custody audit" subtitle="The tamper-evident seal trail — every hop, who handled it, and seal integrity." />
      {!events ? (
        <Spinner />
      ) : (
        <div className="p-8">
          <Card className="overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-line text-left text-xs uppercase tracking-wide text-subtle">
                  <th className="px-5 py-3 font-bold">Hop</th>
                  <th className="px-5 py-3 font-bold">Seal #</th>
                  <th className="px-5 py-3 font-bold">Integrity</th>
                  <th className="px-5 py-3 font-bold">Node</th>
                  <th className="px-5 py-3 font-bold">Handled by</th>
                  <th className="px-5 py-3 font-bold">Evidence</th>
                  <th className="px-5 py-3 text-right font-bold">When</th>
                </tr>
              </thead>
              <tbody>
                {events.length === 0 ? (
                  <tr><td colSpan={7} className="px-5 py-10 text-center text-subtle">No custody events yet — they appear as kits move through the sealed chain.</td></tr>
                ) : (
                  events.map((e: any) => (
                    <tr key={e._id} className="border-b border-line/60">
                      <td className="px-5 py-3 font-semibold text-ink">{HOP_LABEL[e.hop] ?? e.hop}</td>
                      <td className="px-5 py-3 font-mono text-xs text-subtle">{e.sealNumberSeen ?? "—"}</td>
                      <td className="px-5 py-3"><Badge tone={e.sealIntegrity === "ok" ? "success" : "danger"}>{e.sealIntegrity === "ok" ? "seal ✓" : e.sealIntegrity}</Badge></td>
                      <td className="px-5 py-3 text-subtle">
                        {e.nodeName ?? "—"}
                        {e.nodeTrustTier ? <Badge tone={e.nodeTrustTier === "trusted" ? "brand" : "neutral"}>{e.nodeTrustTier === "trusted" ? "trusted" : "sealed-only"}</Badge> : null}
                      </td>
                      <td className="px-5 py-3 text-subtle">{e.actorName ?? "—"}</td>
                      <td className="px-5 py-3 text-subtle">{e.hasPhotos ? "📷 photo" : "—"}</td>
                      <td className="px-5 py-3 text-right text-subtle">{timeLabel(e.at)}</td>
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
