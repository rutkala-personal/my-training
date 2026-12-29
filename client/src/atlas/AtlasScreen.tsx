import { useEffect, useMemo, useRef, useState } from 'react';
import { useCatalog } from '../core/catalog';
import { useStore } from '../core/db/store';
import { resolve } from '../core/exercise';
import names from '../core/names.json';
import { useRoute } from '../core/route';
import { ErrorState, LoadingState } from '../core/states';
import { useLanguage } from '../i18n/language';
import { pick } from '../i18n/text';
import { plural } from '../i18n/words';
import { FilterPanel } from './FilterPanel';
import { chips, narrow } from './filters';
import { find, makeIndex } from './search';
export function AtlasScreen({ onChoose }: { onChoose?: (id: string) => void }) {
  const c = useCatalog(), { data } = useStore(), { route, open } = useRoute(), { language: l } = useLanguage(), pl = l === 'pl', E: Record<string, any> = names.equipment;
  const inPlan = useMemo(() => { const p = new Set(data.sessionPlans.filter((x: any) => !x.archivedAt).map((x: any) => x.id)); return data.planItems.filter((i: any) => !i.archivedAt && i.exerciseId && p.has(i.planId)).map((i: any) => i.exerciseId); }, [data]);
  const w: any = route.with?.filter, [f, setF] = useState<any>(() => ({ muscle: w?.muscle, notChecked: w?.notChecked, inMyPlan: w?.inMyPlan ? inPlan : null })), [q, setQ] = useState(''), [n, setN] = useState(40), [panel, setPanel] = useState(false), [all, setAll] = useState(false);
  const list = useMemo(() => [...c.exercises, ...data.ownExercises].map((e: any) => resolve(e.id, c, data)!).filter((e) => !e.retired), [c, data]), index = useMemo(() => makeIndex(list.map((e) => ({ ...e, aliases: e.entry?.aliases ?? { en: [], pl: [] } })) as any), [list]);
  const place = data.places.find((p: any) => p.id === data.settings.placeId) ?? null, found = narrow(find(index, q) as any, { ...f, place: all ? null : place });
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { const o = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) setN((k) => k + 40); }, { rootMargin: '300px' }); if (end.current) o.observe(end.current); return () => o.disconnect(); }, [n, c.status]);
  if (c.status === 'loading') return <LoadingState label={pl ? 'Wczytuję ćwiczenia' : 'Loading exercises'} />;
  if (c.status === 'failed') return <ErrorState title="Atlas" body="Training still works" onAction={c.retry} />;
  const N = { muscle: (i: string) => pick(c.muscles.find((m: any) => m.id === i)?.name ?? {}, l).text, family: (i: string) => pick((names.families as any)[i], l).text, modality: (i: string) => pick((names.modalities as any)[i], l).text };
  return <main><input type="search" aria-label={pl ? 'Szukaj ćwiczeń' : 'Search exercises'} value={q} onChange={(e) => { setQ(e.target.value); setN(40); }} />
    {place && <p><span>{place.name}</span><button type="button" onClick={() => setAll(!all)}>{all ? `${pl ? 'Tylko' : 'Only'} ${place.name}` : pl ? 'Pokaż wszystkie' : 'Show all'}</button></p>}<button type="button" onClick={() => open({ screen: 'places', from: 'atlas' })}>{place ? (pl ? 'Zmień miejsce' : 'Change place') : pl ? 'Wybierz miejsce' : 'Choose place'}</button>
    <button type="button" aria-expanded={panel} onClick={() => setPanel(!panel)}>{pl ? 'Filtry' : 'Filters'}</button>{panel && <FilterPanel filter={f} exercises={list} inPlan={inPlan} onChange={setF} />}
    {chips(f, N, l).map((x) => <button key={x.part} type="button" onClick={() => setF(x.without)}>{x.label} ×</button>)}
    <p role="status">{found.length} {plural(l, found.length, pl ? ['ćwiczenie', 'ćwiczenia', 'ćwiczeń'] : ['exercise', 'exercises', 'exercises'])}</p>
    {!found.length && <><p>{pl ? 'Nic nie znaleziono' : 'Nothing found'}</p><button type="button" onClick={() => { setQ(''); setF({}); }}>{pl ? 'Wyczyść szukanie i filtry' : 'Clear search and filters'}</button></>}
    <ul>{found.slice(0, n).map((e: any) => <li key={e.id}><button type="button" style={{ minHeight: 60 }} onClick={() => (onChoose ? onChoose(e.id) : open({ screen: 'exercise', id: e.id, from: 'atlas' }))}>{pick(e.name, l).text}<br />{e.equipment.map((x: string) => pick(E[x] ?? { en: x }, l).text).join(', ')}{inPlan.includes(e.id) && ` · ${pl ? 'w planie' : 'in plan'}`}{e.own && ` · ${pl ? 'Twoje' : 'Yours'}`}</button></li>)}</ul>{n < found.length && <div ref={end} />}
    <button type="button" onClick={() => open({ screen: 'own-exercise', from: 'atlas', with: { name: q.trim() } })}>{pl ? 'Dodaj własne' : 'Add your own'}</button></main>;
}
