import { parseImport } from '../../files/transfer';
export function readV1(text: string): any {
  let v: any; try { v = JSON.parse(text); } catch { return { ok: false, reason: 'not-v1' }; }
  if (v && ('app' in v || 'data' in v)) v = v.app === 'my-training' ? v.data : null;
  if (typeof v?.version !== 'number' || v.version < 1) return { ok: false, reason: 'not-v1' };
  if (v.version > 1) return { ok: false, reason: 'newer' };
  const r = parseImport(text); return r.ok ? { ok: true, data: r.data } : { ok: false, reason: 'damaged' };
}
