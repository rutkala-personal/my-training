export const step = (l: number, h: number) => (l <= 0 || h <= 0 ? 0 : Math.min(5, Math.ceil((l / h) * 5 - 1e-9)));
export const shareStep = (s: number) => (s === 1 ? 5 : s === 0.5 ? 3 : 1);
const W = { en: ['Primary', 'Secondary', 'Light'], pl: ['Główny', 'Pomocniczy', 'Lekki'] };
export const shareWord = (s: number, l: 'pl' | 'en') => W[l][s === 1 ? 0 : s === 0.5 ? 1 : 2];
