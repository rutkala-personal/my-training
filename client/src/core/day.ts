export const localDay = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const addDays = (d: string, n: number) => new Date(Date.parse(d) + n * 864e5).toISOString().slice(0, 10);
export const daysBetween = (a: string, b: string) => (Date.parse(b) - Date.parse(a)) / 864e5;
const M = { en: 'January February March April May June July August September October November December'.split(' '), pl: 'stycznia lutego marca kwietnia maja czerwca lipca sierpnia września października listopada grudnia'.split(' ') };
const N = { en: ['yesterday', 'today', 'tomorrow'], pl: ['wczoraj', 'dziś', 'jutro'] };
export const dayLabel = (d: string, t: string, l: 'en' | 'pl') => N[l][daysBetween(t, d) + 1] ?? `${Number(d.slice(8))} ${M[l][Number(d.slice(5, 7)) - 1]}${d.slice(0, 4) === t.slice(0, 4) ? '' : ` ${d.slice(0, 4)}`}`;
