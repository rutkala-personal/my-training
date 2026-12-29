import { useRef, useState } from 'react';
import { useStore } from '../core/db/store';
import { readAll } from '../core/db/read';
import { dayLabel, localDay } from '../core/day';
import { useLanguage } from '../i18n/language';
import { plural } from '../i18n/words';
import { exportName, makeExport } from './export';
import { readFile } from './import';
import { replaceAll } from './replace';
export function FilesPanel() {
  const s = useStore(), { language: l } = useLanguage(), pick = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<any>(null), [fault, setFault] = useState(''), [said, setSaid] = useState('');
  const pl = l === 'pl', t = (en: string, p: string) => (pl ? p : en);
  const line = (p: number, e: number, n: number) => `${p} ${plural(l, p, pl ? ['plan', 'plany', 'planów'] : ['plan', 'plans', 'plans'])}, ${e} ${plural(l, e, pl ? ['sesja', 'sesje', 'sesji'] : ['session', 'sessions', 'sessions'])}, ${n} ${plural(l, n, pl ? ['seria', 'serie', 'serii'] : ['set', 'sets', 'sets'])}`;
  const save = async () => {
    const now = new Date(), old = await s.db!.get('meta', 'before-upgrade'), name = exportName(now);
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(makeExport(await readAll(s.db!), (old?.value as string) ?? null, now))])); a.download = name; a.click();
    await s.apply({ put: { meta: [{ key: 'settings', value: { ...s.data.settings, lastExportAt: now.toISOString() } }] } }); setSaid(t(`Saved as ${name}`, `Zapisano jako ${name}`));
  };
  const chose = async (f: File) => { setFile(null); setFault(''); setSaid(''); const r = readFile(await f.text()); if (r.ok) setFile(r); else setFault(({ file: t('This is not a my-training file.', 'To nie jest plik my-training.'), newer: 'This file comes from a newer version of the app.', 'too-big': 'This file is too big.', damaged: 'This file is damaged.' } as any)[r.where] ?? `This file is damaged (${r.where}).`); };
  const replace = async () => { try { await replaceAll(s.db!, file.data, file.beforeUpgrade); await s.reload(); setFile(null); setSaid('Your data was replaced.'); } catch { setFault('Your data was not replaced.'); } };
  const v = file && (file.from === 'v1' ? 1 : 2), d = file?.exportedAt && dayLabel(localDay(new Date(file.exportedAt)), localDay(new Date()), l);
  return <section><button onClick={save}>{t('Export', 'Eksportuj')}</button><button onClick={() => pick.current!.click()}>{t('Import', 'Importuj')}</button>
    <input ref={pick} type="file" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void chose(f); }} />
    {said && <p>{said}</p>}{fault && <p role="alert">{fault} {t('Nothing was changed.', 'Nic nie zmieniono.')}</p>}
    {file && <div><p>{d ? t(`File of ${d}, version ${v}`, `Plik: ${d}, wersja ${v}`) : t(`File, version ${v}`, `Plik, wersja ${v}`)}</p><p>{line(file.counts.plans, file.counts.sessions, file.counts.sets)} {t('in the file', 'w pliku')}</p>
      <p>{line(s.data.sessionPlans.length, s.data.sessions.length, s.data.setRecords.filter((r) => r.setsGiven).length)} {t('on this phone', 'na tym telefonie')}</p>
      <button onClick={replace}>{t('Replace my data', 'Zastąp moje dane')}</button><button onClick={save}>{t('Export first', 'Najpierw eksportuj')}</button><button onClick={() => setFile(null)}>{t('Cancel', 'Anuluj')}</button></div>}</section>;
}
