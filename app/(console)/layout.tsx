import { ConsoleGate } from "@/components/ConsoleGate";

/**
 * Every page in this folder needs a signed-in account with a role in the
 * console, and the permission of the page itself. The gate draws the console
 * frame around the page, or says why the page is not shown (the folder name is
 * not part of the address: `app/(console)/users/page.tsx` is `/users`).
 */
export default function ConsoleLayout({ children }: { children: React.ReactNode }) {
  return <ConsoleGate>{children}</ConsoleGate>;
}
