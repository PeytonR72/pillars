export const ROLLOVER_HOURS = 3;

function toISODate(dt: Date): string {
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** The logical day (YYYY-MM-DD) for an instant, with a 3am rollover in `timeZone`. */
export function getLogicalDay(now: Date, timeZone: string): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false,
  }).formatToParts(now);
  const get = (t: string) => parts.find((p) => p.type === t)!.value;
  let hour = parseInt(get('hour'), 10);
  if (hour === 24) hour = 0; // some runtimes render midnight as 24
  const wallUtc = Date.UTC(
    parseInt(get('year'), 10),
    parseInt(get('month'), 10) - 1,
    parseInt(get('day'), 10),
    hour,
    parseInt(get('minute'), 10),
    parseInt(get('second'), 10),
  );
  return toISODate(new Date(wallUtc - ROLLOVER_HOURS * 60 * 60 * 1000));
}

export function addDays(day: string, n: number): string {
  const [y, m, d] = day.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() + n);
  return toISODate(dt);
}

/** 0 = Sunday .. 6 = Saturday */
export function weekdayOf(day: string): number {
  const [y, m, d] = day.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

/** The most recent fully-completed Mon..Sun week strictly before `today`. */
export function completedWeekRange(today: string): { start: string; end: string } {
  let end = addDays(today, -1);
  while (weekdayOf(end) !== 0) end = addDays(end, -1); // walk back to a Sunday
  return { start: addDays(end, -6), end };
}
