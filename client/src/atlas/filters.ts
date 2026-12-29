import { fitsPlace } from '../core/exercise';
export const narrow = (l: any[], f: any) => l.filter((e) => !e.retired && (!f.muscle || e.muscles.some((m: any) => m.id === f.muscle)) && (!f.family || e.entry?.family === f.family) && (!f.modality || e.entry?.modality === f.modality) && (!f.laterality || e.laterality === f.laterality) && (!f.inMyPlan || f.inMyPlan.includes(e.id)) && (!f.notChecked || (!e.checked && !e.own)) && fitsPlace(e, f.place ?? null));
export function chips(f: any, n: any, l: 'en' | 'pl') {
  const t = (en: string, pl: string) => (l === 'pl' ? pl : en), label: any = { muscle: n.muscle, family: n.family, modality: n.modality, laterality: (x: string) => (x === 'unilateral' ? t('One side', 'Jedna strona') : t('Both sides', 'Obie strony')), inMyPlan: () => t('In my plan', 'W moim planie'), notChecked: () => t('Not checked', 'Niesprawdzone'), place: (p: any) => p.name };
  return Object.keys(label).filter((p) => f[p]).map((part) => { const without = { ...f }; delete without[part]; return { part, label: label[part](f[part]), without }; });
}
