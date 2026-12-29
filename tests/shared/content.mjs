// A folder of its own for one start of a script of scripts/content/, with made-up answers in place of the network.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { chmodSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const REPO = fileURLToPath(new URL('../../', import.meta.url));
export const sha = (value) => createHash('sha256').update(value).digest('hex');
/** The JSON of a file of the repository. */
export const ours = (path) => JSON.parse(readFileSync(join(REPO, path), 'utf8'));

/** Calls use(place) in a new folder that is taken away afterwards. `files` is { path: text, Buffer or any value, which becomes JSON }; `copies` are files and folders taken from the repository.
 *  place.start(script, answers, programs) gives { lines, code, asked }: answers is { address: text or Buffer }, any other address gives 404; programs is { name: shell script } and comes before the real ones. */
export function inFolder({ files = {}, copies = [] }, use) {
  const folder = mkdtempSync(join(tmpdir(), 'content-'));
  const write = (path, value) => {
    mkdirSync(dirname(join(folder, path)), { recursive: true });
    writeFileSync(join(folder, path), typeof value === 'string' || Buffer.isBuffer(value) ? value : JSON.stringify(value));
  };
  try {
    for (const path of copies) cpSync(join(REPO, path), join(folder, path), { recursive: true });
    for (const [path, value] of Object.entries(files)) write(path, value);
    return use({
      folder, write,
      has: (path) => existsSync(join(folder, path)),
      text: (path) => readFileSync(join(folder, path), 'utf8'),
      json: (path) => JSON.parse(readFileSync(join(folder, path), 'utf8')),
      start(script, answers = {}, programs = {}) {
        Object.entries(answers).forEach(([, value], i) => write(`world/answer${i}`, value));
        write('world/asked', '');
        write('world/net.mjs', `import { appendFileSync, readFileSync } from 'node:fs';
const all = ${JSON.stringify(Object.keys(answers))};
globalThis.fetch = async (to) => { const i = all.indexOf(String(to)); appendFileSync(new URL('asked', import.meta.url), String(to) + '\\n'); return i < 0 ? new Response('gone', { status: 404 }) : new Response(readFileSync(new URL('answer' + i, import.meta.url))); };\n`);
        for (const [name, text] of Object.entries(programs)) {
          write(`world/bin/${name}`, `#!/bin/sh\n${text}\n`);
          chmodSync(join(folder, 'world/bin', name), 0o755);
        }
        const env = { ...process.env, PATH: `${join(folder, 'world/bin')}:${process.env.PATH}`, NODE_OPTIONS: `--import ${join(folder, 'world/net.mjs')}` };
        const done = spawnSync('node', [join(REPO, script)], { cwd: folder, encoding: 'utf8', env, maxBuffer: 1e8 });
        return { lines: done.stdout.trim().split('\n'), code: done.status, asked: readFileSync(join(folder, 'world/asked'), 'utf8').trim().split('\n').filter(Boolean) };
      },
    });
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
}
