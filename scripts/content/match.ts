// Finds the entry of another content source that belongs to an exercise, using hand-set pairs and folded names.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export type Entry = { id: string; name: string; aliases?: string[] };
export type Pair = [string, string | null];

const PAIRS_FILE = fileURLToPath(new URL('../../content/matches.json', import.meta.url));

/** Tells whether a value has the shape of a pair. */
function isPair(value: unknown): value is Pair {
  return (
    Array.isArray(value) &&
    value.length === 2 &&
    typeof value[0] === 'string' &&
    (value[1] === null || typeof value[1] === 'string')
  );
}

/** Reads and checks the hand-set pairs from content/matches.json. */
function readPairs(): Pair[] {
  const data: unknown = JSON.parse(readFileSync(PAIRS_FILE, 'utf8'));
  if (!Array.isArray(data)) throw new Error('content/matches.json is not a list');
  const pairs: Pair[] = [];
  for (const item of data) {
    if (!isPair(item)) throw new Error('content/matches.json has a bad pair');
    pairs.push(item);
  }
  return pairs;
}

const DEFAULT_PAIRS: Pair[] = readPairs();

/** Folds a name: small letters, no accents, no signs, words sorted. */
export function fold(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter((word) => word !== '')
    .sort()
    .join(' ');
}

/** The folded main name and folded aliases of an entry. */
function namesOf(entry: Entry): string[] {
  return [entry.name, ...(entry.aliases ?? [])].map(fold);
}

/** The one candidate, or null when there are none or several. */
function only(found: Entry[]): Entry | null {
  if (found.length !== 1) return null;
  return found[0] ?? null;
}

/** The entry a hand-set pair points to, null for no entry, an error when the entry is missing. */
function pairTarget(exerciseId: string, pair: Pair, list: Entry[]): Entry | null {
  const entryId = pair[1];
  if (entryId === null) return null;
  const target = list.find((en) => en.id === entryId);
  if (!target) throw new Error(`Pair ${exerciseId} with ${entryId}: no entry "${entryId}"`);
  return target;
}

/** The entry of another source for an exercise, or null when none or several fit. */
export function match(exercise: Entry, list: Entry[], pairs: Pair[] = DEFAULT_PAIRS): Entry | null {
  const pair = pairs.find((p) => p[0] === exercise.id);
  if (pair) return pairTarget(exercise.id, pair, list);
  const byId = list.filter((en) => en.id === exercise.id);
  if (byId.length > 0) return only(byId);
  const folded = fold(exercise.name);
  const byName = list.filter((en) => fold(en.name) === folded);
  if (byName.length > 0) return only(byName);
  const names = namesOf(exercise);
  return only(list.filter((en) => namesOf(en).some((n) => names.includes(n))));
}
