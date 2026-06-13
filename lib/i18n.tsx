"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { t as translate, isRtl, locales, type Catalogue } from "./locale";

type Ctx = { locale: string; setLocale: (l: string) => void };
const I18nContext = createContext<Ctx>({ locale: "en", setLocale: () => {} });

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState("en");
  useEffect(() => {
    const s = typeof window !== "undefined" ? window.localStorage.getItem("rebound-admin-locale") : null;
    if (s) setLocaleState(s);
  }, []);
  const setLocale = (l: string) => {
    setLocaleState(l);
    try {
      window.localStorage.setItem("rebound-admin-locale", l);
    } catch {}
    if (typeof document !== "undefined") document.documentElement.dir = isRtl(l) ? "rtl" : "ltr";
  };
  return <I18nContext.Provider value={{ locale, setLocale }}>{children}</I18nContext.Provider>;
}

export function useT() {
  const { locale, setLocale } = useContext(I18nContext);
  return {
    t: (k: keyof Catalogue, v?: Record<string, string | number>) => translate(locale, k, v),
    locale,
    setLocale,
    locales,
    rtl: isRtl(locale),
  };
}
