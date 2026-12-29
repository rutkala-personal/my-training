import { createContext, useContext, useEffect, useMemo, type ReactNode } from 'react';
import { useStore } from '../core/db/store';
import type { Language } from './words';
const C = createContext<any>({ language: 'en', setLanguage: async () => {} });
export function LanguageProvider({ children }: { children?: ReactNode }) {
  const { data, apply } = useStore(), language: Language = data.settings.language ?? (navigator.language.startsWith('pl') ? 'pl' : 'en');
  useEffect(() => { document.documentElement.lang = language; }, [language]);
  const v = useMemo(() => ({ language, setLanguage: async (l: Language) => { await apply({ put: { meta: [{ key: 'settings', value: { ...data.settings, language: l } }] } }); } }), [language, data, apply]);
  return <C.Provider value={v}>{children}</C.Provider>;
}
export const useLanguage = () => useContext(C);
export const useWords = <W,>(w: { en: W; pl: W }): W => w[useLanguage().language as Language];
