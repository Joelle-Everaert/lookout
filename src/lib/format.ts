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

const CLOCK = new Intl.DateTimeFormat("fr", {
  timeZone: TIME_ZONE,
  hour: "2-digit",
  minute: "2-digit",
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

/**
 * "14:32". Used outside today's group, where the relative time only repeats
 * the day header above it and flips format mid-group at the 24 hour mark.
 */
export function clockTime(iso: string): string {
  return CLOCK.format(new Date(iso));
}

/** Sortable calendar day, e.g. "2026-09-10". Groups the list. */
export function dayKey(value: string | number): string {
  return DAY_KEY.format(new Date(value));
}

/** The day key N days before `now`, for windowing how far back to look. */
export function dayKeyBefore(days: number, now: number = Date.now()): string {
  return dayKey(now - days * DAY_MS);
}

/** Whether a day key is the current day, in the pinned timezone. */
export function isToday(key: string, now: number = Date.now()): boolean {
  return key === dayKey(now);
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

/**
 * The bullets of a summary as it streams in: the last one may still be half
 * written. The prompt asks for "- " but a model drifts to "*" or "•" often
 * enough to accept those too, and never more than the three it was asked for.
 */
export function parseBullets(text: string): string[] {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => /^[-*•]\s/.test(line))
    .map((line) => line.replace(/^[-*•]\s+/, ""))
    .filter(Boolean)
    .slice(0, MAX_BULLETS);
}

/** What the prompt asks for, and all a summary is ever allowed to show. */
export const MAX_BULLETS = 3;

/**
 * Where the bullet after the last allowed one starts in `text`, or -1 while
 * there is none. The server cuts the stream there, so a model that writes a
 * fourth bullet never gets it past the route.
 */
export function extraBulletAt(text: string): number {
  let seen = 0;
  for (const match of text.matchAll(/^[ \t]*[-*•][ \t]/gm)) {
    seen += 1;
    if (seen > MAX_BULLETS) return match.index;
  }
  return -1;
}

/**
 * Two letters standing in for a source, on the tile where an image would go if
 * any of these feeds shipped one.
 *
 * A leading aggregator prefix goes first ("HN · AI" is an AI feed, not another
 * HN), then the initials of the first two real words. Words under three
 * letters are skipped so "PyCoder's Weekly" reads PW rather than PS. Two
 * sources can land on the same pair; the tile sits next to the full name, so
 * it marks the row rather than identifying it.
 */
export function monogram(source: string): string {
  const name = source.replace(/^(r\/|.{1,12}\s·\s)/, "");
  const words = name.split(/[^\p{L}\p{N}]+/u).filter((word) => word.length >= 3);
  const letters =
    words.length >= 2
      ? words[0][0] + words[1][0]
      : name.replace(/[^\p{L}\p{N}]/gu, "");
  return letters.slice(0, 2).toUpperCase();
}
