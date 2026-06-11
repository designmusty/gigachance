// Returns the ISO week Monday for Europe/Zurich — mirrors DB week_start().
export function getZurichWeekStart(date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Zurich",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const y = parseInt(parts.find((p) => p.type === "year")!.value);
  const m = parseInt(parts.find((p) => p.type === "month")!.value) - 1;
  const d = parseInt(parts.find((p) => p.type === "day")!.value);

  // Date at UTC midnight for that Zurich calendar date
  const local = new Date(Date.UTC(y, m, d));
  const dow = local.getUTCDay(); // 0 = Sunday
  const toMonday = dow === 0 ? 6 : dow - 1;
  local.setUTCDate(local.getUTCDate() - toMonday);

  return local.toISOString().split("T")[0];
}
