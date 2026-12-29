// GUIDE-003: docs/operations.md, in English. Its chapters are the 8 headings of the second level below, in this order; each has numbered steps and at least one command in a code block (```sh). A command is one line that starts with node, npm, npx or git;
// a line that starts with # is a remark. What a person does in the Cloudflare dashboard or in the app stands as a sentence, with the names of the buttons. Order of the first chapter: node scripts/release.ts first, then the sign-in
// for the address, then node scripts/release.ts release; the script stops while the address is open to everyone. The file holds no key, no address of a person and no training data.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test } from '../../shared/check.mjs';

export const PROVES = ['docs/operations.md'];
const REPO = fileURLToPath(new URL('../../../', import.meta.url));
const text = () => readFileSync(join(REPO, 'docs/operations.md'), 'utf8');
const CHAPTERS = ['Before the first release: the sign-in', 'Release', 'Go back', 'Update the exercise base', 'Restore from an export', 'Fix a known fault in 14 days', 'Try the upgrade on a copy of the real export', 'End the product'];
const chapters = () => text().split(/^## /m).slice(1).map((c) => ({ title: c.split('\n')[0].trim(), body: c.split('\n').slice(1).join('\n') }));
const commands = (body) => [...body.matchAll(/```sh\n([\s\S]*?)```/g)].flatMap((m) => m[1].split('\n')).map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));

test('S-GUIDE-003-1 every command in a code block: each script file or npm script is in the repository', () => {
  const { scripts } = JSON.parse(readFileSync(join(REPO, 'package.json'), 'utf8'));
  const blocks = text().match(/^\s*```.*$/gm) ?? [];
  expect(blocks.filter((_, i) => i % 2 === 0).every((l) => l.trim() === '```sh'), 'every code block is sh').toBe(true);
  for (const line of commands(text())) {
    const [program, first, second] = line.split(/\s+/);
    expect(['node', 'npm', 'npx', 'git'], line).toContain(program);
    if (program === 'node') expect(existsSync(join(REPO, first)), line).toBe(true);
    if (program === 'npm' && first === 'run') expect(Object.keys(scripts), line).toContain(second);
    if (program === 'npx') expect(existsSync(join(REPO, 'node_modules/.bin', [first, second].find((w) => !w.startsWith('-')))), line).toBe(true);
  }
});

test('S-GUIDE-003-1 the commands of the work are there', () => {
  const by = Object.fromEntries(chapters().map((c) => [c.title, commands(c.body).join('\n')]));
  for (const [title, words] of [[CHAPTERS[0], ['node scripts/release.ts first', 'node scripts/release.ts release']], [CHAPTERS[1], ['node scripts/release.ts release']], [CHAPTERS[2], ['node scripts/release.ts back']],
    [CHAPTERS[3], ['node scripts/content/fetch-base.ts', 'node scripts/content/build.ts']], [CHAPTERS[5], ['node scripts/audit.ts']]]) for (const w of words) expect(by[title], title).toContain(w);
  expect(by[CHAPTERS[0]].indexOf('release.ts first'), 'the empty page goes first').toBeLessThan(by[CHAPTERS[0]].indexOf('release.ts release'));
});

test('S-GUIDE-003-2 headings: 8', () => {
  expect(chapters().map((c) => c.title)).toEqual(CHAPTERS);
  for (const { title, body } of chapters()) {
    expect(body, `${title}: numbered steps`).toMatch(/^1\. [\s\S]*^2\. /m);
    expect(commands(body).length, `${title}: a command`).toBeGreaterThan(0);
  }
  expect(chapters().at(-1).body, 'what the end leaves').toMatch(/last version stays on the phone[\s\S]*export/i);
});

test('S-GUIDE-003-2 nothing private', () => {
  expect(text()).not.toMatch(/[\w.+-]+@[\w-]+\.[a-z]{2,}/i);
  expect(text()).not.toMatch(/sk-ant|gh[pousr]_|BEGIN [A-Z ]*KEY|\b[0-9a-f]{32}\b/);
});
