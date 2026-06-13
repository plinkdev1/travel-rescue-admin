"use client";

import { useQuery } from "convex/react";
import { api } from "@/lib/api";
import { useActor } from "@/app/providers";
import { useT } from "@/lib/i18n";
import { PageHeader, Card, Badge, Spinner } from "@/components/ui";

function when(ts: number) {
  return new Date(ts).toLocaleString("en", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
}

export default function Audit() {
  const { actorUserId } = useActor();
  const { t: tr } = useT();
  const rows = useQuery(api.admin.listAuditLogs, actorUserId ? { actorUserId } : "skip");

  return (
    <>
      <PageHeader title={tr("aAudit")} subtitle="Every privileged action, server-side and attributable" />
      <div className="p-8">
        {!rows ? (
          <Spinner />
        ) : rows.length === 0 ? (
          <Card className="p-8 text-sm text-subtle">No audit entries yet.</Card>
        ) : (
          <Card className="overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-line text-left text-xs uppercase tracking-wide text-subtle">
                  <th className="px-5 py-3 font-bold">Action</th>
                  <th className="px-5 py-3 font-bold">Entity</th>
                  <th className="px-5 py-3 font-bold">Actor</th>
                  <th className="px-5 py-3 text-right font-bold">When</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r: any) => (
                  <tr key={r._id} className="border-b border-line/60">
                    <td className="px-5 py-3"><Badge tone="brand">{r.action}</Badge></td>
                    <td className="px-5 py-3 text-subtle">{r.entityType}</td>
                    <td className="px-5 py-3 font-semibold text-ink">{r.actorName}</td>
                    <td className="px-5 py-3 text-right text-subtle">{when(r.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        )}
      </div>
    </>
  );
}
