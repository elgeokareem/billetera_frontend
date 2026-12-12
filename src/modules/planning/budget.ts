const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * The local calendar day of a date, as a UTC midnight index. Whole days between two days are exact this way, even when a
 * DST change makes one of them 23 or 25 hours long.
 */
function dayIndex(date: Date) {
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
}

/**
 * The cycle in effect at now: the day of startedAt advanced by whole cycleDays steps to the latest boundary at or
 * before today. A future start stays as it is. The boundary is a local midnight, so a day whose midnight doesn't exist
 * resolves the way the browser resolves it, like every other local day in the app.
 */
export function cycleStart(startedAt: Date, cycleDays: number, now: Date) {
  const elapsed = Math.floor((dayIndex(now) - dayIndex(startedAt)) / DAY_MS);
  const steps = Math.max(0, Math.floor(elapsed / cycleDays));
  return new Date(
    startedAt.getFullYear(),
    startedAt.getMonth(),
    startedAt.getDate() + steps * cycleDays,
  );
}

/**
 * The days left in the cycle at now, today included: the first day leaves the whole cycle, and the last day leaves
 * one. A future start leaves the whole cycle too.
 */
export function daysLeftInCycle(startedAt: Date, cycleDays: number, now: Date) {
  const start = cycleStart(startedAt, cycleDays, now);
  const elapsed = Math.floor((dayIndex(now) - dayIndex(start)) / DAY_MS);
  return elapsed >= 0 ? cycleDays - elapsed : cycleDays;
}
