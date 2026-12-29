import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { get } from './downloads.ts';
const got = await get('clips'), tmp = mkdtempSync(join(tmpdir(), 'clips-')), out = 'client/public/clips', clips: Record<string, boolean> = {}, missing: string[] = [], broken: string[] = [];
try {
  for (const b of got.values()) for (let i = 0; b[i]; ) { const txt = (a: number, z: number) => b.toString('utf8', i + a, i + z).replace(/\0.*$/s, '').trim(), name = txt(0, 100).replace(/^\.\//, ''), size = parseInt(txt(124, 136), 8) || 0; if (txt(156, 157) === '0' && /^[\w.-]+$/.test(name)) writeFileSync(join(tmp, name), b.subarray(i + 512, i + 512 + size)); i += 512 + Math.ceil(size / 512) * 512; }
  mkdirSync(out, { recursive: true });
  for (const { id } of JSON.parse(readFileSync('content/base/exercises.json', 'utf8'))) {
    const two = ['mp4', 'webp'].map((x) => `${id}.${x}`), from = two.map((f) => join(tmp, f)); let ok = from.every((f) => existsSync(f)); if (!ok) missing.push(id);
    else { const p = spawnSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=codec_name', '-of', 'csv=p=0', from[0]!], { encoding: 'utf8' }); ok = p.status === 0 && !!p.stdout.trim() && statSync(from[1]!).size > 0; if (!ok) broken.push(id); }
    clips[id] = ok; two.forEach((f, i) => (ok ? copyFileSync(from[i]!, join(out, f)) : rmSync(join(out, f), { force: true })));
  }
} finally { rmSync(tmp, { recursive: true, force: true }); }
writeFileSync('content/clips.json', `${JSON.stringify(clips, null, 1)}\n`);
console.log(`${Object.values(clips).filter(Boolean).length} clips`); if (missing.length) console.log(`missing: ${missing.join(', ')}`); if (broken.length) console.log(`broken: ${broken.join(', ')}`);
process.exitCode = spawnSync('node', [fileURLToPath(new URL('./build.ts', import.meta.url))], { stdio: 'inherit' }).status ?? 1;
