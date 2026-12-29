// The built app on a host of its own, for checks of what works without a connection: a copy of the product is built, and a small server stands for the host, with a connection, without one, or behind the sign-in.
import { spawnSync } from 'node:child_process';
import { cpSync, createReadStream, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, symlinkSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { dirname, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = fileURLToPath(new URL('../../', import.meta.url));
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.mp4': 'video/mp4', '.webp': 'image/webp' };

const made = [];
/** A copy of the product in a folder of its own. `change`: { path: (text, "" for a new file) => text }. removeBuilds() takes all copies away. */
export function copy(change = {}) {
  const folder = mkdtempSync(join(tmpdir(), 'host-'));
  made.push(folder);
  for (const part of ['client', 'content', 'tests', 'scripts', 'vite.config.ts', 'tsconfig.json', 'package.json', 'playwright.config.ts']) if (existsSync(join(REPO, part))) cpSync(join(REPO, part), join(folder, part), { recursive: true });
  symlinkSync(join(REPO, 'node_modules'), join(folder, 'node_modules'));
  for (const [path, work] of Object.entries(change)) {
    mkdirSync(dirname(join(folder, path)), { recursive: true });
    writeFileSync(join(folder, path), work(existsSync(join(folder, path)) ? readFileSync(join(folder, path), 'utf8') : ''));
  }
  return folder;
}
/** Builds a copy and gives the folder of the build. `files`: { path in it: text or Buffer }, put there after the build. */
export function build(change = {}, files = {}) {
  const folder = copy(change);
  const done = spawnSync('npx', ['--no-install', 'vite', 'build', '--logLevel', 'error'], { cwd: folder, encoding: 'utf8' });
  if (done.status) throw new Error(`the build failed: ${done.stdout}${done.stderr}`);
  for (const [path, content] of Object.entries(files)) {
    mkdirSync(dirname(join(folder, 'dist', path)), { recursive: true });
    writeFileSync(join(folder, 'dist', path), content);
  }
  return join(folder, 'dist');
}
export const removeBuilds = () => { for (const folder of made.splice(0)) rmSync(folder, { recursive: true, force: true }); };
/** main.tsx that also starts offline.ts, as long as the app does not do it itself. */
export const STARTS = { 'client/src/main.tsx': (text) => (text.includes('startOffline') ? text : `${text}\nimport { startOffline } from "./core/offline";\nstartOffline();\n`) };

/** Serves a build. host.dist and host.mode may change at any time; mode: "on", "off" (no answer at all) or "sign-in" (every request is sent on to another address). host.asked lists the paths. */
export async function serve(dist) {
  const listen = (answer) => new Promise((done) => { const server = createServer(answer); server.listen(0, '127.0.0.1', () => done(server)); });
  const other = await listen((_, res) => res.writeHead(200, { 'Content-Type': TYPES['.html'], 'Access-Control-Allow-Origin': '*' }).end('<h1>Sign in here</h1>'));
  const host = { dist, mode: 'on', asked: [] };
  const server = await listen((req, res) => {
    const { pathname, search } = new URL(req.url, 'http://host');
    host.asked.push(pathname + search);
    if (host.mode === 'off') return req.socket.destroy();
    if (host.mode === 'sign-in') return res.writeHead(302, { Location: `http://127.0.0.1:${other.address().port}/login` }).end();
    let file = join(host.dist, pathname);
    if (!existsSync(file) || statSync(file).isDirectory()) file = join(host.dist, 'index.html');
    const range = /bytes=(\d+)-(\d*)/.exec(req.headers.range ?? ''), { size } = statSync(file);
    const [start, end] = range ? [Number(range[1]), range[2] ? Number(range[2]) : size - 1] : [0, size - 1];
    res.writeHead(range ? 206 : 200, { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream', 'Cache-Control': 'no-cache', 'Accept-Ranges': 'bytes', 'Content-Length': end - start + 1, ...(range && { 'Content-Range': `bytes ${start}-${end}/${size}` }) });
    return createReadStream(file, { start, end }).pipe(res);
  });
  return Object.assign(host, { url: `http://127.0.0.1:${server.address().port}`, close() { for (const s of [server, other]) { s.closeAllConnections(); s.close(); } } });
}

/** A visit with a connection by a phone that has the made-up data of the first app; it ends when everything is kept. */
export async function visit(page, host) {
  const { makeV1 } = await import('./v1-data.ts');
  await page.addInitScript((text) => { localStorage.getItem('my-training:data:v1') ?? localStorage.setItem('my-training:data:v1', text); }, JSON.stringify(makeV1()));
  await page.goto(host.url);
  await page.evaluate(async () => { const { active } = await navigator.serviceWorker.ready; if (active.state !== 'activated') await new Promise((done) => active.addEventListener('statechange', () => active.state === 'activated' && done())); });
}
