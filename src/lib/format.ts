const RELATIVE = new Intl.RelativeTimeFormat("fr", {
  numeric: "auto",
  style: "short",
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

/** French output, e.g. "il y a 3 h", "hier", "il y a 2 sem." */
export function relativeTime(iso: string, now: number = Date.now()): string {
  let delta = (Date.parse(iso) - now) / 1000;
  for (const [unit, size] of DIVISIONS) {
    if (Math.abs(delta) < size) return RELATIVE.format(Math.round(delta), unit);
    delta /= size;
  }
  return RELATIVE.format(Math.round(delta), "year");
}
