import { useCallback, useEffect, useRef, useState } from 'react';
import { synthEngine } from '../audio/synthEngine';
import {
  GRID_SIZE,
  SPEED_CONFIG,
  type BonusOrb,
  type Direction,
  type GameState,
  type GridPoint,
  type Particle,
  type RunRecord,
  type ScorePopup,
  type SpeedPreset,
  type WallMode,
} from './types';

const HIGH_SCORE_KEY = 'neon_serpent_high_score_v1';
const RUN_HISTORY_KEY = 'neon_serpent_runs_v1';

const OPPOSITE: Record<Direction, Direction> = {
  UP: 'DOWN',
  DOWN: 'UP',
  LEFT: 'RIGHT',
  RIGHT: 'LEFT',
};

function createInitialSnake(): GridPoint[] {
  const mid = Math.floor(GRID_SIZE / 2);
  return [
    { x: mid, y: mid },
    { x: mid - 1, y: mid },
    { x: mid - 2, y: mid },
    { x: mid - 3, y: mid },
  ];
}

function getRandomFreeCell(occupied: GridPoint[]): GridPoint {
  const occupiedSet = new Set(occupied.map((p) => `${p.x},${p.y}`));
  const free: GridPoint[] = [];
  for (let y = 0; y < GRID_SIZE; y++) {
    for (let x = 0; x < GRID_SIZE; x++) {
      if (!occupiedSet.has(`${x},${y}`)) {
        free.push({ x, y });
      }
    }
  }
  if (free.length === 0) return { x: 0, y: 0 };
  return free[Math.floor(Math.random() * free.length)];
}

