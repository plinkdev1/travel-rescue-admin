"use client";

import { useQuery } from "convex/react";
import { api } from "@/lib/api";
import { useActor } from "@/app/providers";
import { PageHeader, Card, Badge, Note, Spinner, Icon } from "@/components/ui";

const TYPE_META: Record<string, { label: string; tone: "brand" | "plum" | "success" }> = {
  spot: { label: "Spot (fixed)", tone: "brand" },
  agent: { label: "Agent (flexible)", tone: "brand" },
  driver: { label: "Driver", tone: "plum" },
  servicer: { label: "Servicer", tone: "success" },
};

export default function Providers() {
  const { actorUserId } = useActor();
  const providers = useQuery(api.admin.listProviders, actorUserId ? { actorUserId } : "skip");

  const groups = ["spot", "agent", "driver", "servicer"];

  return (
    <>
      <PageHeader title="Providers" subtitle="Spots, agents, drivers and servicers — capabilities, ratings, status" />
      <div className="space-y-6 p-8">
        <Note>
          <Icon name="users" size={18} />
          <span>Providers pick their <b>type</b> and <b>capabilities</b> at signup in the partner / driver / servicer apps. Each capability gates which payouts they can earn (handover, intake, delivery, pickup, storage, servicing).</span>
        </Note>
        {!providers ? (
          <Spinner />
        ) : (
          groups.map((g) => {
            const list = providers.filter((p: any) => p.type === g);
            if (list.length === 0) return null;
            return (
              <div key={g}>
                <h2 className="mb-3 text-lg font-extrabold text-ink">{TYPE_META[g]?.label ?? g}</h2>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {list.map((p: any) => (
                    <Card key={p._id} className="p-5">
                      <div className="flex items-center justify-between">
                        <h3 className="font-bold text-ink">{p.name}</h3>
                        <Badge tone={TYPE_META[p.type]?.tone ?? "neutral"}>{p.type}</Badge>
                      </div>
                      <div className="mt-2 flex items-center gap-1 text-sm">
                        <Icon name="spark" size={14} />
                        <span className="font-bold text-ink">{p.ratingAvg}</span>
                        <span className="text-subtle">({p.ratingCount})</span>
                        <span className="mx-1 text-subtle">·</span>
                        <Badge tone={p.status === "active" ? "success" : "neutral"}>{p.status}</Badge>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {[...p.capabilities, ...p.serviceTypes].map((c: string) => (
                          <span key={c} className="rounded-pill bg-canvas px-2.5 py-1 text-xs font-semibold text-subtle">{c}</span>
                        ))}
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            );
          })
        )}
      </div>
    </>
  );
}
