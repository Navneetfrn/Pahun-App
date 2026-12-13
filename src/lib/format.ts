/**
 * The one place dates and numbers are turned into text. Dates are day-month-year in the
 * phone's own time zone ("11 Dec 2026"); numbers use Indian grouping ("1,23,456") and short
 * forms round sensibly ("12.5K", "1.2 lakh"). No imports, so it runs the same everywhere
 * (Hermes, the browser and the Node test runner).
 */

export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

type DateIn = Date | string | number;

/** A Date from a Date, a timestamp, or text. "2026-12-11" alone means that day locally, not in UTC. */
export function toDate(d: DateIn): Date {
  if (d instanceof Date) return d;
  if (typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d)) return new Date(`${d}T00:00:00`);
  return new Date(d);
}

const pad = (n: number) => String(n).padStart(2, '0');

/** Today's (or that moment's) date as YYYY-MM-DD in the phone's time zone. */
export function localISODate(d: DateIn = new Date()) {
  const x = toDate(d);
  return `${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())}`;
}

/** "11 Dec 2026" */
export function fmtDate(d: DateIn) {
  const x = toDate(d);
  return `${x.getDate()} ${MONTHS[x.getMonth()]} ${x.getFullYear()}`;
}

/** "11 Dec" (the year is left out). */
export function fmtDay(d: DateIn) {
  const x = toDate(d);
  return `${x.getDate()} ${MONTHS[x.getMonth()]}`;
}

/** "Fri 11 Dec" */
export function fmtWeekday(d: DateIn) {
  const x = toDate(d);
  return `${DAYS[x.getDay()]} ${fmtDay(x)}`;
}

/** "6:30 pm" */
export function fmtTime(d: DateIn) {
  const x = toDate(d);
  const h = x.getHours();
  return `${h % 12 || 12}:${pad(x.getMinutes())} ${h < 12 ? 'am' : 'pm'}`;
}

/** "Fri 11 Dec, 6:30 pm" */
export function fmtDateTime(d: DateIn) {
  return `${fmtWeekday(d)}, ${fmtTime(d)}`;
}

/** "1–15 Feb 2027" or "28 Jan – 3 Feb 2027" (or across years, both years). */
export function fmtDateRange(from: DateIn, to: DateIn = from) {
  const a = toDate(from);
  const b = toDate(to);
  if (a.getFullYear() !== b.getFullYear()) return `${fmtDate(a)} – ${fmtDate(b)}`;
  if (a.getMonth() === b.getMonth()) {
    return a.getDate() === b.getDate() ? fmtDate(b) : `${a.getDate()}–${fmtDate(b)}`;
  }
  return `${fmtDay(a)} – ${fmtDate(b)}`;
}

/** Whole number with Indian grouping: 1234567 → "12,34,567". */
export function fmtNum(n: number) {
  if (!Number.isFinite(n)) return '0';
  const sign = n < 0 ? '-' : '';
  const s = String(Math.round(Math.abs(n)));
  if (s.length <= 3) return sign + s;
  const last3 = s.slice(-3);
  const rest = s.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',');
  return `${sign}${rest},${last3}`;
}

/** One decimal at most, and none when it is .0: 12.0 → "12", 12.46 → "12.5". */
const oneDp = (n: number) => String(Math.round(n * 10) / 10);

/** Short count for tight spaces: 950 → "950", 12500 → "12.5K", 120000 → "1.2 lakh", 25000000 → "2.5 crore". */
export function fmtCompact(n: number) {
  const a = Math.abs(n);
  const sign = n < 0 ? '-' : '';
  if (a < 1000) return sign + String(Math.round(a));
  if (a < 100_000) return `${sign}${oneDp(a / 1000)}K`;
  if (a < 10_000_000) return `${sign}${oneDp(a / 100_000)} lakh`;
  return `${sign}${oneDp(a / 10_000_000)} crore`;
}

/** Rupees, whole: 1234.5 → "₹1,235". The unit is shown once, in front. */
export function fmtInr(n: number) {
  return `₹${fmtNum(n)}`;
}

/** 0.923 → "92%" (whole percent). */
export function fmtPct(fraction: number) {
  return `${Math.round(fraction * 100)}%`;
}