function loadHighScore(): number {
  try {
    const raw = window.localStorage.getItem(HIGH_SCORE_KEY);
    const parsed = raw ? Number.parseInt(raw, 10) : 0;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

function loadRuns(): RunRecord[] {
  try {
    const raw = window.localStorage.getItem(RUN_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.slice(0, 6);
  } catch {
    return [];
  }
}

export interface SnakeRenderSnapshot {
  snake: GridPoint[];
  prevSnake: GridPoint[];
  direction: Direction;
  food: GridPoint;
  bonusOrb: BonusOrb | null;
  particles: Particle[];
  popups: ScorePopup[];
  lastStepTime: number;
  stepIntervalMs: number;
}

interface UseSnakeGameOptions {
  accentHex: string;
  secondaryHex: string;
  onFirstStart?: () => void;
}

export function useSnakeGame({
  accentHex,
  secondaryHex,
  onFirstStart,
}: UseSnakeGameOptions) {
  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState<number>(loadHighScore);
  const [isNewHighScore, setIsNewHighScore] = useState(false);
  const [foodEaten, setFoodEaten] = useState(0);
  const [snakeLength, setSnakeLength] = useState(4);
  const [speed, setSpeed] = useState<SpeedPreset>('normal');
  const [wallMode, setWallMode] = useState<WallMode>('solid');
  const [recentRuns, setRecentRuns] = useState<RunRecord[]>(loadRuns);

  // Mutable ref snapshot read directly by 60fps canvas renderer
  const initialSnake = createInitialSnake();
  const renderRef = useRef<SnakeRenderSnapshot>({
    snake: initialSnake,
    prevSnake: initialSnake.map((p) => ({ ...p })),
    direction: 'RIGHT',
    food: { x: 14, y: 10 },
    bonusOrb: null,
    particles: [],
    popups: [],
    lastStepTime: performance.now(),
    stepIntervalMs: SPEED_CONFIG.normal.baseMs,
  });

  const directionQueueRef = useRef<Direction[]>([]);
  const scoreRef = useRef(0);
  const foodCountRef = useRef(0);
  const highScoreRef = useRef(highScore);
  const gameStateRef = useRef<GameState>(gameState);
  const speedRef = useRef<SpeedPreset>(speed);
  const wallModeRef = useRef<WallMode>(wallMode);
  const accentRef = useRef(accentHex);
  const secondaryRef = useRef(secondaryHex);

  useEffect(() => {
    accentRef.current = accentHex;
    secondaryRef.current = secondaryHex;
  }, [accentHex, secondaryHex]);

  useEffect(() => {
    gameStateRef.current = gameState;
  }, [gameState]);

  useEffect(() => {
    speedRef.current = speed;
    const cfg = SPEED_CONFIG[speed];
    renderRef.current.stepIntervalMs = Math.max(
      cfg.minMs,
      cfg.baseMs - foodCountRef.current * cfg.stepMs
    );
  }, [speed]);

  useEffect(() => {
    wallModeRef.current = wallMode;
  }, [wallMode]);

  const spawnBurst = useCallback((gridPos: GridPoint, color: string, count: number) => {
    const cx = gridPos.x + 0.5;
    const cy = gridPos.y + 0.5;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const spd = 2.4 + Math.random() * 4.2;
      renderRef.current.particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        life: 0,
        maxLife: 0.36 + Math.random() * 0.24,
        color,
        size: 2.2 + Math.random() * 2.5,
      });
    }
  }, []);

  const spawnPopup = useCallback((gridPos: GridPoint, text: string, color: string) => {
    renderRef.current.popups.push({
      x: gridPos.x + 0.5,
      y: gridPos.y + 0.2,
      text,
      color,
      life: 0,
      maxLife: 0.72,
    });
  }, []);

  const persistRun = useCallback(
    (finalScore: number, totalFood: number) => {
      if (finalScore <= 0) return;

      if (finalScore > highScoreRef.current) {
        highScoreRef.current = finalScore;
        setHighScore(finalScore);
        setIsNewHighScore(true);
        try {
          window.localStorage.setItem(HIGH_SCORE_KEY, String(finalScore));
        } catch {
          // ignore storage quota errors
        }
      }

      const record: RunRecord = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        score: finalScore,
        foodEaten: totalFood,
        speed: speedRef.current,
        wallMode: wallModeRef.current,
        playedAt: new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        }),
      };

      setRecentRuns((prev) => {
        const next = [record, ...prev]
          .sort((a, b) => b.score - a.score)
          .slice(0, 5);
        try {
          window.localStorage.setItem(RUN_HISTORY_KEY, JSON.stringify(next));
        } catch {
          // ignore storage errors
        }
        return next;
      });
    },
    []
  );

  const resetBoard = useCallback(() => {
    const freshSnake = createInitialSnake();
    const firstFood = getRandomFreeCell(freshSnake);
    const cfg = SPEED_CONFIG[speedRef.current];

    renderRef.current = {
      snake: freshSnake,
      prevSnake: freshSnake.map((p) => ({ ...p })),
      direction: 'RIGHT',
      food: firstFood,
      bonusOrb: null,
      particles: [],
      popups: [],
      lastStepTime: performance.now(),
      stepIntervalMs: cfg.baseMs,
    };

    directionQueueRef.current = [];
    scoreRef.current = 0;
    foodCountRef.current = 0;

    setScore(0);
    setFoodEaten(0);
    setSnakeLength(freshSnake.length);
    setIsNewHighScore(false);
  }, []);

  const startGame = useCallback(() => {
    resetBoard();
    setGameState('PLAYING');
    if (onFirstStart) {
      onFirstStart();
    }
  }, [onFirstStart, resetBoard]);

  const togglePause = useCallback(() => {
    setGameState((prev) => {
      if (prev === 'PLAYING') return 'PAUSED';
      if (prev === 'PAUSED') {
        renderRef.current.lastStepTime = performance.now();
        return 'PLAYING';
      }
      return prev;
    });
  }, []);

  const queueDirection = useCallback((nextDir: Direction) => {
    if (gameStateRef.current !== 'PLAYING') return;

    const queue = directionQueueRef.current;
    const referenceDir =
      queue.length > 0 ? queue[queue.length - 1] : renderRef.current.direction;

    if (nextDir === referenceDir || OPPOSITE[referenceDir] === nextDir) {
      return;
    }

    if (queue.length < 2) {
      queue.push(nextDir);
    } else {
      queue[1] = nextDir;
    }
  }, []);

  const stepGame = useCallback(() => {
    const snap = renderRef.current;
    const now = performance.now();

    // Expire bonus orb if time ran out
    if (snap.bonusOrb && now >= snap.bonusOrb.expiresAt) {
      snap.bonusOrb = null;
    }

    // Pull next buffered turn
    if (directionQueueRef.current.length > 0) {
      const nextDir = directionQueueRef.current.shift()!;
      if (OPPOSITE[snap.direction] !== nextDir) {
        snap.direction = nextDir;
      }
    }

    const head = snap.snake[0];
    let nextX = head.x;
    let nextY = head.y;

    switch (snap.direction) {
      case 'UP':
        nextY -= 1;
        break;
      case 'DOWN':
        nextY += 1;
        break;
      case 'LEFT':
        nextX -= 1;
        break;
      case 'RIGHT':
        nextX += 1;
        break;
    }

    // Wall collision vs wrap mode
    if (wallModeRef.current === 'wrap') {
      nextX = (nextX + GRID_SIZE) % GRID_SIZE;
      nextY = (nextY + GRID_SIZE) % GRID_SIZE;
    } else if (
      nextX < 0 ||
      nextX >= GRID_SIZE ||
      nextY < 0 ||
      nextY >= GRID_SIZE
    ) {
      synthEngine.playGameOverSfx();
      spawnBurst(head, '#FF2E93', 20);
      setGameState('GAME_OVER');
      persistRun(scoreRef.current, foodCountRef.current);
      return;
    }

    const willEatFood = nextX === snap.food.x && nextY === snap.food.y;
    const willEatBonus =
      snap.bonusOrb !== null &&
      nextX === snap.bonusOrb.pos.x &&
      nextY === snap.bonusOrb.pos.y;

    // Self collision check (ignore tail tip unless growing)
    const bodyToCheck = willEatFood
      ? snap.snake
      : snap.snake.slice(0, snap.snake.length - 1);

    const hitSelf = bodyToCheck.some(
      (seg) => seg.x === nextX && seg.y === nextY
    );

    if (hitSelf) {
      synthEngine.playGameOverSfx();
      spawnBurst({ x: nextX, y: nextY }, '#FF2E93', 20);
      setGameState('GAME_OVER');
      persistRun(scoreRef.current, foodCountRef.current);
      return;
    }

    // Save previous positions for smooth visual interpolation
    snap.prevSnake = snap.snake.map((p) => ({ ...p }));

    const nextSnake = [{ x: nextX, y: nextY }, ...snap.snake];
    if (!willEatFood) {
      nextSnake.pop();
    }
    snap.snake = nextSnake;
    snap.lastStepTime = now;

    if (willEatFood) {
      foodCountRef.current += 1;
      scoreRef.current += 10;

      synthEngine.playFoodSfx(false);
      spawnBurst(snap.food, accentRef.current, 14);
      spawnPopup(snap.food, '+10', accentRef.current);

      const occupied = snap.bonusOrb
        ? [...nextSnake, snap.bonusOrb.pos]
        : nextSnake;
      snap.food = getRandomFreeCell(occupied);

      // Every 5th food spawns a timed bonus energy orb
      if (foodCountRef.current % 5 === 0 && !snap.bonusOrb) {
        const bonusPos = getRandomFreeCell([...nextSnake, snap.food]);
        snap.bonusOrb = {
          pos: bonusPos,
          durationMs: 6500,
          expiresAt: now + 6500,
        };
      }

      // Gently accelerate speed as score climbs
      const cfg = SPEED_CONFIG[speedRef.current];
      snap.stepIntervalMs = Math.max(
        cfg.minMs,
        cfg.baseMs - foodCountRef.current * cfg.stepMs
      );

      setScore(scoreRef.current);
      setFoodEaten(foodCountRef.current);
      setSnakeLength(nextSnake.length);
      if (scoreRef.current > highScoreRef.current) {
        setHighScore(scoreRef.current);
      }
    }

    if (willEatBonus && snap.bonusOrb) {
      scoreRef.current += 30;
      synthEngine.playFoodSfx(true);
      spawnBurst(snap.bonusOrb.pos, secondaryRef.current, 22);
      spawnPopup(snap.bonusOrb.pos, '+30', secondaryRef.current);
      snap.bonusOrb = null;

      setScore(scoreRef.current);
      if (scoreRef.current > highScoreRef.current) {
        setHighScore(scoreRef.current);
      }
    }
  }, [persistRun, spawnBurst, spawnPopup]);

  // Fixed-rate game tick loop
  useEffect(() => {
    if (gameState !== 'PLAYING') return;

    let rafId = 0;
    const tick = (now: number) => {
      if (gameStateRef.current !== 'PLAYING') return;
      const snap = renderRef.current;
      if (now - snap.lastStepTime >= snap.stepIntervalMs) {
        stepGame();
      }
      rafId = window.requestAnimationFrame(tick);
    };

    renderRef.current.lastStepTime = performance.now();
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [gameState, stepGame]);

  // Keyboard bindings (Arrows, WASD, Space to pause, Enter to start/restart)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }

      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          e.preventDefault();
          queueDirection('UP');
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          e.preventDefault();
          queueDirection('DOWN');
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          e.preventDefault();
          queueDirection('LEFT');
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          e.preventDefault();
          queueDirection('RIGHT');
          break;
        case ' ':
          if (gameStateRef.current === 'PLAYING' || gameStateRef.current === 'PAUSED') {
            e.preventDefault();
            togglePause();
          } else if (
            gameStateRef.current === 'TITLE_MENU' ||
            gameStateRef.current === 'GAME_OVER'
          ) {
            e.preventDefault();
            startGame();
          }
          break;
        case 'Enter':
          if (
            gameStateRef.current === 'TITLE_MENU' ||
            gameStateRef.current === 'GAME_OVER'
          ) {
            e.preventDefault();
            startGame();
          }
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [queueDirection, startGame, togglePause]);

  return {
    gameState,
    score,
    highScore,
    isNewHighScore,
    foodEaten,
    snakeLength,
    speed,
    wallMode,
    recentRuns,
    renderRef,
    setSpeed,
    setWallMode,
    startGame,
    togglePause,
    queueDirection,
  };
}
