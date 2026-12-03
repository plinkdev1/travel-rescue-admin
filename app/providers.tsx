"use client";

import React from "react";
import { AuthProvider } from "@/lib/auth";
import { I18nProvider } from "@/lib/i18n";

/**
 * What every page needs: the language, and the session (which also connects the
 * console to the backend). Which pages need a signed-in account is decided in
 * `app/(console)/layout.tsx`; the sign-in pages live in `app/(auth)`.
 */
export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <I18nProvider>
      <AuthProvider>{children}</AuthProvider>
    </I18nProvider>
  );
}
