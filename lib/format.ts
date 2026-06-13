export function formatMoney(amountMinor: number, currency: string, locale = "en"): string {
  const fmt = new Intl.NumberFormat(locale, { style: "currency", currency });
  const digits = fmt.resolvedOptions().maximumFractionDigits ?? 2;
  return fmt.format(amountMinor / 10 ** digits);
}

export function formatDate(ts: number): string {
  const d = new Date(ts);
  return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
}

export const STATUS_LABEL: Record<string, string> = {
  pending_payment: "Pending payment",
  confirmed: "Confirmed",
  dispatched: "Dispatched",
  picked_up: "Picked up",
  active: "Active",
  return_initiated: "Return started",
  returned: "Returned",
  completed: "Completed",
  cancelled: "Cancelled",
  disputed: "Disputed",
};
