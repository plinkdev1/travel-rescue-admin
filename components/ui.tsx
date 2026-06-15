"use client";

import React from "react";

// ---- Icons (inline, stroke = currentColor) -------------------------------

export type IconName =
  | "grid" | "receipt" | "key" | "card" | "palette" | "globe" | "shield"
  | "check" | "x" | "plus" | "chevron" | "logout" | "bag" | "spark" | "lock"
  | "coins" | "users" | "tag" | "history" | "star"
  | "node" | "seal" | "sliders" | "umbrella" | "layers";

const PATHS: Record<IconName, React.ReactNode> = {
  grid: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>,
  receipt: <><path d="M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2V3z" /><path d="M8 8h8M8 12h8" /></>,
  key: <><circle cx="8" cy="8" r="4" /><path d="M11 11l8 8M16 16l2-2M19 19l1.5-1.5" /></>,
  card: <><rect x="2" y="5" width="20" height="14" rx="2" /><path d="M2 10h20" /></>,
  palette: <><circle cx="12" cy="12" r="9" /><circle cx="8" cy="9" r="1" /><circle cx="12" cy="7" r="1" /><circle cx="16" cy="9" r="1" /><circle cx="9" cy="14" r="1" /></>,
  globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" /></>,
  shield: <><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z" /><path d="M9 12l2 2 4-4" /></>,
  check: <path d="M5 12l5 5L20 7" />,
  x: <path d="M6 6l12 12M18 6L6 18" />,
  plus: <path d="M12 5v14M5 12h14" />,
  chevron: <path d="M9 6l6 6-6 6" />,
  logout: <><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><path d="M16 17l5-5-5-5M21 12H9" /></>,
  bag: <><path d="M6 8h12l-1 12H7L6 8z" /><path d="M9 8a3 3 0 0 1 6 0" /></>,
  spark: <path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2 2-6z" />,
  lock: <><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></>,
  coins: <><ellipse cx="9" cy="7" rx="6" ry="3" /><path d="M3 7v5c0 1.7 2.7 3 6 3s6-1.3 6-3V7" /><path d="M9 15v2c0 1.7 2.7 3 6 3s6-1.3 6-3v-5c0-1.4-1.9-2.6-4.5-2.9" /></>,
  users: <><circle cx="9" cy="8" r="3" /><path d="M3 20c0-3.3 2.7-5 6-5s6 1.7 6 5" /><path d="M16 5.5a3 3 0 0 1 0 5M21 20c0-2.3-1.2-3.9-3-4.6" /></>,
  tag: <><path d="M3 12l9-9 9 9-9 9-9-9z" /><circle cx="8.5" cy="8.5" r="1.4" /></>,
  history: <><path d="M3 12a9 9 0 1 0 2.6-6.4" /><path d="M3 4v4h4" /><path d="M12 8v4l3 2" /></>,
  star: <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />,
  node: <><circle cx="12" cy="5" r="2.5" /><circle cx="5" cy="19" r="2.5" /><circle cx="19" cy="19" r="2.5" /><path d="M11 7l-4.5 9.7M13 7l4.5 9.7" /></>,
  seal: <><circle cx="12" cy="9" r="5.5" /><path d="M8.5 13L7 21l5-2.2L17 21l-1.5-8" /><path d="M9.7 9l1.6 1.6 3-3.2" /></>,
  sliders: <><path d="M4 8h9M17 8h3M4 16h3M11 16h9" /><circle cx="15" cy="8" r="2" /><circle cx="9" cy="16" r="2" /></>,
  umbrella: <><path d="M12 3v2M3.5 11a8.5 8.5 0 0 1 17 0z" /><path d="M12 11v7a2.5 2.5 0 0 0 5 0" /></>,
  layers: <><path d="M12 3l9 5-9 5-9-5 9-5z" /><path d="M3 13l9 5 9-5M3 17l9 5 9-5" /></>,
};

export function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      {PATHS[name]}
    </svg>
  );
}

// ---- Layout primitives ---------------------------------------------------

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-line bg-white px-8 py-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-ink">{title}</h1>
        {subtitle ? <p className="mt-1 text-sm text-subtle">{subtitle}</p> : null}
      </div>
      {actions ? <div className="flex items-center gap-2">{actions}</div> : null}
    </div>
  );
}

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-card bg-white shadow-card ${className}`}>{children}</div>;
}

export function StatCard({ label, value, sub }: { label: string; value: React.ReactNode; sub?: string }) {
  return (
    <Card className="p-5">
      <p className="text-sm font-medium text-subtle">{label}</p>
      <p className="mt-1 text-3xl font-extrabold tracking-tight text-ink">{value}</p>
      {sub ? <p className="mt-1 text-xs text-subtle">{sub}</p> : null}
    </Card>
  );
}

export function Badge({ children, tone = "neutral" }: { children: React.ReactNode; tone?: "neutral" | "brand" | "success" | "danger" | "plum" }) {
  const tones: Record<string, string> = {
    neutral: "bg-canvas text-subtle",
    brand: "bg-lavender text-brand",
    success: "bg-success-bg text-success",
    danger: "bg-danger-bg text-danger",
    plum: "bg-lavender text-plum",
  };
  return <span className={`inline-flex items-center rounded-pill px-2.5 py-1 text-xs font-bold ${tones[tone]}`}>{children}</span>;
}

export function Button({
  children, onClick, variant = "primary", size = "md", disabled, type = "button",
}: {
  children: React.ReactNode; onClick?: () => void; variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md"; disabled?: boolean; type?: "button" | "submit";
}) {
  const base = "inline-flex items-center justify-center gap-2 rounded-pill font-bold transition disabled:opacity-50";
  const sizes = { sm: "h-9 px-4 text-sm", md: "h-11 px-5 text-[15px]" };
  const variants: Record<string, string> = {
    primary: "bg-brand-cta text-white hover:bg-brand-pressed",
    secondary: "border border-line bg-white text-ink hover:bg-canvas",
    ghost: "text-brand hover:bg-lavender",
    danger: "bg-danger-bg text-danger hover:bg-danger hover:text-white",
  };
  return (
    <button type={type} onClick={onClick} disabled={disabled} className={`${base} ${sizes[size]} ${variants[variant]}`}>
      {children}
    </button>
  );
}

export function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!checked)}
      className={`relative h-7 w-12 rounded-pill transition ${checked ? "bg-brand-cta" : "bg-line"}`}
      aria-pressed={checked}
    >
      <span className={`absolute top-1 h-5 w-5 rounded-pill bg-white shadow transition-all ${checked ? "left-6" : "left-1"}`} />
    </button>
  );
}

export function TextField({
  label, value, onChange, placeholder, type = "text",
}: {
  label?: string; value: string; onChange: (v: string) => void; placeholder?: string; type?: string;
}) {
  return (
    <label className="block">
      {label ? <span className="mb-1 block text-sm font-semibold text-ink">{label}</span> : null}
      <input
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="h-11 w-full rounded-tile border border-line bg-canvas px-3 text-[15px] text-ink outline-none focus:border-brand"
      />
    </label>
  );
}

export function Note({ children, tone = "brand" }: { children: React.ReactNode; tone?: "brand" | "danger" }) {
  const tones = { brand: "bg-lavender text-ink", danger: "bg-danger-bg text-danger" };
  return <div className={`flex items-start gap-2 rounded-tile p-3 text-sm ${tones[tone]}`}>{children}</div>;
}

export function Spinner() {
  return <div className="p-8 text-sm text-subtle">Loading…</div>;
}
