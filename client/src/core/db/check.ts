export function checkAppData(d: any): any {
  if (!d || !Array.isArray(d.setRecords)) return { ok: false, where: 'setRecords' };
  const i = d.setRecords.findIndex((r: any) => typeof r.kg === 'string'); return i < 0 ? { ok: true, data: d } : { ok: false, where: `setRecords ${i} kg` };
}
