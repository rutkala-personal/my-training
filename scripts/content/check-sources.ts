// Checks content/sources.json of the folder it is started in: every outside source has its fields and an allowed licence.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const FIELDS = ['id', 'name', 'address', 'version', 'licence', 'licenceAddress', 'credit', 'taken'];
const LICENCES = ['Unlicense', 'MIT', 'CC BY 4.0', 'CC BY-SA 4.0'];

/** True when the value is an object that is not a list. */
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** The trimmed text of a field, or an empty text when it is not text. */
function textOf(entry: Record<string, unknown>, field: string): string {
  const value = entry[field];
  return typeof value === 'string' ? value.trim() : '';
}

/** The faults of one entry, named by its id or by its place in the list. */
function faultsOf(entry: Record<string, unknown>, place: number): string[] {
  const id = textOf(entry, 'id');
  const label = id === '' ? `entry ${place}` : id;
  const faults: string[] = [];
  for (const field of FIELDS) {
    if (textOf(entry, field) === '') faults.push(`${label}: ${field} is missing`);
  }
  const licence = textOf(entry, 'licence');
  if (licence !== '' && !LICENCES.includes(licence)) {
    faults.push(`${label}: licence ${licence} is not allowed`);
  }
  return faults;
}

/** Reads the list, prints its faults or its count, and sets the exit code. */
function main(): void {
  const data: unknown = JSON.parse(readFileSync(join(process.cwd(), 'content/sources.json'), 'utf8'));
  if (!Array.isArray(data)) {
    console.log('sources.json is not a list');
    process.exitCode = 1;
    return;
  }
  const seen = new Set<string>();
  const faults: string[] = [];
  for (let place = 1; place <= data.length; place++) {
    const entry: unknown = data[place - 1];
    if (!isRecord(entry)) {
      faults.push(`entry ${place}: is not an object`);
      continue;
    }
    faults.push(...faultsOf(entry, place));
    const id = textOf(entry, 'id');
    if (id !== '' && seen.has(id)) faults.push(`${id}: stands twice`);
    seen.add(id);
  }
  if (faults.length > 0) {
    console.log(faults.join('\n'));
    process.exitCode = 1;
  } else {
    console.log(`${data.length} sources`);
  }
}

main();
