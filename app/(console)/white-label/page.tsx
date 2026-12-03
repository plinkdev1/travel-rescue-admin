"use client";

import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/lib/api";
import { useConsole } from "@/lib/console";
import { useRun } from "@/lib/useRun";
import { PageHeader, Card, Button, Note, Notice, Spinner, Icon } from "@/components/ui";

type ButtonStyle = "pill" | "rounded" | "square";

function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <span className="mb-1 block text-sm font-semibold text-ink">{label}</span>
      <div className="flex items-center gap-2">
        <input type="color" value={value} onChange={(e) => onChange(e.target.value)} className="h-11 w-12 rounded-tile border border-line" />
        <input value={value} onChange={(e) => onChange(e.target.value)} className="h-11 flex-1 rounded-tile border border-line bg-canvas px-3 font-mono text-sm" />
      </div>
    </div>
  );
}

function Editor({ initialTokens, initialButton, brandName }: { initialTokens: Record<string, string>; initialButton: ButtonStyle; brandName: string }) {
  const update = useMutation(api.admin.updateTheme);
  const { run, busy, error, notice } = useRun();
  const [primary, setPrimary] = useState(initialTokens["brand/primary"] ?? "#4F46E5");
  const [cta, setCta] = useState(initialTokens["brand/cta"] ?? "#5B52F0");
  const [plum, setPlum] = useState(initialTokens["accent/plum"] ?? "#5C1A46");
  const [lavender, setLavender] = useState(initialTokens["surface/lavender"] ?? "#ECEAFE");
  const [button, setButton] = useState<ButtonStyle>(initialButton);

  const radius = button === "pill" ? 999 : button === "rounded" ? 16 : 6;
  const onSave = () =>
    run(
      "save",
      () =>
        update({
          theme: {
            // Keep the tokens this editor does not show.
            tokens: { ...initialTokens, "brand/primary": primary, "brand/cta": cta, "accent/plum": plum, "surface/lavender": lavender },
            buttonStyle: button,
          },
        }),
      "Theme saved — the apps pick it up straight away.",
    );

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <Card className="space-y-4 p-6 lg:col-span-2">
        <h2 className="text-lg font-extrabold text-ink">Brand tokens</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <ColorField label="Primary (chrome)" value={primary} onChange={setPrimary} />
          <ColorField label="CTA (buttons)" value={cta} onChange={setCta} />
          <ColorField label="Accent (plum)" value={plum} onChange={setPlum} />
          <ColorField label="Surface (lavender)" value={lavender} onChange={setLavender} />
        </div>
        <div>
          <span className="mb-1 block text-sm font-semibold text-ink">Button shape</span>
          <div className="inline-flex rounded-pill border border-line p-0.5">
            {(["pill", "rounded", "square"] as const).map((b) => (
              <button key={b} type="button" aria-pressed={button === b} onClick={() => setButton(b)} className={`rounded-pill px-4 py-1.5 text-sm font-bold capitalize ${button === b ? "bg-brand-cta text-white" : "text-subtle"}`}>
                {b}
              </button>
            ))}
          </div>
        </div>
        {error ? <Notice tone="error">{error}</Notice> : null}
        {notice ? <Notice tone="success">{notice}</Notice> : null}
        <Button onClick={onSave} loading={busy === "save"}>Save theme</Button>
      </Card>

      <Card className="overflow-hidden">
        <div className="px-5 py-3 text-xs font-bold uppercase tracking-wide text-subtle">Live preview</div>
        <div className="flex items-center gap-2 px-5 py-4" style={{ background: primary }}>
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-white" style={{ color: primary }}>
            <Icon name="bag" size={16} />
          </div>
          <span className="text-lg font-extrabold lowercase text-white">{brandName}</span>
        </div>
        <div className="space-y-3 p-5">
          <div className="rounded-tile p-4" style={{ background: lavender }}>
            <p className="text-sm font-bold" style={{ color: plum }}>Traveller&apos;s choice</p>
            <p className="text-sm text-ink">Near Praça do Comércio · €19.95/day</p>
          </div>
          <div className="flex h-12 items-center justify-center font-bold text-white" style={{ background: cta, borderRadius: radius }}>
            Reserve this spot
          </div>
        </div>
      </Card>
    </div>
  );
}

export default function WhiteLabel() {
  const { me } = useConsole();
  // The theme of the signed-in account's own business.
  const theme = useQuery(api.tenants.getTheme, me.tenant ? { tenantId: me.tenant._id } : "skip");

  return (
    <>
      <PageHeader title="White-label" subtitle="Reskin every app from here — colours, button shape, logos. No code." />
      <div className="space-y-4 p-8">
        <Note>
          <Icon name="palette" size={18} />
          <span>The traveller and provider apps read this theme from the backend when they open — a rebrand without touching their code.</span>
        </Note>
        {theme === undefined ? (
          <Spinner />
        ) : (
          <Editor initialTokens={theme.theme?.tokens ?? {}} initialButton={theme.buttonStyle} brandName={theme.brandName} />
        )}
      </div>
    </>
  );
}
