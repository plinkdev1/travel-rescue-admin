"use client";

/**
 * Catalogue authoring — build & evolve the tenant's own catalogue (tiers +
 * optional add-ons / seasonal packages) without touching the seed. Mirrors the
 * fees / monetization page layout. Every write is RBAC-guarded server-side
 * (`tiers:manage` / `catalogue:manage` / `brands:manage`) and scoped to the
 * actor's tenant.
 *
 * Money is integer minor units: inputs are decimals (e.g. 12.50) and converted
 * with Math.round(value * 100); display goes through `formatMoney`. Seasonal
 * windows use date inputs converted to epoch ms.
 */

import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/lib/api";
import { useActor } from "@/app/providers";
import { PageHeader, Card, Badge, Button, Note, Spinner, Icon, TextField, Toggle } from "@/components/ui";
import { formatMoney } from "@/lib/format";

const POSITIONINGS = ["basic", "mid", "premium", "luxury"] as const;
const ADDON_KINDS = ["addon", "package", "seasonal"] as const;
type Positioning = (typeof POSITIONINGS)[number];
type AddOnKind = (typeof ADDON_KINDS)[number];

const toMinor = (v: string) => Math.round(parseFloat(v || "0") * 100);
const fromMinor = (m: number | undefined | null) => ((m ?? 0) / 100).toString();
const toEpoch = (v: string) => (v ? new Date(v).getTime() : undefined);
const fromEpoch = (ms: number | undefined | null) =>
  ms == null ? "" : new Date(ms).toISOString().slice(0, 10);

// Parse a "1, 2, 3" tier-levels string → number[] (empty = all tiers).
const parseLevels = (v: string): number[] =>
  v
    .split(",")
    .map((s) => Number(s.trim()))
    .filter((n) => Number.isFinite(n));

export default function CatalogueManage() {
  const { actorUserId } = useActor();
  const tiers = useQuery(api.catalogueAdmin.listTiersAdmin, actorUserId ? { actorUserId } : "skip");
  const addOns = useQuery(api.catalogueAdmin.listAddOnsAdmin, actorUserId ? { actorUserId } : "skip");

  return (
    <>
      <PageHeader
        title="Tiers & add-ons"
        subtitle="Author your own catalogue — kit tiers and optional paid add-ons / seasonal packages."
      />
      <div className="space-y-6 p-8">
        <Note>
          <Icon name="layers" size={18} />
          <span>
            Tiers are the bookable kit levels travellers choose; <b>add-ons</b> and <b>seasonal packages</b> are
            optional extras priced on top. All amounts are charged in the tenant currency — enter prices as decimals
            (e.g. <b>12.50</b>).
          </span>
        </Note>

        {!actorUserId || tiers === undefined || addOns === undefined ? (
          <Spinner />
        ) : (
          <>
            <TiersSection actorUserId={actorUserId} tiers={tiers} />
            <BrandsSection actorUserId={actorUserId} />
            <AddOnsSection actorUserId={actorUserId} addOns={addOns} />
          </>
        )}
      </div>
    </>
  );
}

// ---- Tiers ----------------------------------------------------------------

function TiersSection({ actorUserId, tiers }: { actorUserId: string; tiers: any[] }) {
  const createTier = useMutation(api.catalogueAdmin.createTier);
  const setActive = useMutation(api.catalogueAdmin.setTierActive);
  const [creating, setCreating] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  return (
    <Card className="overflow-hidden">
      <div className="flex items-center justify-between border-b border-line px-5 py-3">
        <h2 className="text-lg font-extrabold text-ink">Tiers</h2>
        <Button size="sm" onClick={() => { setCreating((v) => !v); setEditingId(null); }}>
          <Icon name="plus" size={16} /> New tier
        </Button>
      </div>

      {creating ? (
        <div className="border-b border-line bg-canvas p-5">
          <TierForm actorUserId={actorUserId} onDone={() => setCreating(false)} create={createTier} />
        </div>
      ) : null}

      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-line text-left text-xs uppercase tracking-wide text-subtle">
            <th className="px-5 py-3 font-bold">Level</th>
            <th className="px-5 py-3 font-bold">Name</th>
            <th className="px-5 py-3 font-bold">Positioning</th>
            <th className="px-5 py-3 font-bold">Daily</th>
            <th className="px-5 py-3 font-bold">Deposit</th>
            <th className="px-5 py-3 font-bold">Active</th>
            <th className="px-5 py-3" />
          </tr>
        </thead>
        <tbody>
          {tiers.length === 0 ? (
            <tr><td colSpan={7} className="px-5 py-6 text-center text-subtle">No tiers yet — create your first.</td></tr>
          ) : null}
          {tiers.map((t) => (
            <RowGroup key={t._id}>
              <tr className="border-b border-line/60">
                <td className="px-5 py-3 font-mono text-subtle">{t.level}</td>
                <td className="px-5 py-3 font-semibold text-ink">
                  {t.name}
                  <p className="text-xs font-normal text-subtle">{t.summary}</p>
                </td>
                <td className="px-5 py-3"><Badge tone="plum">{t.brandPositioning}</Badge></td>
                <td className="px-5 py-3 text-ink">{formatMoney(t.dailyPriceMinor, "EUR")}</td>
                <td className="px-5 py-3 text-ink">{formatMoney(t.depositMinor, "EUR")}</td>
                <td className="px-5 py-3">
                  <Toggle checked={t.active} onChange={(v) => setActive({ actorUserId, tierId: t._id, active: v })} />
                </td>
                <td className="px-5 py-3 text-right">
                  <Button size="sm" variant="secondary" onClick={() => setEditingId(editingId === t._id ? null : t._id)}>
                    {editingId === t._id ? "Close" : "Edit"}
                  </Button>
                </td>
              </tr>
              {editingId === t._id ? (
                <tr className="border-b border-line/60 bg-canvas">
                  <td colSpan={7} className="p-5">
                    <TierForm actorUserId={actorUserId} tier={t} onDone={() => setEditingId(null)} />
                  </td>
                </tr>
              ) : null}
            </RowGroup>
          ))}
        </tbody>
      </table>
    </Card>
  );
}

