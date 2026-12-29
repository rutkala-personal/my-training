import { useOffline } from '../core/offline';
import { useWords } from '../i18n/language';
const W = { en: { t: 'Sign in to get updates', l: 'Sign in' }, pl: { t: 'Zaloguj się, aby dostać aktualizacje', l: 'Zaloguj się' } };
export function SignInNote() { const w = useWords(W), { signInNeeded } = useOffline(); return signInNeeded ? <p><span>{w.t}</span> <a href="/?signin">{w.l}</a></p> : null; }
