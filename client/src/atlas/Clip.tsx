import { useState } from 'react';
import { useWords } from '../i18n/language';
const W = { en: { none: 'No demonstration for this exercise', off: 'Plays when you are online', play: 'Play demonstration' }, pl: { none: 'Brak demonstracji tego ćwiczenia', off: 'Odtworzy się, gdy będziesz online', play: 'Odtwórz demonstrację' } };
export function Clip({ id, name, clip }: { id: string; name: string; clip: boolean }) {
  const w = useWords(W), [go, setGo] = useState(() => !matchMedia('(prefers-reduced-motion: reduce)').matches), [bad, setBad] = useState(false), still = `/clips/${id}.webp`;
  if (!clip) return <p>{w.none}</p>;
  return <div style={{ background: '#ffffff' }}>{go && !bad ? <video ref={(v) => { if (v) v.muted = true; }} src={`/clips/${id}.mp4`} poster={still} loop muted playsInline autoPlay aria-label={name} onError={() => setBad(true)} style={{ width: '100%' }} /> : <><img src={still} alt={name} style={{ width: 200, height: 200 }} />{bad ? <p style={{ color: '#000' }}>{w.off}</p> : <button type="button" style={{ minHeight: 44 }} onClick={() => setGo(true)}>{w.play}</button>}</>}</div>;
}
