"use client";

import { usePaginatedQuery } from "convex/react";
import { api } from "@/lib/api";
import { useActor } from "@/app/providers";
import { useT } from "@/lib/i18n";
import { PageHeader, Card, Badge, Button, Spinner } from "@/components/ui";

function when(ts: number) {
  return new Date(ts).toLocaleString("en", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
}

export default function Audit() {
  const { actorUserId } = useActor();
  const { t: tr } = useT();
  const { results: rows, status, loadMore } = usePaginatedQuery(
    api.admin.listAuditLogsPaged,
    actorUserId ? { actorUserId } : "skip",
    { initialNumItems: 30 },
  );

  return (
    <>
      <PageHeader title={tr("aAudit")} subtitle="Every privileged action, server-side and attributable" />
      <div className="p-8">
        {status === "LoadingFirstPage" ? (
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
            {status === "CanLoadMore" || status === "LoadingMore" ? (
              <div className="border-t border-line p-3 text-center">
                <Button size="sm" variant="secondary" disabled={status === "LoadingMore"} onClick={() => loadMore(30)}>
                  {status === "LoadingMore" ? "Loading…" : "Load more"}
                </Button>
              </div>
            ) : null}
          </Card>
        )}
      </div>
    </>
  );
}
