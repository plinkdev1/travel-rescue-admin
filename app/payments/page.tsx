"use client";

import { useMutation, useQuery } from "convex/react";
import { api } from "@/lib/api";
import { useActor } from "@/app/providers";
import { PageHeader, Card, Badge, Note, Spinner, Icon } from "@/components/ui";

const META: Record<string, { name: string; blurb: string }> = {
  lemonsqueezy: { name: "Lemon Squeezy", blurb: "Merchant of Record — handles tax, fraud, subscriptions, discount codes & affiliates." },
  stripe: { name: "Stripe", blurb: "Direct processor with marketplace payouts and manual deposit holds." },
  paypal: { name: "PayPal", blurb: "Direct processor — alternative checkout with payouts." },
};

export default function Payments() {
  const { actorUserId } = useActor();
  const data = useQuery(api.admin.getPaymentConfig, actorUserId ? { actorUserId } : "skip");
  const setProvider = useMutation(api.admin.setPaymentProvider);

  return (
    <>
      <PageHeader title="Payments" subtitle="Exactly one active provider per tenant — switching replaces the previous one" />
      <div className="space-y-5 p-8">
        <Note>
          <Icon name="card" size={18} />
          <span>The active provider handles <b>all</b> checkout. The hard single-provider rule prevents duplicate payouts — selecting one here disables the others.</span>
        </Note>

        {!data ? (
          <Spinner />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {data.providers.map((p: any) => {
              const active = data.config?.activeProvider === p.id;
              const caps = p.capabilities;
              return (
                <Card
                  key={p.id}
                  className={`cursor-pointer p-6 ring-2 transition ${active ? "ring-brand-cta" : "ring-transparent hover:ring-line"}`}
                >
                  <button
                    onClick={() => actorUserId && setProvider({ actorUserId, provider: p.id })}
                    className="block w-full text-left"
                    disabled={!actorUserId}
                  >
                    <div className="mb-2 flex items-center justify-between">
                      <h3 className="text-lg font-extrabold capitalize text-ink">{META[p.id]?.name ?? p.id}</h3>
                      <span className={`flex h-6 w-6 items-center justify-center rounded-pill border-2 ${active ? "border-brand-cta bg-brand-cta text-white" : "border-line text-transparent"}`}>
                        <Icon name="check" size={14} />
                      </span>
                    </div>
                    {caps.merchantOfRecord ? <Badge tone="success">Merchant of Record</Badge> : <Badge tone="brand">Direct processor</Badge>}
                    <p className="mt-3 text-sm text-subtle">{META[p.id]?.blurb}</p>
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {caps.subscriptions ? <Cap label="Subscriptions" /> : null}
                      {caps.discountCodes ? <Cap label="Discount codes" /> : null}
                      {caps.referrals ? <Cap label="Referrals" /> : null}
                      {caps.marketplacePayouts ? <Cap label="Payouts" /> : null}
                      {caps.depositHolds ? <Cap label="Deposit holds" /> : null}
                    </div>
                  </button>
                </Card>
              );
            })}
          </div>
        )}

        {data?.config ? (
          <Card className="p-6">
            <h2 className="mb-3 text-lg font-extrabold text-ink">Active configuration</h2>
            <div className="grid grid-cols-2 gap-3 text-sm md:grid-cols-4">
              <Field label="Provider" value={data.config.activeProvider} />
              <Field label="Merchant of Record" value={data.config.merchantOfRecord ? "Yes" : "No"} />
              <Field label="Subscriptions" value={data.config.subscriptionsEnabled ? "On" : "Off"} />
              <Field label="Discount codes" value={data.config.discountCodesEnabled ? "On" : "Off"} />
              <Field label="Referrals" value={data.config.referralsEnabled ? "On" : "Off"} />
              <Field label="Fraud prevention" value={data.config.fraudPreventionEnabled ? "On" : "Off"} />
            </div>
          </Card>
        ) : null}
      </div>
    </>
  );
}

function Cap({ label }: { label: string }) {
  return <span className="rounded-pill bg-canvas px-2.5 py-1 text-xs font-semibold text-subtle">{label}</span>;
}
function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs uppercase tracking-wide text-subtle">{label}</p>
      <p className="mt-0.5 font-bold capitalize text-ink">{value}</p>
    </div>
  );
}
