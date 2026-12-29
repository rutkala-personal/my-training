// CORE-041: node <repository>/scripts/release.ts first|release|back works in the folder it is started in. APP_ADDRESS (the address of the app) and CLOUDFLARE_API_TOKEN come from the environment; without one of them: "APP_ADDRESS is missing" (or the
// other), code 1. release: 1. node scripts/check-all.ts, its output shown; when it fails, its last line stays the last line, code 1. 2. asks APP_ADDRESS with fetch, redirect "manual": status 302 to a host that ends with .cloudflareaccess.com is
// the sign-in; status 200: "The address is open to everyone. Set up the sign-in first."; anything else: "The address does not answer with the sign-in."; both code 1. 3. npx --no-install wrangler deploy, 4. the last line "version <id>" from wrangler's
// "Current Version ID: <id>". first: only while the address does not demand the sign-in, else "The sign-in is there already. Nothing was sent.", code 1; it runs npx --no-install wrangler deploy --assets <folder> with a folder of its own that holds only
// index.html, a page with the title and the words "my-training". back: npx --no-install wrangler rollback --yes. When wrangler fails, its code is the code. Any other word: "use: first, release or back", code 1. The output of wrangler is shown,
// with *** in place of the key. The host of APP_ADDRESS is my-training.<account>.workers.dev, else "APP_ADDRESS is not the address of my-training.", code 1, before anything else runs: another address could have a sign-in while this app has none.
import { spawn } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test } from '../../shared/check.mjs';

export const PROVES = ['scripts/release.ts'];
const SCRIPT = fileURLToPath(new URL('../../../scripts/release.ts', import.meta.url));
const KEY = 'secret-key-of-the-check';
/** Runs the script in a made-up product. `host`: "sign-in", "open", "nothing" or "elsewhere"; `checks` and `wrangler`: the codes these programs end with. */
async function run(word, { host = 'sign-in', checks = 0, wrangler = 0, env = {} } = {}) {
  const folder = mkdtempSync(join(tmpdir(), 'release-'));
  const server = createServer((_, res) => {
    if (host === 'open') return res.writeHead(200, { 'Content-Type': 'text/html' }).end('my-training');
    if (host === 'nothing') return res.writeHead(404).end();
    return res.writeHead(302, { Location: host === 'sign-in' ? 'https://someone.cloudflareaccess.com/cdn-cgi/access/login/app' : 'https://example.com/' }).end();
  });
  await new Promise((done) => server.listen(0, '127.0.0.1', done));
  try {
    for (const d of ['bin', 'scripts']) mkdirSync(join(folder, d));
    const calls = join(folder, 'calls');
    writeFileSync(join(folder, 'bin/npx'), `#!/bin/sh\necho "npx $*" >> "$CALLS"\nfor a in "$@"; do last=$a; done\n[ -d "$last" ] && ls "$last" >> "$CALLS" && cat "$last/index.html" >> "$CALLS"\necho "key $CLOUDFLARE_API_TOKEN"\necho "Current Version ID: 1234-abcd"\nexit ${wrangler}\n`);
    chmodSync(join(folder, 'bin/npx'), 0o755);
    // In this made-up product every name leads to the small server.
    writeFileSync(join(folder, 'names.mjs'), `import dns from 'node:dns';\ndns.lookup = (_, options, done = options) => (options.all ? done(null, [{ address: '127.0.0.1', family: 4 }]) : done(null, '127.0.0.1', 4));\n`);
    writeFileSync(join(folder, 'scripts/check-all.ts'), `import { appendFileSync } from 'node:fs';\nappendFileSync(process.env.CALLS ?? '', 'check-all\\n');\nconsole.log('${checks ? 'stopped at: npm test' : '5 of 5 passed'}');\nprocess.exit(${checks});\n`);
    const child = spawn('node', [SCRIPT, ...(word ? [word] : [])], { cwd: folder, env: { ...process.env, PATH: `${join(folder, 'bin')}:${process.env.PATH}`, CALLS: calls, APP_ADDRESS: `http://my-training.someone.workers.dev:${server.address().port}`, NODE_OPTIONS: `--import ${join(folder, 'names.mjs')}`, CLOUDFLARE_API_TOKEN: KEY, ...env } });
    let out = '';
    for (const stream of [child.stdout, child.stderr]) stream.on('data', (d) => { out += d; });
    const code = await new Promise((done) => child.on('close', done));
    return { code, out, said: out.trim().split('\n').at(-1), calls: existsSync(calls) ? readFileSync(calls, 'utf8').trim().split('\n') : [] };
  } finally {
    server.close();
    rmSync(folder, { recursive: true, force: true });
  }
}

test('S-CORE-041-1 node scripts/release.ts release: "stopped at: npm test", wrangler is not called', async () => {
  const done = await run('release', { checks: 1 });
  expect([done.said, done.code, done.calls]).toEqual(['stopped at: npm test', 1, ['check-all']]);
});

test('S-CORE-041-2 the address answers with status 200 and no sign-in page: "The address is open to everyone. Set up the sign-in first.", code 1', async () => {
  const done = await run('release', { host: 'open' });
  expect([done.said, done.code, done.calls]).toEqual(['The address is open to everyone. Set up the sign-in first.', 1, ['check-all']]);
  for (const host of ['nothing', 'elsewhere']) expect(await run('release', { host })).toMatchObject({ said: 'The address does not answer with the sign-in.', code: 1, calls: ['check-all'] });
});

test('S-CORE-041-2 behind the sign-in it is sent, and the key is not shown', async () => {
  const done = await run('release');
  expect([done.said, done.code, done.calls]).toEqual(['version 1234-abcd', 0, ['check-all', 'npx --no-install wrangler deploy']]);
  expect(done.out).toContain('key ***');
  expect(done.out).not.toContain(KEY);
  expect((await run('release', { wrangler: 3 })).code).toBe(3);
});

test('S-CORE-041-2 the very first time', async () => {
  const done = await run('first', { host: 'nothing' });
  expect(done.code).toBe(0);
  expect(done.calls[0]).toMatch(/^npx --no-install wrangler deploy --assets \S+$/);
  expect(done.calls[1], 'the only file').toBe('index.html');
  expect(done.calls.slice(2).join('\n')).toMatch(/<title>my-training<\/title>/);
  expect(await run('first')).toMatchObject({ said: 'The sign-in is there already. Nothing was sent.', code: 1, calls: [] });
});

test('S-CORE-041-3 node scripts/release.ts back: wrangler rollback is called once, code 0', async () => {
  const done = await run('back');
  expect([done.code, done.calls]).toEqual([0, ['npx --no-install wrangler rollback --yes']]);
});

test('S-CORE-041-1 what is missing is named', async () => {
  expect(await run('release', { env: { CLOUDFLARE_API_TOKEN: '' } })).toMatchObject({ said: 'CLOUDFLARE_API_TOKEN is missing', code: 1, calls: [] });
  expect(await run('release', { env: { APP_ADDRESS: '' } })).toMatchObject({ said: 'APP_ADDRESS is missing', code: 1, calls: [] });
  expect(await run('release', { env: { APP_ADDRESS: 'https://my-training-trial.someone.workers.dev' } })).toMatchObject({ said: 'APP_ADDRESS is not the address of my-training.', code: 1, calls: [] });
  expect(await run('')).toMatchObject({ said: 'use: first, release or back', code: 1, calls: [] });
});
