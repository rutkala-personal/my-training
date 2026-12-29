// CORE-004: one type check for the whole client, and nothing left of the old server.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { expect, test } from '../../shared/check.mjs';

export const PROVES = ['tsconfig.json', 'AGENTS.md'];
const REPO = fileURLToPath(new URL('../../../', import.meta.url));
const typecheck = () => spawnSync('npm', ['run', 'typecheck'], { cwd: REPO, encoding: 'utf8' });

test('S-CORE-004-1 npm run typecheck: exit code 0', () => {
  const run = typecheck();
  expect(run.stdout).not.toContain('error TS');
  expect(run.status).toBe(0);
});

test('the type check sees a fault', () => {
  const file = `${REPO}client/src/core-004-fault.ts`;
  writeFileSync(file, 'export const n: number = "text";\n');
  try {
    const run = typecheck();
    expect(run.stdout).toContain('core-004-fault.ts(1,14): error TS2322');
    expect(run.status).not.toBe(0);
  } finally {
    rmSync(file);
  }
});

test('S-CORE-004-2 ls server drizzle: both "No such file or directory"', () => {
  const run = spawnSync('ls', ['server', 'drizzle'], { cwd: REPO, encoding: 'utf8', env: { ...process.env, LC_ALL: 'C' } });
  expect(run.stderr.match(/No such file or directory/g)).toHaveLength(2);
  for (const f of ['client/tsconfig.json', 'tsconfig.base.json', 'client/src/api.ts']) expect(existsSync(REPO + f), f).toBe(false);
});

test('AGENTS.md names the commands that exist', () => {
  const text = readFileSync(`${REPO}AGENTS.md`, 'utf8');
  const { scripts } = JSON.parse(readFileSync(`${REPO}package.json`, 'utf8'));
  for (const name of Object.keys(scripts)) expect(text).toContain(name === 'test' ? 'npm test' : `npm run ${name}`);
  expect(text).toMatch(/^## Release/m);
  expect(text).not.toContain('web-artifact');
});
