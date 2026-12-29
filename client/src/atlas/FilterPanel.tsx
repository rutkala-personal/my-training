import { MuscleList } from '../body/MuscleList';
import names from '../core/names.json';
import { useLanguage } from '../i18n/language';
import { pick } from '../i18n/text';
export function FilterPanel({ filter, exercises, inPlan, onChange }: any) {
  const { language: l } = useLanguage(), pl = l === 'pl', set = (k: string, v: any) => onChange({ ...filter, [k]: filter[k] === v || (k === 'inMyPlan' && filter[k]) ? null : v });
  const B = (k: string, v: any, t: string) => <button key={t} type="button" aria-pressed={k === 'inMyPlan' ? !!filter[k] : filter[k] === v} onClick={() => set(k, v)}>{t}</button>;
  const G = (k: string, src: Record<string, any>, t: string) => <div role="group" aria-label={t}>{[...new Set(exercises.map((e: any) => e.entry?.[k]).filter(Boolean))].map((x: any) => B(k, x, pick(src[x] ?? { en: x }, l).text))}</div>;
  return <div>{B('laterality', 'unilateral', pl ? 'Jedna strona' : 'One side')}{B('laterality', 'bilateral', pl ? 'Obie strony' : 'Both sides')}{B('inMyPlan', inPlan, pl ? 'W moim planie' : 'In my plan')}{B('notChecked', true, pl ? 'Niesprawdzone' : 'Not checked')}{G('modality', names.modalities, pl ? 'Rodzaj' : 'Kind')}{G('family', names.families, pl ? 'Ruch' : 'Movement')}<h2>{pl ? 'Mięsień' : 'Muscle'}</h2><MuscleList onPick={(m) => onChange({ ...filter, muscle: m })} /></div>;
}
