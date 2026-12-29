import { useLanguage } from './language';
export function pick(t: any, l: 'en' | 'pl') { const a = t[l]?.trim() ? t[l] : '', o = l === 'en' ? 'pl' : 'en', b = t[o]?.trim() ? t[o] : ''; return a ? { text: a, other: false } : { text: b, other: !!b }; }
export function TwoLanguageText({ text }: { text: any }) { const { language } = useLanguage(), p = pick(text, language), o = language === 'en' ? 'pl' : 'en'; return p.other ? <><span lang={o}>{p.text}</span> <small aria-hidden="true">{o.toUpperCase()}</small></> : <>{p.text}</>; }
