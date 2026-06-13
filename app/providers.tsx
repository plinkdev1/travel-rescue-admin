"use client";

import React, { createContext, useContext } from "react";
import { ConvexProvider, useQuery } from "convex/react";
import { convex } from "@/lib/convex";
import { api } from "@/lib/api";
import { I18nProvider } from "@/lib/i18n";

type Actor = { actorUserId?: string; adminName?: string; roles?: string[]; loading: boolean };
const ActorContext = createContext<Actor>({ loading: true });
export const useActor = () => useContext(ActorContext);

function ActorGate({ children }: { children: React.ReactNode }) {
  const admin = useQuery(api.admin.getDemoAdmin, {});
  const value: Actor = {
    actorUserId: admin?._id,
    adminName: admin?.name,
    roles: admin?.roles,
    loading: admin === undefined,
  };
  return <ActorContext.Provider value={value}>{children}</ActorContext.Provider>;
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <I18nProvider>
      <ConvexProvider client={convex}>
        <ActorGate>{children}</ActorGate>
      </ConvexProvider>
    </I18nProvider>
  );
}
