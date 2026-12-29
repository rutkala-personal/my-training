// The one import of every check in tests/proof. It gives `test` and `expect` of the program that runs the check:
// Playwright for *.e2e.mjs, Vitest for the others. The assembly line runs a check alone, `node <check>`; then this file
// starts that program for the one check and prints a line for each case, as the framework reads them (CHECK_GUIDE.md):
// `ok <scenario> <words>` or `FAILED <scenario> <words>`, then `<n> cases, <m> failed`.
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const plain = (text) => text.replace(/\u001b\[[\d;]*m/g, '');
/** The reason of a failure: without the inside of a crash, and set in, so that no line looks like a case. */
const indent = (why) => plain(why).split('\n').filter((l) => l.trim() && !/^\s+at /.test(l)).slice(0, 12).map((l) => `  ${l}`).join('\n');

const REPO = fileURLToPath(new URL('../../', import.meta.url));
const started = relative(REPO, resolve(process.argv[1] ?? ''));

if (/^tests\/proof\/.+\.mjs$/.test(started)) alone(started);

const inBrowser = !process.env.VITEST;
export const { test, expect } = await import(inBrowser ? '@playwright/test' : 'vitest');

/** Runs one check, prints its cases and ends the program. */
function alone(check) {
  const folder = mkdtempSync(join(tmpdir(), 'check-'));
  const file = join(folder, 'cases.json');
  const browser = check.endsWith('.e2e.mjs');
  // One phone is enough for one check; the pull request runs both.
  const command = browser ? ['playwright', 'test', check, '--project', 'android', '--reporter', 'json'] : ['vitest', 'run', check, '--reporter', 'json', '--outputFile', file];
  const done = spawnSync('npx', ['--no-install', ...command], { cwd: REPO, encoding: 'utf8', env: browser ? { ...process.env, PLAYWRIGHT_JSON_OUTPUT_FILE: file } : process.env, maxBuffer: 1 << 26 });
  let cases = [];
  try {
    const result = JSON.parse(readFileSync(file, 'utf8'));
    cases = browser ? ofPlaywright(result) : ofVitest(result);
  } catch {
    // No list of cases: what the program said is all there is, and the line takes it as a crash.
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
  if (!cases.length) {
    console.log(plain(`${done.stdout}${done.stderr}`));
    process.exit(2);
  }
  for (const { name, ok, why } of cases) console.log(`${ok ? 'ok' : 'FAILED'} ${name}${ok ? '' : `\n${indent(why)}`}`);
  const failed = cases.filter((c) => !c.ok).length;
  console.log(`${cases.length} cases, ${failed} failed`);
  process.exit(failed ? 1 : 0);
}

function ofVitest(result) {
  return result.testResults.flatMap((f) => f.assertionResults).map((c) => ({ name: c.fullName, ok: c.status === 'passed', why: c.failureMessages.join('\n') }));
}

/** A case that never ran, because what comes before all cases failed, is a failure too. */
function ofPlaywright(result) {
  const inside = (suite) => [...suite.specs, ...(suite.suites ?? []).flatMap(inside)];
  return result.suites.flatMap(inside).map((s) => ({ name: s.title, ok: s.ok && s.tests.every((t) => t.status !== 'skipped'), why: s.tests.flatMap((t) => t.results).flatMap((r) => r.errors).map((e) => e.message).join('\n') }));
}
