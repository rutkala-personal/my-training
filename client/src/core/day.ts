// Days as texts YYYY-MM-DD: the day of the phone's clock, day arithmetic across summer time, and day labels in Polish and English.
export type Language = 'pl' | 'en';

const DAY_MS = 86_400_000;
const DAY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

type Words = { yesterday: string; today: string; tomorrow: string; months: string[] };

const WORDS: Record<Language, Words> = {
  pl: {
    yesterday: 'wczoraj',
    today: 'dziś',
    tomorrow: 'jutro',
    months: ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia'],
  },
  en: {
    yesterday: 'yesterday',
    today: 'today',
    tomorrow: 'tomorrow',
    months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  },
};

/** Pads a number with zeros to the given width. */
function pad(value: number, width: number): string {
  return String(value).padStart(width, '0');
}

/** Turns milliseconds since 1970 in UTC into a day text. */
function fromUtc(time: number): string {
  return new Date(time).toISOString().slice(0, 10);
}

/** Reads a day text as milliseconds at midnight UTC, or throws when it is not a real day. */
function toUtc(day: string): number {
  const match = DAY_PATTERN.exec(day);
  if (match === null) throw new Error(`Not a day: ${day}`);
  const time = Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  if (fromUtc(time) !== day) throw new Error(`Not a day: ${day}`);
  return time;
}

/** Returns the month name of a language for a month number from 0 to 11. */
function monthWord(language: Language, month: number): string {
  const word = WORDS[language].months[month];
  if (word === undefined) throw new Error(`No month ${month}`);
  return word;
}

/** Returns the day of a date as read on the phone's own clock. */
export function localDay(date: Date): string {
  return `${pad(date.getFullYear(), 4)}-${pad(date.getMonth() + 1, 2)}-${pad(date.getDate(), 2)}`;
}

/** Returns the day that is n days after a day; n may be negative. */
export function addDays(day: string, n: number): string {
  return fromUtc(toUtc(day) + n * DAY_MS);
}

/** Returns how many days b is after a; negative when b is before a. */
export function daysBetween(a: string, b: string): number {
  return Math.round((toUtc(b) - toUtc(a)) / DAY_MS);
}

/** Returns the label of a day seen from today: a word for the days next to today, otherwise day and month. */
export function dayLabel(day: string, today: string, language: Language): string {
  const words = WORDS[language];
  const offset = daysBetween(today, day);
  if (offset === -1) return words.yesterday;
  if (offset === 0) return words.today;
  if (offset === 1) return words.tomorrow;
  const date = new Date(toUtc(day));
  const label = `${date.getUTCDate()} ${monthWord(language, date.getUTCMonth())}`;
  const sameYear = date.getUTCFullYear() === new Date(toUtc(today)).getUTCFullYear();
  return sameYear ? label : `${label} ${date.getUTCFullYear()}`;
}
