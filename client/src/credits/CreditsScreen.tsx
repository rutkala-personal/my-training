import sources from '../../../content/sources.json';
import { useLanguage } from '../i18n/language';
const PL: Record<string, string> = { 'open-exercise-db': 'nazwy, mięśnie, sprzęt i instrukcje', 'peak-health-clips': 'filmy i zdjęcia', 'humanome-drawings': 'rysunki ciała', 'humanome-grading': 'udział mięśni', 'movekit-names': 'polskie nazwy' };
export function CreditsScreen({ onBack }: { onBack: () => void }) { const pl = useLanguage().language === 'pl', a = { target: '_blank', rel: 'noopener noreferrer' };
  return <main><button type="button" onClick={onBack}>{pl ? 'Wstecz' : 'Back'}</button><h1>{pl ? 'Źródła i licencje' : 'Sources and licences'}</h1><p>{pl ? 'Rysunki ciała zostały przez nas odbite do całej sylwetki.' : 'We mirrored the drawings of the body to a whole body.'}</p><ul>{sources.map((s) => <li key={s.id}><h2><a href={s.address} {...a}>{s.name}</a></h2><p>{pl ? PL[s.id] : s.taken}</p><p>{s.credit}</p><a href={s.licenceAddress} {...a}>{s.licence}</a></li>)}</ul></main>; }
