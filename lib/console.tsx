"use client";

import { createContext, useContext } from "react";
import { can, type Me } from "./auth";

const ConsoleContext = createContext<Me | null>(null);

export const ConsoleProvider = ConsoleContext.Provider;

/**
 * The signed-in account, for every page inside the console (`app/(console)`),
 * and a shorthand for "does this account hold that permission?". The answer
 * only decides what a page offers — the backend checks every call again.
 */
export function useConsole(): { me: Me; can: (permission: string) => boolean } {
  const me = useContext(ConsoleContext);
  if (me === null) throw new Error("useConsole() is only available to the pages inside app/(console).");
  return { me, can: (permission) => can(me, permission) };
}
