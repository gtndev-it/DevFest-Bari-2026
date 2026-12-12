export type GameState = 'TITLE_MENU' | 'PLAYING' | 'PAUSED' | 'GAME_OVER';

export type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

export type SpeedPreset = 'chill' | 'normal' | 'turbo';

export type WallMode = 'solid' | 'wrap';

export interface GridPoint {
  x: number;
  y: number;
}

export interface BonusOrb {
  pos: GridPoint;
  expiresAt: number;
  durationMs: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

export interface ScorePopup {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

export interface RunRecord {
  id: string;
  score: number;
  foodEaten: number;
  speed: SpeedPreset;
  wallMode: WallMode;
  playedAt: string;
}

export const GRID_SIZE = 20;

export const SPEED_CONFIG: Record<
  SpeedPreset,
  { label: string; baseMs: number; minMs: number; stepMs: number }
> = {
  chill: { label: 'Chill', baseMs: 145, minMs: 95, stepMs: 1.8 },
  normal: { label: 'Normal', baseMs: 108, minMs: 68, stepMs: 2.0 },
  turbo: { label: 'Turbo', baseMs: 78, minMs: 52, stepMs: 1.5 },
};
