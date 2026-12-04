export const BENGALI_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

export function toBengaliDigits(value: string | number): string {
  return String(value).replace(/[0-9]/g, (d) => BENGALI_DIGITS[Number(d)]);
}

const WEEKDAYS_BN = [
  "রবিবার",
  "সোমবার",
  "মঙ্গলবার",
  "বুধবার",
  "বৃহস্পতিবার",
  "শুক্রবার",
  "শনিবার",
];

const MONTHS_BN = [
  "জানুয়ারি",
  "ফেব্রুয়ারি",
  "মার্চ",
  "এপ্রিল",
  "মে",
  "জুন",
  "জুলাই",
  "আগস্ট",
  "সেপ্টেম্বর",
  "অক্টোবর",
  "নভেম্বর",
  "ডিসেম্বর",
];

/**
 * The six Bengali seasons (ঋতু), each spanning two Bengali months.
 * Given in chronological order; anything before 13 Feb belongs to শীত.
 */
const SEASON_STARTS: [string, number, number][] = [
  ["বসন্ত", 2, 13],
  ["গ্রীষ্ম", 4, 14],
  ["বর্ষা", 6, 15],
  ["শরৎ", 8, 16],
  ["হেমন্ত", 10, 16],
  ["শীত", 12, 15],
];

function parts(dateKey: string) {
  const [y, m, d] = dateKey.split("-").map(Number);
  return { y, m, d };
}

/** Parse a YYYY-MM-DD key as a UTC date so time zones never shift the day. */
export function parseDateKey(dateKey: string): Date {
  const { y, m, d } = parts(dateKey);
  return new Date(Date.UTC(y, m - 1, d));
}

export function todayInDhaka(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date());
}

export function shiftDateKey(dateKey: string, days: number): string {
  const date = parseDateKey(dateKey);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

/** Days from 1970-01-01; used for stable deterministic ordering. */
export function dayNumber(dateKey: string): number {
  return Math.floor(parseDateKey(dateKey).getTime() / 86_400_000);
}

export function weekdayBn(dateKey: string): string {
  return WEEKDAYS_BN[parseDateKey(dateKey).getUTCDay()];
}

export function seasonBn(dateKey: string): string {
  const { m, d } = parts(dateKey);
  let season = "শীত";
  for (const [name, sm, sd] of SEASON_STARTS) {
    if (m > sm || (m === sm && d >= sd)) season = name;
  }
  return season;
}

/** Bangla Sôn (Bengali era) year: 1 Boishakh = 14 April. */
export function bengaliEraYear(dateKey: string): number {
  const { y, m, d } = parts(dateKey);
  return m > 4 || (m === 4 && d >= 14) ? y - 593 : y - 594;
}

export function formatBengaliDateLong(dateKey: string): string {
  const { y, m, d } = parts(dateKey);
  return `${weekdayBn(dateKey)}, ${toBengaliDigits(d)} ${MONTHS_BN[m - 1]} ${toBengaliDigits(y)}`;
}

export function formatBengaliDateShort(dateKey: string): string {
  const { m, d } = parts(dateKey);
  return `${toBengaliDigits(d)} ${MONTHS_BN[m - 1]}`;
}

export function formatBengaliEra(dateKey: string): string {
  return `${seasonBn(dateKey)} · বাংলা সন ${toBengaliDigits(bengaliEraYear(dateKey))}`;
}

/** Milliseconds until the next Asia/Dhaka midnight (a new word). */
export function msUntilNextWord(): number {
  const now = new Date();
  const formatter = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Dhaka",
    hour12: false,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
  const [h, mi, s] = formatter.format(now).split(":").map(Number);
  const secondsToday = h * 3600 + mi * 60 + s;
  return (86_400 - secondsToday) * 1000;
}
