/**
 * Grouping and labels are pinned to one timezone so the server render and the
 * client agree on which day an article belongs to, whatever the region the
 * function runs in.
 */
const TIME_ZONE = "Europe/Brussels";

const RELATIVE = new Intl.RelativeTimeFormat("fr", {
  numeric: "auto",
  style: "short",
});

const DAY_KEY = new Intl.DateTimeFormat("en-CA", {
  timeZone: TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const DAY_LABEL = new Intl.DateTimeFormat("fr", {
  timeZone: TIME_ZONE,
  weekday: "long",
  day: "numeric",
  month: "long",
});

const DIVISIONS: [Intl.RelativeTimeFormatUnit, number][] = [
  ["second", 60],
  ["minute", 60],
  ["hour", 24],
  ["day", 7],
  ["week", 4.34524],
  ["month", 12],
  ["year", Number.POSITIVE_INFINITY],
];

const DAY_MS = 86_400_000;

/** French output, e.g. "il y a 3 h", "hier", "il y a 2 sem." */
export function relativeTime(iso: string, now: number = Date.now()): string {
  let delta = (Date.parse(iso) - now) / 1000;
  for (const [unit, size] of DIVISIONS) {
    if (Math.abs(delta) < size) return RELATIVE.format(Math.round(delta), unit);
    delta /= size;
  }
  return RELATIVE.format(Math.round(delta), "year");
}

/** Sortable calendar day, e.g. "2026-09-10". Groups the list. */
export function dayKey(value: string | number): string {
  return DAY_KEY.format(new Date(value));
}

/**
 * "Aujourd'hui", "Hier", or "mardi 1er septembre".
 *
 * ponytail: the label is baked into the cached page, so just after midnight the
 * top group can still read "Aujourd'hui" until the next revalidation or a tap
 * on refresh. Recompute on the client if that ever becomes annoying.
 */
export function dayLabel(key: string, now: number = Date.now()): string {
  if (key === dayKey(now)) return "Aujourd'hui";
  if (key === dayKey(now - DAY_MS)) return "Hier";
  const label = DAY_LABEL.format(new Date(`${key}T12:00:00Z`));
  return key.endsWith("-01") ? label.replace(/\b1\b/, "1er") : label;
}
