// The type check for checks. Checks run side by side, so none of them may write into client/src: another one that reads
// that folder at the same moment would see the file. What a check wants to try stands in a folder of its own.
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = fileURLToPath(new URL('../../', import.meta.url));

/** Checks one file, and what it loads, with the settings of the product. `beside` is the file in the product it stands beside. Gives what the compiler prints, '' for no fault. */
export function typesOf(name, text, beside) {
  const folder = mkdtempSync(join(tmpdir(), 'types-'));
  try {
    const from = new URL(beside, `file://${REPO}`);
    writeFileSync(join(folder, name), text.replace(/from '(\.[^']*)'/g, (_, path) => `from '${fileURLToPath(new URL(path, from))}'`));
    writeFileSync(join(folder, 'tsconfig.json'), JSON.stringify({ extends: `${REPO}tsconfig.json`, compilerOptions: { typeRoots: [`${REPO}node_modules/@types`] }, include: [], files: [name] }));
    return spawnSync(`${REPO}node_modules/.bin/tsc`, ['-p', folder, '--pretty', 'false'], { cwd: folder, encoding: 'utf8' }).stdout;
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
}

/** Runs `npm run typecheck` in a copy of the product that has one file more. */
export function typecheckWith(path, text) {
  const folder = mkdtempSync(join(tmpdir(), 'types-'));
  try {
    for (const part of ['client/src', 'tsconfig.json', 'package.json']) cpSync(join(REPO, part), join(folder, part), { recursive: true });
    symlinkSync(join(REPO, 'node_modules'), join(folder, 'node_modules'));
    writeFileSync(join(folder, path), text);
    return spawnSync('npm', ['run', 'typecheck'], { cwd: folder, encoding: 'utf8' });
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
}
