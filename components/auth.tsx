"use client";

import React from "react";
import { Icon } from "./ui";

/**
 * The frame every sign-in page shares: the brand mark, a title, and the content
 * in a narrow card in the middle of the page.
 */
export function AuthCard({ brand, title, subtitle, children }: { brand?: string; title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas p-6">
      <div className="w-full max-w-md rounded-card bg-white p-8 shadow-card">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-pill bg-brand text-white">
            <Icon name="bag" size={22} />
          </div>
          <p className="text-base font-extrabold text-ink">{brand ?? "Travel Rescue"} · Console</p>
        </div>
        <h1 className="text-2xl font-extrabold tracking-tight text-ink">{title}</h1>
        {subtitle ? <p className="mt-1 text-[15px] text-subtle">{subtitle}</p> : null}
        <div className="mt-6 space-y-4">{children}</div>
      </div>
    </div>
  );
}

/** A full-page "working on it". */
export function FullPageSpinner({ label }: { label?: string }) {
  return (
    <div role="status" className="flex min-h-screen flex-col items-center justify-center gap-3 bg-canvas text-sm text-subtle">
      <span className="h-7 w-7 animate-spin rounded-pill border-[3px] border-brand border-t-transparent" aria-hidden />
      {label ?? null}
    </div>
  );
}

/** A line of text that acts as a button. */
export function TextLink({ children, onClick, disabled }: { children: React.ReactNode; onClick?: () => void; disabled?: boolean }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} className="text-sm font-bold text-brand hover:underline disabled:opacity-50">
      {children}
    </button>
  );
}
