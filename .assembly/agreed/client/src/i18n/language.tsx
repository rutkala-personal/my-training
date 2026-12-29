// Agreed names of client/src/i18n/language.tsx (CORE-030). Language is the type of ./words.
import type { ReactNode } from 'react';
import type { Language } from './words';

/** Stands inside StoreProvider. */
export declare function LanguageProvider(props: { children?: ReactNode }): ReactNode;
/** Outside LanguageProvider the language is "en" and setLanguage does nothing: the screens of v1 stand there. */
export declare function useLanguage(): { language: Language; setLanguage(language: Language): Promise<void> };
/** The words of the present language, from a list made with defineWords. */
export declare function useWords<W>(words: { en: W; pl: W }): W;
