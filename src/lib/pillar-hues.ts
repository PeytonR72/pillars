// Per-pillar hue palette (a/b = glow blooms, bar = line/accent color), keyed by
// 1-based pillar position. Pure UI constants — safe to import in client components.

export type PillarHue = { a: string; b: string; bar: string };

export const PILLAR_HUES: PillarHue[] = [
  { a: 'rgba(255,138,61,0.55)', b: 'rgba(255,45,117,0.42)', bar: '#ff9a55' }, // ember
  { a: 'rgba(163,255,94,0.48)', b: 'rgba(34,211,166,0.42)', bar: '#9bf06a' }, // lime
  { a: 'rgba(179,157,255,0.55)', b: 'rgba(99,102,241,0.46)', bar: '#b39dff' }, // violet
  { a: 'rgba(255,158,203,0.5)', b: 'rgba(255,61,139,0.42)', bar: '#ff8ec0' }, // rose
  { a: 'rgba(111,210,255,0.5)', b: 'rgba(123,131,255,0.46)', bar: '#7fd0ff' }, // cyan
];

export function hueFor(position: number): PillarHue {
  return PILLAR_HUES[(position - 1) % PILLAR_HUES.length];
}
