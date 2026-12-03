"use client";

import React from "react";

// ---- Icons (inline, stroke = currentColor) -------------------------------

export type IconName =
  | "grid" | "receipt" | "key" | "card" | "palette" | "globe" | "shield"
  | "check" | "x" | "plus" | "chevron" | "logout" | "bag" | "spark" | "lock"
  | "coins" | "users" | "tag" | "history" | "star"
  | "node" | "seal" | "sliders" | "umbrella" | "layers"
  | "mail" | "alert" | "info" | "user" | "refresh" | "send" | "ban" | "device" | "download";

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
  mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></>,
  alert: <><circle cx="12" cy="12" r="9" /><path d="M12 7.5v5.5M12 16.5v.01" /></>,
  info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5.5M12 7.5v.01" /></>,
  user: <><circle cx="12" cy="8" r="3.5" /><path d="M5 20c0-3.6 3.1-5.5 7-5.5s7 1.9 7 5.5" /></>,
  refresh: <><path d="M20 12a8 8 0 1 1-2.6-5.9" /><path d="M20 4v5h-5" /></>,
  send: <path d="M21 3L10 14M21 3l-7 18-4-7-7-4 18-7z" />,
  ban: <><circle cx="12" cy="12" r="9" /><path d="M5.7 5.7l12.6 12.6" /></>,
  device: <><rect x="7" y="2.5" width="10" height="19" rx="2.5" /><path d="M11 18.5h2" /></>,
  download: <><path d="M12 4v11M7.5 11l4.5 4.5 4.5-4.5" /><path d="M5 20h14" /></>,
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
  children, onClick, variant = "primary", size = "md", disabled, loading, full, type = "button",
}: {
  children: React.ReactNode; onClick?: () => void; variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md"; disabled?: boolean;
  /** Shows that the action is running and blocks a second click. */
  loading?: boolean;
  /** Stretch to the width of the container. */
  full?: boolean;
  type?: "button" | "submit";
}) {
  const base = "inline-flex items-center justify-center gap-2 rounded-pill font-bold transition disabled:cursor-not-allowed disabled:opacity-50";
  const sizes = { sm: "h-9 px-4 text-sm", md: "h-11 px-5 text-[15px]" };
  const variants: Record<string, string> = {
    primary: "bg-brand-cta text-white hover:bg-brand-pressed",
    secondary: "border border-line bg-white text-ink hover:bg-canvas",
    ghost: "text-brand hover:bg-lavender",
    danger: "bg-danger-bg text-danger hover:bg-danger hover:text-white",
  };
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled === true || loading === true}
      aria-busy={loading === true}
      className={`${base} ${sizes[size]} ${variants[variant]} ${full ? "w-full" : ""}`}
    >
      {loading ? <span className="h-4 w-4 animate-spin rounded-pill border-2 border-current border-t-transparent" aria-hidden /> : null}
      {children}
    </button>
  );
}

