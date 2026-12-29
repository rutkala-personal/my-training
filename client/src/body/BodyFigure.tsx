import { useEffect, useState, type MouseEvent } from 'react';
import { useCatalog } from '../core/catalog';
import type { FigureView } from '../core/catalog-types';
import { useLanguage, useWords } from '../i18n/language';
import { pick } from '../i18n/text';
import { nearest, type Shape } from './nearest';
const W = { en: { body: 'Body, front and back', most: 'Most load', front: 'Front', back: 'Back', dashed: 'Dashed: lies underneath' }, pl: { body: 'Ciało, przód i tył', most: 'Najwięcej obciążenia', front: 'Przód', back: 'Tył', dashed: 'Linia przerywana: leży pod spodem' } };
const NS = 'http://www.w3.org/2000/svg';
function rings(d: string) { return d.split(/(?=M)/).filter((x) => x.trim()).map((x) => { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', x); const n = p.getTotalLength(), k = Math.max(8, Math.ceil(n / 3)); return Array.from({ length: k }, (_, i) => { const q = p.getPointAtLength((n * i) / k); return { x: q.x, y: q.y }; }); }); }
export function BodyFigure({ levels, selected, title, onPick }: { levels: Record<string, number>; selected?: string | null; title?: string; onPick?: (id: string) => void }) {
  const { figure, muscles } = useCatalog(), { language } = useLanguage(), w = useWords(W), [own, setOwn] = useState<string | null>(selected ?? null);
  useEffect(() => setOwn(selected ?? null), [selected]);
  if (!figure) return null;
  const hidden = new Set(muscles.filter((m: any) => m.hidden).map((m: any) => m.id));
  const drawn = (v: FigureView) => [...v.regions.filter((r) => !hidden.has(r.id)), ...v.regions.filter((r) => hidden.has(r.id) && ((levels[r.id] ?? 0) > 0 || own === r.id))];
  const top = muscles.map((m: any) => ({ n: pick(m.name, language).text, l: levels[m.id] ?? 0 })).filter((x: any) => x.l > 0).sort((a: any, b: any) => b.l - a.l).slice(0, 3).map((x: any) => x.n[0].toLowerCase() + x.n.slice(1));
  const tap = (v: FigureView, list: any[]) => (e: MouseEvent<SVGSVGElement>) => { const b = e.currentTarget.getBoundingClientRect(), k = b.width / v.width, p = { x: (e.clientX - b.x) / k, y: (e.clientY - b.y) / k };
    const s: Shape[] = list.flatMap((r) => { const g = rings(r.d); return [{ id: r.id, rings: g }, { id: r.id, rings: g.map((q) => q.map((o) => ({ x: v.width - o.x, y: o.y }))) }]; }); const id = nearest(p, s, k); if (id) { setOwn(id); onPick!(id); } };
  const views = [[figure.front, w.front], [figure.back, w.back]] as const;
  return <div><div role="img" aria-label={(title ?? w.body) + (top.length ? `. ${w.most}: ${top.join(', ')}` : '')} style={{ display: 'flex' }}>
    {views.map(([v, n]) => { const list = drawn(v), paths = list.map((r, i) => <path key={i} d={r.d} data-muscle={r.id} style={{ fill: `var(--load-${levels[r.id] ?? 0})`, stroke: own === r.id || hidden.has(r.id) ? 'var(--text)' : 'var(--surface)', strokeWidth: own === r.id ? 4 : 1, strokeDasharray: hidden.has(r.id) ? '4 3' : undefined }} />);
      return <div key={n} style={{ flex: 1, textAlign: 'center' }}><svg aria-hidden="true" viewBox={`0 0 ${v.width} ${v.height}`} style={{ width: '100%', overflow: 'visible' }} onClick={onPick && tap(v, list)}><path d={v.outline} style={{ fill: 'var(--border)' }} />{paths}<g transform={`translate(${v.width} 0) scale(-1 1)`}>{paths}</g></svg>{n}</div>; })}
  </div>{views.some(([v]) => drawn(v).some((r) => hidden.has(r.id))) && <p>{w.dashed}</p>}</div>;
}