function TierForm({
  actorUserId, tier, onDone, create,
}: {
  actorUserId: string;
  tier?: any;
  onDone: () => void;
  create?: ReturnType<typeof useMutation>;
}) {
  const update = useMutation(api.catalogueAdmin.updateTier);
  const isEdit = !!tier;
  const [level, setLevel] = useState(isEdit ? String(tier.level) : "");
  const [name, setName] = useState(tier?.name ?? "");
  const [summary, setSummary] = useState(tier?.summary ?? "");
  const [daily, setDaily] = useState(isEdit ? fromMinor(tier.dailyPriceMinor) : "");
  const [deposit, setDeposit] = useState(isEdit ? fromMinor(tier.depositMinor) : "");
  const [positioning, setPositioning] = useState<Positioning>(tier?.brandPositioning ?? "mid");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const valid = name.trim() && summary.trim() && (isEdit || level.trim() !== "");

  const submit = async () => {
    if (!valid || busy) return;
    setBusy(true);
    setError(null);
    try {
      if (isEdit) {
        await update({
          actorUserId,
          tierId: tier._id,
          patch: {
            name: name.trim(),
            summary: summary.trim(),
            dailyPriceMinor: toMinor(daily),
            depositMinor: toMinor(deposit),
            brandPositioning: positioning,
          },
        });
      } else {
        await create!({
          actorUserId,
          level: Number(level),
          name: name.trim(),
          summary: summary.trim(),
          dailyPriceMinor: toMinor(daily),
          depositMinor: toMinor(deposit),
          brandPositioning: positioning,
        });
      }
      onDone();
    } catch {
      setError("Couldn't save — check the fields and try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {!isEdit ? (
          <TextField label="Level" value={level} onChange={setLevel} placeholder="1" type="number" />
        ) : null}
        <TextField label="Name" value={name} onChange={setName} placeholder="Essentials" />
        <TextField label="Summary" value={summary} onChange={setSummary} placeholder="Core rescue basics" />
        <TextField label="Daily price" value={daily} onChange={setDaily} placeholder="12.50" type="number" />
        <TextField label="Deposit" value={deposit} onChange={setDeposit} placeholder="40.00" type="number" />
        <label className="block">
          <span className="mb-1 block text-sm font-semibold text-ink">Brand positioning</span>
          <select
            value={positioning}
            onChange={(e) => setPositioning(e.target.value as Positioning)}
            className="h-11 w-full rounded-tile border border-line bg-canvas px-3 text-[15px] text-ink outline-none focus:border-brand"
          >
            {POSITIONINGS.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
        </label>
      </div>
      {error ? <p className="text-sm font-semibold text-danger">{error}</p> : null}
      <div className="flex gap-2">
        <Button onClick={submit} disabled={!valid || busy}>{busy ? "Saving…" : isEdit ? "Save changes" : "Create tier"}</Button>
        <Button variant="ghost" onClick={onDone}>Cancel</Button>
      </div>
    </div>
  );
}

// ---- Brands ---------------------------------------------------------------

const PARTNERSHIPS = ["paid_placement", "free_supply_for_marketing", "consignment"] as const;
type Partnership = (typeof PARTNERSHIPS)[number];

function BrandsSection({ actorUserId }: { actorUserId: string }) {
  const create = useMutation(api.catalogueAdmin.createBrand);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [partnership, setPartnership] = useState<Partnership>("paid_placement");
  const [levels, setLevels] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);

  const submit = async () => {
    if (!name.trim() || busy) return;
    setBusy(true);
    setError(null);
    setOk(null);
    try {
      await create({
        actorUserId,
        name: name.trim(),
        partnershipType: partnership,
        tierLevelsAllowed: parseLevels(levels),
      });
      setOk(`Brand "${name.trim()}" added — assign it to add-ons or kit items.`);
      setName("");
      setLevels("");
    } catch {
      setError("Couldn't create that brand.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-extrabold text-ink">Partner brands</h2>
        <Button size="sm" variant="secondary" onClick={() => setOpen((v) => !v)}>{open ? "Close" : "Add a brand"}</Button>
      </div>
      <p className="mt-1 text-sm text-subtle">Register sponsor / supply partners that can back tiers and add-ons.</p>
      {open ? (
        <div className="mt-4 space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <TextField label="Brand name" value={name} onChange={setName} placeholder="Núa Basics" />
            <label className="block">
              <span className="mb-1 block text-sm font-semibold text-ink">Partnership</span>
              <select
                value={partnership}
                onChange={(e) => setPartnership(e.target.value as Partnership)}
                className="h-11 w-full rounded-tile border border-line bg-canvas px-3 text-[15px] text-ink outline-none focus:border-brand"
              >
                {PARTNERSHIPS.map((p) => <option key={p} value={p}>{p.replace(/_/g, " ")}</option>)}
              </select>
            </label>
            <TextField label="Allowed tier levels (comma-sep)" value={levels} onChange={setLevels} placeholder="1, 2, 3" />
          </div>
          {error ? <p className="text-sm font-semibold text-danger">{error}</p> : null}
          {ok ? <p className="text-sm font-semibold text-success">{ok}</p> : null}
          <Button onClick={submit} disabled={!name.trim() || busy}>
            <Icon name="plus" size={16} /> {busy ? "Adding…" : "Create brand"}
          </Button>
        </div>
      ) : null}
    </Card>
  );
}

// ---- Add-ons --------------------------------------------------------------

function AddOnsSection({ actorUserId, addOns }: { actorUserId: string; addOns: any[] }) {
  const create = useMutation(api.catalogueAdmin.createAddOn);
  const [creating, setCreating] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  return (
    <Card className="overflow-hidden">
      <div className="flex items-center justify-between border-b border-line px-5 py-3">
        <h2 className="text-lg font-extrabold text-ink">Add-ons & packages</h2>
        <Button size="sm" onClick={() => { setCreating((v) => !v); setEditingId(null); }}>
          <Icon name="plus" size={16} /> New add-on
        </Button>
      </div>

      {creating ? (
        <div className="border-b border-line bg-canvas p-5">
          <AddOnForm actorUserId={actorUserId} onDone={() => setCreating(false)} create={create} />
        </div>
      ) : null}

      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-line text-left text-xs uppercase tracking-wide text-subtle">
            <th className="px-5 py-3 font-bold">Name</th>
            <th className="px-5 py-3 font-bold">Kind</th>
            <th className="px-5 py-3 font-bold">Price</th>
            <th className="px-5 py-3 font-bold">Tiers</th>
            <th className="px-5 py-3 font-bold">Window</th>
            <th className="px-5 py-3 font-bold">Active</th>
            <th className="px-5 py-3" />
          </tr>
        </thead>
        <tbody>
          {addOns.length === 0 ? (
            <tr><td colSpan={7} className="px-5 py-6 text-center text-subtle">No add-ons yet — create your first.</td></tr>
          ) : null}
          {addOns.map((a) => (
            <RowGroup key={a._id}>
              <tr className="border-b border-line/60">
                <td className="px-5 py-3 font-semibold text-ink">
                  {a.name}
                  {a.description ? <p className="text-xs font-normal text-subtle">{a.description}</p> : null}
                </td>
                <td className="px-5 py-3"><Badge tone={a.kind === "seasonal" ? "brand" : "neutral"}>{a.kind}</Badge></td>
                <td className="px-5 py-3 text-ink">{formatMoney(a.priceMinor, a.currency ?? "EUR")}</td>
                <td className="px-5 py-3 text-subtle">{a.tierLevels && a.tierLevels.length ? a.tierLevels.join(", ") : "all"}</td>
                <td className="px-5 py-3 text-xs text-subtle">
                  {a.availableFrom || a.availableUntil
                    ? `${fromEpoch(a.availableFrom) || "—"} → ${fromEpoch(a.availableUntil) || "—"}`
                    : "always"}
                </td>
                <td className="px-5 py-3">{a.active ? <Badge tone="success">active</Badge> : <Badge tone="neutral">off</Badge>}</td>
                <td className="px-5 py-3 text-right">
                  <Button size="sm" variant="secondary" onClick={() => setEditingId(editingId === a._id ? null : a._id)}>
                    {editingId === a._id ? "Close" : "Edit"}
                  </Button>
                </td>
              </tr>
              {editingId === a._id ? (
                <tr className="border-b border-line/60 bg-canvas">
                  <td colSpan={7} className="p-5">
                    <AddOnForm actorUserId={actorUserId} addOn={a} onDone={() => setEditingId(null)} />
                  </td>
                </tr>
              ) : null}
            </RowGroup>
          ))}
        </tbody>
      </table>
    </Card>
  );
}

function AddOnForm({
  actorUserId, addOn, onDone, create,
}: {
  actorUserId: string;
  addOn?: any;
  onDone: () => void;
  create?: ReturnType<typeof useMutation>;
}) {
  const update = useMutation(api.catalogueAdmin.updateAddOn);
  const isEdit = !!addOn;
  const [name, setName] = useState(addOn?.name ?? "");
  const [description, setDescription] = useState(addOn?.description ?? "");
  const [kind, setKind] = useState<AddOnKind>(addOn?.kind ?? "addon");
  const [price, setPrice] = useState(isEdit ? fromMinor(addOn.priceMinor) : "");
  const [levels, setLevels] = useState(addOn?.tierLevels?.length ? addOn.tierLevels.join(", ") : "");
  const [from, setFrom] = useState(fromEpoch(addOn?.availableFrom));
  const [until, setUntil] = useState(fromEpoch(addOn?.availableUntil));
  const [active, setActive] = useState(isEdit ? !!addOn.active : true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const valid = name.trim() !== "" && price.trim() !== "";

  const submit = async () => {
    if (!valid || busy) return;
    setBusy(true);
    setError(null);
    const parsedLevels = parseLevels(levels);
    try {
      if (isEdit) {
        await update({
          actorUserId,
          addOnId: addOn._id,
          patch: {
            name: name.trim(),
            description: description.trim() || undefined,
            priceMinor: toMinor(price),
            tierLevels: parsedLevels.length ? parsedLevels : [],
            availableFrom: toEpoch(from),
            availableUntil: toEpoch(until),
            active,
          },
        });
      } else {
        await create!({
          actorUserId,
          name: name.trim(),
          description: description.trim() || undefined,
          kind,
          priceMinor: toMinor(price),
          tierLevels: parsedLevels.length ? parsedLevels : undefined,
          availableFrom: toEpoch(from),
          availableUntil: toEpoch(until),
        });
      }
      onDone();
    } catch {
      setError("Couldn't save — check the fields and try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <TextField label="Name" value={name} onChange={setName} placeholder="Cold-weather pack" />
        <TextField label="Description" value={description} onChange={setDescription} placeholder="Gloves, beanie, thermal layer" />
        <label className="block">
          <span className="mb-1 block text-sm font-semibold text-ink">Kind</span>
          <select
            value={kind}
            onChange={(e) => setKind(e.target.value as AddOnKind)}
            disabled={isEdit}
            className="h-11 w-full rounded-tile border border-line bg-canvas px-3 text-[15px] text-ink outline-none focus:border-brand disabled:opacity-60"
          >
            {ADDON_KINDS.map((k) => <option key={k} value={k}>{k}</option>)}
          </select>
        </label>
        <TextField label="Price" value={price} onChange={setPrice} placeholder="9.00" type="number" />
        <TextField label="Tier levels (comma-sep, blank = all)" value={levels} onChange={setLevels} placeholder="1, 2" />
        <div className="grid grid-cols-2 gap-3">
          <TextField label="Available from" value={from} onChange={setFrom} type="date" />
          <TextField label="Available until" value={until} onChange={setUntil} type="date" />
        </div>
      </div>
      {isEdit ? (
        <label className="flex items-center gap-2">
          <Toggle checked={active} onChange={setActive} />
          <span className="text-sm font-semibold text-ink">Active</span>
        </label>
      ) : null}
      {error ? <p className="text-sm font-semibold text-danger">{error}</p> : null}
      <div className="flex gap-2">
        <Button onClick={submit} disabled={!valid || busy}>{busy ? "Saving…" : isEdit ? "Save changes" : "Create add-on"}</Button>
        <Button variant="ghost" onClick={onDone}>Cancel</Button>
      </div>
    </div>
  );
}

// React tables can't have a fragment as a direct <tbody> child key target cleanly
// across rows, so group a row + its editor under one fragment.
function RowGroup({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
