import { useCatalog } from '../core/catalog';
import { TwoLanguageText } from '../i18n/text';
export function MuscleList({ onPick }: { onPick: (id: string) => void }) { const { groups, muscles } = useCatalog(); return <>{groups.map((g: any) => <section key={g.id}><h3><TwoLanguageText text={g.name} /></h3>{muscles.filter((m: any) => m.groupId === g.id).map((m: any) => <button key={m.id} type="button" onClick={() => onPick(m.id)} style={{ minHeight: 44, minWidth: 44 }}><TwoLanguageText text={m.name} /></button>)}</section>)}</>; }