export function Toggle({ checked, onChange, label, disabled }: { checked: boolean; onChange: (v: boolean) => void; label?: string; disabled?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative h-7 w-12 shrink-0 rounded-pill transition disabled:cursor-not-allowed disabled:opacity-50 ${checked ? "bg-brand-cta" : "bg-line"}`}
    >
      <span className={`absolute top-1 h-5 w-5 rounded-pill bg-white shadow transition-all ${checked ? "left-6" : "left-1"}`} />
    </button>
  );
}

export function TextField({
  label, value, onChange, placeholder, type = "text", hint, error, autoComplete, name, disabled, onEnter, inputMode, maxLength,
}: {
  label?: string; value: string; onChange: (v: string) => void; placeholder?: string; type?: string;
  hint?: string; error?: string | null; autoComplete?: string; name?: string; disabled?: boolean;
  /** Called when Enter is pressed in the field. */
  onEnter?: () => void;
  inputMode?: "text" | "email" | "tel" | "numeric" | "decimal" | "url";
  maxLength?: number;
}) {
  return (
    <label className="block">
      {label ? <span className="mb-1 block text-sm font-semibold text-ink">{label}</span> : null}
      <input
        type={type}
        name={name}
        value={value}
        placeholder={placeholder}
        autoComplete={autoComplete}
        inputMode={inputMode}
        maxLength={maxLength}
        disabled={disabled}
        aria-invalid={error ? true : undefined}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={onEnter ? (e) => e.key === "Enter" && onEnter() : undefined}
        className={`h-11 w-full rounded-tile border bg-canvas px-3 text-[15px] text-ink outline-none focus:border-brand disabled:opacity-60 ${error ? "border-danger" : "border-line"}`}
      />
      {error ? <span className="mt-1 block text-xs font-semibold text-danger">{error}</span> : hint ? <span className="mt-1 block text-xs text-subtle">{hint}</span> : null}
    </label>
  );
}

/** A password input with a show / hide control. */
export function PasswordField({
  label, value, onChange, hint, autoComplete, onEnter, showLabel = "Show", hideLabel = "Hide",
}: {
  label: string; value: string; onChange: (v: string) => void; hint?: string; autoComplete?: string;
  onEnter?: () => void; showLabel?: string; hideLabel?: string;
}) {
  const [revealed, setRevealed] = React.useState(false);
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-semibold text-ink">{label}</span>
      <span className="flex h-11 items-center gap-2 rounded-tile border border-line bg-canvas pr-3 focus-within:border-brand">
        <input
          type={revealed ? "text" : "password"}
          aria-label={label}
          value={value}
          autoComplete={autoComplete}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={onEnter ? (e) => e.key === "Enter" && onEnter() : undefined}
          className="h-full min-w-0 flex-1 rounded-tile bg-transparent px-3 text-[15px] text-ink outline-none"
        />
        <button type="button" onClick={() => setRevealed((v) => !v)} aria-label={revealed ? `${hideLabel} ${label.toLowerCase()}` : `${showLabel} ${label.toLowerCase()}`} className="text-sm font-bold text-brand">
          {revealed ? hideLabel : showLabel}
        </button>
      </span>
      {hint ? <span className="mt-1 block text-xs text-subtle">{hint}</span> : null}
    </label>
  );
}

export function Note({ children, tone = "brand" }: { children: React.ReactNode; tone?: "brand" | "danger" }) {
  const tones = { brand: "bg-lavender text-ink", danger: "bg-danger-bg text-danger" };
  return <div className={`flex items-start gap-2 rounded-tile p-3 text-sm ${tones[tone]}`}>{children}</div>;
}

/** An inline message: something went wrong, something worked, or something to know. */
export function Notice({ tone = "info", title, children }: { tone?: "info" | "success" | "error"; title?: string; children?: React.ReactNode }) {
  const tones = {
    info: { box: "bg-lavender text-plum", icon: "info" as IconName },
    success: { box: "bg-success-bg text-success", icon: "check" as IconName },
    error: { box: "bg-danger-bg text-danger", icon: "alert" as IconName },
  };
  return (
    <div role={tone === "error" ? "alert" : "status"} className={`flex items-start gap-2.5 rounded-tile px-3.5 py-3 text-sm ${tones[tone].box}`}>
      <span className="mt-0.5 shrink-0"><Icon name={tones[tone].icon} size={18} /></span>
      <div className="min-w-0 flex-1">
        {title ? <p className="font-bold">{title}</p> : null}
        <div className="font-medium">{children}</div>
      </div>
    </div>
  );
}

/** Mutually exclusive choices, side by side. */
export function Segmented<T extends string>({ value, options, onChange }: { value: T; options: { value: T; label: string }[]; onChange: (value: T) => void }) {
  return (
    <div role="tablist" className="flex rounded-pill bg-canvas p-1">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="tab"
          aria-selected={option.value === value}
          onClick={() => onChange(option.value)}
          className={`h-10 flex-1 rounded-pill text-sm font-bold transition ${option.value === value ? "bg-white text-ink shadow-card" : "text-subtle hover:text-ink"}`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

/** A dialog over the page. Closes on Escape and on a click outside it. */
export function Modal({ title, onClose, children, footer }: { title: string; onClose: () => void; children: React.ReactNode; footer?: React.ReactNode }) {
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-label={title} className="flex max-h-[90vh] w-full max-w-lg flex-col rounded-card bg-white shadow-pop">
        <div className="flex items-center justify-between gap-4 border-b border-line px-6 py-4">
          <h2 className="text-lg font-extrabold text-ink">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="flex h-8 w-8 items-center justify-center rounded-pill text-subtle hover:bg-canvas hover:text-ink">
            <Icon name="x" size={18} />
          </button>
        </div>
        <div className="space-y-4 overflow-y-auto px-6 py-5">{children}</div>
        {footer ? <div className="flex flex-wrap justify-end gap-2 border-t border-line px-6 py-4">{footer}</div> : null}
      </div>
    </div>
  );
}

export function EmptyState({ icon = "info", title, children }: { icon?: IconName; title: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2 px-6 py-12 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-pill bg-lavender text-plum"><Icon name={icon} size={22} /></span>
      <p className="font-bold text-ink">{title}</p>
      {children ? <div className="max-w-md text-sm text-subtle">{children}</div> : null}
    </div>
  );
}

export function Spinner({ label = "Loading…" }: { label?: string }) {
  return (
    <div role="status" className="flex items-center gap-3 p-8 text-sm text-subtle">
      <span className="h-5 w-5 animate-spin rounded-pill border-2 border-brand border-t-transparent" aria-hidden />
      {label}
    </div>
  );
}
