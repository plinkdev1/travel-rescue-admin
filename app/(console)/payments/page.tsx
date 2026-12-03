"use client";

import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/lib/api";
import { useRun } from "@/lib/useRun";
import { PageHeader, Card, Badge, Button, Modal, Note, Notice, Spinner, Icon } from "@/components/ui";

type ProviderId = "lemonsqueezy" | "stripe" | "paypal";

const META: Record<string, { name: string; blurb: string }> = {
  lemonsqueezy: { name: "Lemon Squeezy", blurb: "Merchant of Record — handles tax, fraud, subscriptions, discount codes & affiliates." },
  stripe: { name: "Stripe", blurb: "Direct processor with marketplace payouts and manual deposit holds." },
  paypal: { name: "PayPal", blurb: "Direct processor — alternative checkout with payouts." },
};

export default function Payments() {
  const data = useQuery(api.admin.getPaymentConfig, {});
  const setProvider = useMutation(api.admin.setPaymentProvider);
  const { run, busy, error, notice } = useRun();
  // Switching the provider changes who takes every payment from now on, so it is asked for twice.
  const [choosing, setChoosing] = useState<ProviderId | null>(null);
  const confirm = async () => {
    if (choosing === null) return;
    const provider = choosing;
    await run("switch", () => setProvider({ provider }), `${META[provider]?.name ?? provider} is now the active provider.`);
    setChoosing(null);
  };

  return (
    <>
      <PageHeader title="Payments" subtitle="Exactly one active provider per tenant — switching replaces the previous one" />
      <div className="space-y-5 p-8">
        <Note>
          <Icon name="card" size={18} />
          <span>The active provider handles <b>all</b> checkout. The hard single-provider rule prevents duplicate payouts — selecting one here disables the others.</span>
        </Note>

        {error ? <Notice tone="error">{error}</Notice> : null}
        {notice ? <Notice tone="success">{notice}</Notice> : null}

        {!data ? (
          <Spinner />
        ) : (
          <div role="radiogroup" aria-label="Active payment provider" className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {data.providers.map((p) => {
              const active = data.config?.activeProvider === p.id;
              const caps = p.capabilities;
              return (
                <Card
                  key={p.id}
                  className={`cursor-pointer p-6 ring-2 transition ${active ? "ring-brand-cta" : "ring-transparent hover:ring-line"}`}
                >
                  <button
                    type="button"
                    role="radio"
                    aria-checked={active}
                    disabled={busy !== null}
                    onClick={() => (active ? undefined : setChoosing(p.id))}
                    className="block w-full text-left"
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

        {choosing !== null ? (
          <Modal
            title={`Make ${META[choosing]?.name ?? choosing} the active provider?`}
            onClose={() => (busy === null ? setChoosing(null) : undefined)}
            footer={
              <>
                <Button variant="secondary" onClick={() => setChoosing(null)} disabled={busy !== null}>Cancel</Button>
                <Button onClick={confirm} loading={busy === "switch"}>Switch provider</Button>
              </>
            }
          >
            <p className="text-sm text-subtle">
              From now on every new payment, deposit hold and payout goes through {META[choosing]?.name ?? choosing}. The provider that is active now is
              switched off — there is never more than one. Bookings already paid stay with the provider that took them.
            </p>
            <p className="text-sm text-subtle">Its keys must be saved under Integrations before it can take live payments.</p>
          </Modal>
        ) : null}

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
