import { useState } from 'react';
import { useCatalog } from '../core/catalog';
import { useStore } from '../core/db/store';
import { fitsPlace, resolve } from '../core/exercise';
import { hardSets, isHard } from '../core/hard-sets';
import names from '../core/names.json';
import { useRoute } from '../core/route';
import { addDays, daysBetween, localDay } from '../core/day';
import { useLanguage } from '../i18n/language';
import { pick } from '../i18n/text';
import { plural } from '../i18n/words';
import { BodyFigure } from './BodyFigure';
import { loadOf } from './load';
import { MuscleList } from './MuscleList';
import { shareWord } from './scale';
export function MuscleScreen() {
  const { route, open, back } = useRoute(), { data, allLoaded } = useStore(), c = useCatalog(), { language: l } = useLanguage(), pl = l === 'pl', id = route.id ?? '';
  const [list, setList] = useState(false), [all, setAll] = useState(false), [days, setDays] = useState(7);
  const m = c.muscles.find((x: any) => x.id === id); if (!m) return null;
  const place = data.places.find((p: any) => p.id === data.settings.placeId) ?? null, E: Record<string, any> = names.equipment;
  const every = [...c.exercises, ...data.ownExercises].map((e: any) => resolve(e.id, c, data)!).filter((e) => !e.retired && e.muscles.some((x) => x.id === id));
  const shown = every.filter((e) => all || fitsPlace(e, place)), go = (x: string) => open({ screen: 'muscle', id: x });
  const today = localDay(new Date()), from = addDays(today, 1 - days);
  const sharesOf = (e: string) => resolve(e, c, data)?.muscles.map((x) => ({ ...x, groupId: c.muscles.find((y: any) => y.id === x.id)!.groupId })) ?? null;
  const n = loadOf(hardSets(data.setRecords.filter((r: any) => r.day >= from && r.day <= today)), sharesOf).muscles[id] ?? 0;
  const last = data.setRecords.filter((r: any) => r.exerciseId && isHard(r) && sharesOf(r.exerciseId)?.some((x) => x.id === id && x.share > 0)).map((r: any) => r.day).sort().at(-1);
  const d = last ? daysBetween(last, today) : 0, when = pl ? ['dziś', 'wczoraj'][d] ?? `${d} dni temu` : ['today', 'yesterday'][d] ?? `${d} days ago`;
  const line = `${n.toLocaleString(l)} ${plural(l, n, pl ? ['ciężka seria', 'ciężkie serie', 'ciężkich serii'] : ['hard set', 'hard sets', 'hard sets'])} ${pl ? 'w' : 'in'} ${days} ${pl ? 'dni' : 'days'}`;
  return <main><button type="button" onClick={back}>{pl ? 'Wstecz' : 'Back'}</button><h1>{pick(m.name, l).text}</h1>
    <p>{last ? `${line} · ${pl ? 'trening' : 'trained'} ${when}` : allLoaded ? (pl ? 'Jeszcze nie trenowane' : 'Not trained yet') : line}</p>
    {[7, 28].map((k) => <button key={k} type="button" aria-pressed={days === k} onClick={() => setDays(k)}>{k} {pl ? 'dni' : 'days'}</button>)}
    <button type="button" aria-pressed={!list} onClick={() => setList(false)}>{pl ? 'Ciało' : 'Body'}</button><button type="button" aria-pressed={list} onClick={() => setList(true)}>{pl ? 'Lista mięśni' : 'List of muscles'}</button>
    {list ? <MuscleList onPick={go} /> : <BodyFigure levels={{ [id]: 5 }} selected={id} onPick={go} />}
    {[1, 0.5, 0].map((s) => { const es = shown.filter((e) => e.muscles.find((x) => x.id === id)!.share === s); return es.length > 0 && <section key={s}><h2>{shareWord(s, l)}</h2><ul>{es.map((e) => <li key={e.id}><button type="button" onClick={() => open({ screen: 'exercise', id: e.id, from: 'muscle' })}>{pick(e.name, l).text}<br />{e.equipment.map((q) => pick(E[q] ?? { en: q }, l).text).join(', ')}</button></li>)}</ul></section>; })}
    {!shown.length && every.length > 0 && <p>{pl ? 'Brak ćwiczeń z Twoim sprzętem' : 'No exercise with your equipment'}</p>}
    {shown.length < every.length && <button type="button" onClick={() => setAll(true)}>{pl ? 'Pokaż wszystkie' : 'Show all'}</button>}</main>;
}
