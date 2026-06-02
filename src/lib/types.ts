export type Pillar = {
  id: string;
  name: string;
  goal: number;       // 1-10 streak threshold
  position: number;   // 1-5 order
  emoji: string | null;
};

export type Rating = {
  pillarId: string;
  day: string;        // YYYY-MM-DD logical day
  score: number;      // 1-10
  note: string | null;
};

export type WeeklyReport = {
  id: string;
  weekStart: string;  // YYYY-MM-DD (Mon)
  weekEnd: string;    // YYYY-MM-DD (Sun)
  content: string;    // markdown
  statsJson: unknown;
  model: string;
  generatedAt: string;
};
