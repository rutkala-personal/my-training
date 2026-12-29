import { useCatalog } from '../core/catalog';
import { useLanguage } from '../i18n/language';
import { pick } from '../i18n/text';
import { plural } from '../i18n/words';
import { shareStep, shareWord, step } from './scale';
export function LoadList({ exercise, load }: any) {
  const { muscles, groups } = useCatalog(), { language: l } = useLanguage();
  const val: Record<string, number> = load ? load.muscles : Object.fromEntries((exercise?.muscles ?? []).map((m: any) => [m.id, m.share]));
  const high = Math.max(0, ...Object.values(val)), sets = (n: number) => `${n.toLocaleString(l)} ${plural(l, n, l === 'pl' ? ['seria', 'serie', 'serii'] : ['set', 'sets', 'sets'])}`, rows: any[] = [];
  for (const g of groups) { const all = muscles.filter((m: any) => m.groupId === g.id), by = new Map<number, any[]>();
    for (const m of all) if (val[m.id] !== undefined && (!load || val[m.id]! > 0)) by.set(val[m.id]!, [...(by.get(val[m.id]!) ?? []), m]);
    for (const [v, ms] of by) { const whole = ms.length === all.length && all.length > 1 && (!load || load.groups[g.id] === v), rough = exercise && !exercise.fine;
      rows.push({ v, t: [whole || rough ? pick(g.name, l).text : ms.map((m) => pick(m.name, l).text).join(', '), ...(rough ? [l === 'pl' ? 'cała grupa' : 'whole group'] : []), load ? sets(v) : shareWord(v, l)].join(' · ') }); } }
  rows.sort((a, b) => b.v - a.v);
  return <ul>{rows.map((r) => <li key={r.t}><span aria-hidden="true" style={{ display: 'inline-block', width: 16, height: 16, background: `var(--load-${load ? step(r.v, high) : shareStep(r.v)})` }} />{r.t}</li>)}{load?.unlinked > 0 && <li>{l === 'pl' ? 'Poza mapą ciała' : 'Not on the body map'}: {sets(load.unlinked)}</li>}</ul>;
}
