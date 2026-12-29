// Fetches the content sources, checks their checksums and writes content/base/ from them.
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';

type SourceFile = { file: string; address: string; sha256: string };
type Source = { id: string; files: SourceFile[] };
type Kit = { slug: string; name: string; aliases: string[] };
type PlName = { name: string; aliases: string[] };

const BASE = 'content/base';
const CLIPS = 'peak-health-clips';
const KEY = /[A-Za-z_$][\w$]*(?=\s*:)/y;
const COMMA = /,(?=\s*[\]}])/y;

/** Tells whether a value is an object that is not a list. */
function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

/** Tells whether a value is a list of text. */
function isText(v: unknown): v is string[] {
  return Array.isArray(v) && v.every((x) => typeof x === 'string');
}

/** Tells whether a value is one file of a source. */
function isSourceFile(v: unknown): v is SourceFile {
  if (!isRecord(v)) return false;
  const { file, address, sha256 } = v;
  return typeof file === 'string' && typeof address === 'string' && typeof sha256 === 'string';
}

/** Tells whether a value is a content source with its files. */
function isSource(v: unknown): v is Source {
  if (!isRecord(v)) return false;
  const { id, files } = v;
  return typeof id === 'string' && Array.isArray(files) && files.every(isSourceFile);
}

/** Tells whether a value is a MoveKit exercise with the fields used. */
function isKit(v: unknown): v is Kit {
  if (!isRecord(v)) return false;
  const { slug, name, aliases } = v;
  return typeof slug === 'string' && typeof name === 'string' && isText(aliases);
}

/** Tells whether a value is a Polish name entry. */
function isPlName(v: unknown): v is PlName {
  if (!isRecord(v)) return false;
  const { name, aliases } = v;
  return typeof name === 'string' && isText(aliases);
}

/** Reads a list and checks each entry with the guard. */
function listOf<T>(v: unknown, guard: (x: unknown) => x is T): T[] {
  if (!Array.isArray(v)) throw new Error('expected a list');
  const out: T[] = [];
  for (const x of v) {
    if (!guard(x)) throw new Error('an entry has the wrong shape');
    out.push(x);
  }
  return out;
}

/** Downloads one file; returns its bytes, or the fault when the status is not ok. */
async function download(file: SourceFile): Promise<Uint8Array | string> {
  const res = await fetch(file.address);
  if (!res.ok) return `${file.file}: status ${res.status}`;
  return new Uint8Array(await res.arrayBuffer());
}

/** Tells whether the SHA-256 of the bytes equals the stored checksum. */
function checksumOk(file: SourceFile, bytes: Uint8Array): boolean {
  return createHash('sha256').update(bytes).digest('hex') === file.sha256;
}

/** Downloads every file of the sources but the clips, keeping the bytes that pass and the faults. */
async function fetchAll(sources: Source[]): Promise<{ got: Map<string, Uint8Array>; faults: string[] }> {
  const got = new Map<string, Uint8Array>();
  const faults: string[] = [];
  for (const source of sources) {
    if (source.id === CLIPS) continue;
    for (const file of source.files) {
      const result = await download(file);
      if (typeof result === 'string') faults.push(result);
      else if (!checksumOk(file, result)) faults.push(`${file.file}: checksum differs`);
      else got.set(file.file, result);
    }
  }
  return { got, faults };
}

/** Gets the bytes of a file that passed the check. */
function bytesOf(got: Map<string, Uint8Array>, name: string): Uint8Array {
  const bytes = got.get(name);
  if (!bytes) throw new Error(`${name} was not fetched`);
  return bytes;
}

/** Gets the text of a file that passed the check. */
function textOf(got: Map<string, Uint8Array>, name: string): string {
  return new TextDecoder().decode(bytesOf(got, name));
}

/** Gives the value of a TypeScript constant: the text between the first "= " and the last ";". */
function valueOf(src: string): string {
  const at = src.indexOf('= ');
  const end = src.lastIndexOf(';');
  if (at < 0 || end < at) throw new Error('no constant value');
  return src.slice(at + 2, end);
}

/** Finds the closing quote of a text that starts at start. */
function closeQuote(src: string, start: number): number {
  let j = start + 1;
  while (j < src.length) {
    if (src.charAt(j) === '\\') j += 2;
    else if (src.charAt(j) === '"') return j;
    else j += 1;
  }
  throw new Error('a text is not closed');
}

/** Turns a TypeScript value into JSON text: names get quotes, trailing commas go, texts stay. */
function toJson(src: string): string {
  let out = '';
  let i = 0;
  while (i < src.length) {
    const ch = src.charAt(i);
    if (ch === '"') {
      const end = closeQuote(src, i);
      out += src.slice(i, end + 1);
      i = end + 1;
      continue;
    }
    COMMA.lastIndex = i;
    KEY.lastIndex = i;
    const key = KEY.exec(src);
    if (ch === ',' && COMMA.test(src)) i += 1;
    else if (key) {
      out += `"${key[0]}"`;
      i += key[0].length;
    } else {
      out += ch;
      i += 1;
    }
  }
  return out;
}

/** Reads the value of a TypeScript constant as a JSON value. */
function constantOf(text: string): unknown {
  return JSON.parse(toJson(valueOf(text)));
}

/** Gives the text of a value as a JSON file with a final line break. */
function json(v: unknown): string {
  return `${JSON.stringify(v, null, 2)}\n`;
}

/** Gives the Polish name of each MoveKit exercise that has one, in MoveKit's order. */
function namesOf(movekit: unknown, pl: unknown): unknown[] {
  const kits = listOf(isRecord(movekit) ? movekit.exercises : undefined, isKit);
  const map = isRecord(pl) ? pl.exercises : undefined;
  if (!isRecord(map)) throw new Error('MoveKit Polish names have no exercises');
  return kits.flatMap((kit) => {
    const polish = map[kit.slug];
    if (!isPlName(polish)) return [];
    return [{ id: kit.slug, name: { en: kit.name, pl: polish.name }, aliases: { en: kit.aliases, pl: polish.aliases } }];
  });
}

/** Fetches the sources, stops on any fault, and otherwise writes content/base/. */
async function main(): Promise<void> {
  const sources = listOf(JSON.parse(await readFile('content/sources.json', 'utf8')), isSource);
  const { got, faults } = await fetchAll(sources);
  if (faults.length > 0) {
    for (const fault of faults) console.log(fault);
    process.exitCode = 1;
    return;
  }
  const exercises = JSON.parse(textOf(got, 'exercises.json'));
  const grading = constantOf(textOf(got, 'exercise-rows.ts'));
  const names = namesOf(JSON.parse(textOf(got, 'movekit.json')), JSON.parse(textOf(got, 'movekit-pl.json')));
  if (!Array.isArray(exercises) || !Array.isArray(grading)) throw new Error('exercises or grading is not a list');
  const front = constantOf(textOf(got, 'front.ts'));
  const back = constantOf(textOf(got, 'back.ts'));
  await mkdir(BASE, { recursive: true });
  await writeFile(`${BASE}/exercises.json`, bytesOf(got, 'exercises.json'));
  await writeFile(`${BASE}/figure.json`, json({ front, back }));
  await writeFile(`${BASE}/grading.json`, json(grading));
  await writeFile(`${BASE}/names-pl.json`, json(names));
  console.log(`${exercises.length} exercises, ${grading.length} gradings, ${names.length} Polish names`);
}

main();
