"use client";

import { useCallback, useState } from "react";
import { errorMessage } from "./errors";
import { useT } from "./i18n";

/**
 * Running an action from a button: one at a time, with the reason shown in
 * words when the backend refuses and an optional message when it works.
 *
 *   const { run, busy, error, notice } = useRun();
 *   <Button loading={busy === "refund"} onClick={() => run("refund", () => refund({ reservationId }), "Refunded.")} />
 */
export function useRun() {
  const { t: tr } = useT();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const run = useCallback(
    async (key: string, action: () => Promise<unknown>, done?: string): Promise<boolean> => {
      if (busy !== null) return false;
      setBusy(key);
      setError(null);
      setNotice(null);
      try {
        await action();
        if (done !== undefined) setNotice(done);
        return true;
      } catch (cause) {
        setError(errorMessage(tr, cause));
        return false;
      } finally {
        setBusy(null);
      }
    },
    [busy, tr],
  );
  const clear = useCallback(() => {
    setError(null);
    setNotice(null);
  }, []);

  return { run, busy, error, notice, clear };
}
