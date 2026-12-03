"use client";

import { useQuery } from "convex/react";
import { api } from "@/lib/api";
import { PageHeader, Card, Badge, Spinner, Icon } from "@/components/ui";
import { formatMoney } from "@/lib/format";

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <Card className="p-5">
      <p className="text-xs font-bold uppercase tracking-wide text-subtle">{label}</p>
      <p className="mt-1 text-2xl font-extrabold text-ink">{value}</p>
      {sub ? <p className="text-xs text-subtle">{sub}</p> : null}
    </Card>
  );
}

export default function BrandPortal() {
  const portal = useQuery(api.admin.brandPortal, {});

  return (
    <>
      <PageHeader title="Brand portal" subtitle="Your brand, your sponsored items in the catalogue, and how they perform." />
      {!portal ? (
        <div className="p-8"><Spinner /></div>
      ) : (
        <div className="space-y-6 p-8">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <Stat label="Placements" value={String(portal.analytics.placements)} sub="reservations featuring your items" />
            <Stat label="Tiers featured" value={String(portal.analytics.tiersFeatured)} />
            <Stat label="Sponsored items" value={`${portal.analytics.sponsoredItems} / ${portal.analytics.totalItems}`} />
            <Stat
              label="Your revenue share"
              value={portal.analytics.byCurrency.length ? portal.analytics.byCurrency.map((c) => formatMoney(c.brandShareMinor, c.currency)).join(" · ") : "—"}
              sub={`${(portal.analytics.brandShareBps / 100).toFixed(1)}% of ${portal.analytics.byCurrency.length ? portal.analytics.byCurrency.map((c) => formatMoney(c.grossFeaturedMinor, c.currency)).join(" · ") : "nothing yet"} featured`}
            />
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <Card className="p-6 lg:col-span-1">
              <h2 className="mb-3 text-lg font-extrabold text-ink">Your brands</h2>
              {portal.brands.length === 0 ? (
                <p className="text-sm text-subtle">No brands linked to your account yet.</p>
              ) : (
                <div className="space-y-3">
                  {portal.brands.map((b) => (
                    <div key={b._id} className="rounded-tile bg-canvas p-4">
                      <div className="flex items-center justify-between">
                        <p className="font-bold text-ink">{b.name}</p>
                        <Badge tone={b.status === "active" ? "success" : "neutral"}>{b.status}</Badge>
                      </div>
                      <p className="mt-1 text-xs capitalize text-subtle">{b.partnershipType.replace(/_/g, " ")} · {b.itemCount} items</p>
                      <div className="mt-2 flex flex-wrap gap-1">
                        {b.tierLevelsAllowed.map((l: number) => (
                          <span key={l} className="rounded-pill bg-white px-2 py-0.5 text-xs font-semibold text-subtle">Tier {l}</span>
                        ))}
                        {b.analyticsOptIn ? <Badge tone="brand">analytics on</Badge> : null}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            <Card className="overflow-hidden lg:col-span-2">
              <div className="border-b border-line px-6 py-4">
                <h2 className="text-lg font-extrabold text-ink">Catalogue items</h2>
              </div>
              {portal.items.length === 0 ? (
                <p className="p-6 text-sm text-subtle">No items contributed yet.</p>
              ) : (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-line text-left text-xs uppercase tracking-wide text-subtle">
                      <th className="px-6 py-3 font-bold">Item</th>
                      <th className="px-6 py-3 font-bold">Category</th>
                      <th className="px-6 py-3 font-bold">Placement</th>
                    </tr>
                  </thead>
                  <tbody>
                    {portal.items.map((it) => (
                      <tr key={it._id} className="border-b border-line/60">
                        <td className="px-6 py-3 font-semibold text-ink">{it.name}</td>
                        <td className="px-6 py-3 capitalize text-subtle">{it.category}</td>
                        <td className="px-6 py-3">{it.isSponsored ? <Badge tone="plum">sponsored</Badge> : <Badge tone="neutral">supply</Badge>}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </Card>
          </div>

          <div className="flex items-start gap-2 rounded-tile bg-lavender p-4 text-sm text-ink">
            <Icon name="spark" size={18} />
            <p>Sponsored analytics are read-only here. Catalogue contribution (proposing items for tiers) is gated by your <span className="font-bold">catalogue:manage</span> permission and routes to admin review.</p>
          </div>
        </div>
      )}
    </>
  );
}
