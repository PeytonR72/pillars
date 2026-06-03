// Per-pillar palette, keyed by 1-based pillar position. Pure UI constants —
// safe to import in client components.
//   grad / ink : solid gradient-slab card (dashboard) + readable text on it
//   a / b / bar: glow blooms + accent color (check-in wizard)
//
// Order is curated to the fixed pillar set:
//   1 Gym → ember · 2 Sleep → blue · 3 Food → violet · 4 Work → rose · 5 Productivity → lime
// Tones are muted a notch to sit calmly within the dark theme.

export type PillarHue = {
  grad: string;
  ink: string;
  a: string;
  b: string;
  bar: string;
};

export const PILLAR_HUES: PillarHue[] = [
  {
    grad: 'linear-gradient(150deg,#e2935f 0%,#d2727f 55%,#c45f78 100%)',
    ink: '#2a0f08',
    a: 'rgba(230,140,90,0.5)',
    b: 'rgba(215,110,125,0.4)',
    bar: '#e89a63',
  }, // ember — Gym
  {
    grad: 'linear-gradient(150deg,#6fa3d6 0%,#5f82c6 55%,#5a6fbd 100%)',
    ink: '#0a1626',
    a: 'rgba(120,165,220,0.48)',
    b: 'rgba(100,124,196,0.42)',
    bar: '#83aee2',
  }, // blue — Sleep
  {
    grad: 'linear-gradient(150deg,#b6a6e6 0%,#917fd4 58%,#7e72cc 100%)',
    ink: '#160e30',
    a: 'rgba(170,150,224,0.5)',
    b: 'rgba(138,126,208,0.42)',
    bar: '#a892e8',
  }, // violet — Food
  {
    grad: 'linear-gradient(150deg,#e2a0c0 0%,#d4759c 58%,#c8658f 100%)',
    ink: '#2a0d1a',
    a: 'rgba(222,150,188,0.46)',
    b: 'rgba(210,110,152,0.4)',
    bar: '#e58cb6',
  }, // rose — Work
  {
    grad: 'linear-gradient(150deg,#a6d488 0%,#67c29a 70%,#48b291 100%)',
    ink: '#0c1d10',
    a: 'rgba(150,205,128,0.44)',
    b: 'rgba(92,196,152,0.4)',
    bar: '#88d08c',
  }, // lime — Productivity
];

export function hueFor(position: number): PillarHue {
  return PILLAR_HUES[(position - 1) % PILLAR_HUES.length];
}
