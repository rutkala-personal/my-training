import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
export async function get(kind: 'base' | 'clips') { const l = JSON.parse(readFileSync('content/sources.json', 'utf8')).filter((s: any) => (s.id === 'peak-health-clips') === (kind === 'clips')).flatMap((s: any) => s.files) as { file: string; address: string; sha256: string }[], out = new Map<string, Buffer>(), bad: string[] = [];
  for (const e of l) { const r = await fetch(e.address); if (!r.ok) { bad.push(`${e.file}: status ${r.status}`); continue; } const b = Buffer.from(await r.arrayBuffer()); if (createHash('sha256').update(b).digest('hex') !== e.sha256) bad.push(`${e.file}: checksum differs`); out.set(e.file, b); }
  if (bad.length) { console.log(bad.join('\n')); process.exit(1); } return out; }
