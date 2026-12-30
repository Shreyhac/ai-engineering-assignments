const DAY_MS = 24 * 60 * 60 * 1000;
export const MAX_DAYS = 30;

const startOfUtcDay = (date) => Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());

// Counts whole UTC calendar days. Today and the deadline both count, so a deadline today is 1 day.
export function countStudyDays(deadline, now = new Date()) {
  return (startOfUtcDay(deadline) - startOfUtcDay(now)) / DAY_MS + 1;
}

// Returns an error message, or null if a plan is possible.
export function findDateProblem(days) {
  if (days < 1) return "The deadline of this goal has already passed";
  if (days > MAX_DAYS) return `AI plans support at most ${MAX_DAYS} days`;
  return null;
}
