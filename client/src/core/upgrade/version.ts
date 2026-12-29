export const judge = (s: { version: number; minReader?: number } | null, app: number) => !s ? 'empty' : s.version < 2 ? 'upgrade' : (s.minReader ?? s.version) > app ? 'too-new' : 'open';
