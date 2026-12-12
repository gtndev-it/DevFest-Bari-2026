import React, { useEffect, useRef } from 'react';
import { Play, RotateCcw, Trophy } from 'lucide-react';
import { synthEngine } from '../audio/synthEngine';
import type { TrackThemeClasses } from '../audio/tracks';
import {
  GRID_SIZE,
  SPEED_CONFIG,
  type Direction,
  type GameState,
  type SpeedPreset,
  type WallMode,
} from '../game/types';
import type { SnakeRenderSnapshot } from '../game/useSnakeGame';

interface SnakeCanvasProps {
  renderRef: React.MutableRefObject<SnakeRenderSnapshot>;
  gameState: GameState;
  score: number;
  highScore: number;
  isNewHighScore: boolean;
  foodEaten: number;
  speed: SpeedPreset;
  wallMode: WallMode;
  accentHex: string;
  secondaryHex: string;
  theme: TrackThemeClasses;
  onStart: () => void;
  onResume: () => void;
  onDirection: (dir: Direction) => void;
  onChangeSpeed: (s: SpeedPreset) => void;
  onChangeWallMode: (m: WallMode) => void;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

export const SnakeCanvas: React.FC<SnakeCanvasProps> = ({
  renderRef,
  gameState,
  score,
  highScore,
  isNewHighScore,
  foodEaten,
  speed,
  wallMode,
  accentHex,
  secondaryHex,
  theme,
  onStart,
  onResume,
  onDirection,
  onChangeSpeed,
  onChangeWallMode,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const gameStateRef = useRef(gameState);
  const accentRef = useRef(accentHex);
  const secondaryRef = useRef(secondaryHex);

  useEffect(() => {
    gameStateRef.current = gameState;
  }, [gameState]);

  useEffect(() => {
    accentRef.current = accentHex;
    secondaryRef.current = secondaryHex;
  }, [accentHex, secondaryHex]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let lastFrameTime = performance.now();

    const renderFrame = (now: number) => {
      const dt = Math.min(0.05, (now - lastFrameTime) / 1000);
      lastFrameTime = now;

      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const pixelW = Math.max(1, Math.round(rect.width * dpr));
      const pixelH = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== pixelW || canvas.height !== pixelH) {
        canvas.width = pixelW;
        canvas.height = pixelH;
      }

      ctx.save();
      ctx.scale(dpr, dpr);

      const width = rect.width;
      const height = rect.height;
      const cell = width / GRID_SIZE;
      const snap = renderRef.current;
      const accent = accentRef.current;
      const secondary = secondaryRef.current;
      const bass = reducedMotion ? 0 : synthEngine.getBassEnergy();

      // 1. Clean obsidian arena surface
      ctx.fillStyle = '#090C14';
      ctx.fillRect(0, 0, width, height);

      // 2. Precision grid lines
      ctx.strokeStyle = `rgba(148, 163, 184, ${0.07 + bass * 0.04})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 1; i < GRID_SIZE; i++) {
        const pos = Math.round(i * cell) + 0.5;
        ctx.moveTo(pos, 0);
        ctx.lineTo(pos, height);
        ctx.moveTo(0, pos);
        ctx.lineTo(width, pos);
      }
      ctx.stroke();

      // 3. Regular Food Orb
      const foodCx = (snap.food.x + 0.5) * cell;
      const foodCy = (snap.food.y + 0.5) * cell;
      const pulse = reducedMotion
        ? 1
        : 1 + 0.1 * Math.sin(now * 0.006) + bass * 0.15;

      ctx.save();
      ctx.shadowColor = accent;
      ctx.shadowBlur = 14 + bass * 8;
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(foodCx, foodCy, cell * 0.28 * pulse, 0, Math.PI * 2);
      ctx.fill();

      ctx.shadowBlur = 0;
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(foodCx, foodCy, cell * 0.11, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 4. Optional Timed Bonus Energy Orb
      if (snap.bonusOrb) {
        const remaining = Math.max(0, snap.bonusOrb.expiresAt - now);
        const ratio = remaining / snap.bonusOrb.durationMs;
        const bx = (snap.bonusOrb.pos.x + 0.5) * cell;
        const by = (snap.bonusOrb.pos.y + 0.5) * cell;

        ctx.save();
        ctx.strokeStyle = secondary;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(
          bx,
          by,
          cell * 0.44,
          -Math.PI / 2,
          -Math.PI / 2 + Math.PI * 2 * ratio
        );
        ctx.stroke();

        ctx.shadowColor = secondary;
        ctx.shadowBlur = 16;
        ctx.fillStyle = secondary;
        ctx.translate(bx, by);
        ctx.rotate(reducedMotion ? Math.PI / 4 : now * 0.003);
        const sz = cell * 0.26;
        ctx.fillRect(-sz, -sz, sz * 2, sz * 2);
        ctx.restore();
      }

      // 5. Snake Segments
      const isPlaying = gameStateRef.current === 'PLAYING';
      const rawProgress =
        isPlaying && !reducedMotion
          ? (now - snap.lastStepTime) / snap.stepIntervalMs
          : 1;
      const t = Math.max(0, Math.min(1, rawProgress));

      const totalSegments = snap.snake.length;
      for (let i = totalSegments - 1; i >= 0; i--) {
        const curr = snap.snake[i];
        const prev = snap.prevSnake[Math.min(i, snap.prevSnake.length - 1)] || curr;

        const dx = curr.x - prev.x;
        const dy = curr.y - prev.y;
        const wrapped = Math.abs(dx) > 1 || Math.abs(dy) > 1;
        const drawX = wrapped ? curr.x : prev.x + dx * t;
        const drawY = wrapped ? curr.y : prev.y + dy * t;

        const isHead = i === 0;
        const tailRatio = totalSegments > 1 ? i / (totalSegments - 1) : 0;
        const pad = isHead ? cell * 0.08 : cell * (0.12 + tailRatio * 0.08);
        const segSize = cell - pad * 2;
        const xPx = drawX * cell + pad;
        const yPx = drawY * cell + pad;

        ctx.save();
        if (isHead) {
          ctx.shadowColor = accent;
          ctx.shadowBlur = 16 + bass * 6;
          ctx.fillStyle = accent;
        } else {
          const alpha = 0.92 - tailRatio * 0.54;
          ctx.globalAlpha = alpha;
          ctx.shadowColor = accent;
          ctx.shadowBlur = 5;
          ctx.fillStyle = accent;
        }

        drawRoundedRect(
          ctx,
          xPx,
          yPx,
          segSize,
          segSize,
          isHead ? cell * 0.26 : cell * 0.2
        );
        ctx.fill();

        if (!isHead) {
          ctx.shadowBlur = 0;
          ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
          drawRoundedRect(
            ctx,
            xPx + segSize * 0.24,
            yPx + segSize * 0.24,
            segSize * 0.52,
            segSize * 0.52,
            cell * 0.08
          );
          ctx.fill();
        } else {
          ctx.shadowBlur = 0;
          ctx.fillStyle = '#080A10';
          const eyeR = Math.max(2, cell * 0.09);
          const cx = drawX * cell + cell * 0.5;
          const cy = drawY * cell + cell * 0.5;
          const offsetForward = cell * 0.16;
          const offsetSide = cell * 0.18;

          let e1x = cx;
          let e1y = cy;
          let e2x = cx;
          let e2y = cy;

          if (snap.direction === 'RIGHT') {
            e1x = cx + offsetForward;
            e2x = cx + offsetForward;
            e1y = cy - offsetSide;
            e2y = cy + offsetSide;
          } else if (snap.direction === 'LEFT') {
            e1x = cx - offsetForward;
            e2x = cx - offsetForward;
            e1y = cy - offsetSide;
            e2y = cy + offsetSide;
          } else if (snap.direction === 'UP') {
            e1y = cy - offsetForward;
            e2y = cy - offsetForward;
            e1x = cx - offsetSide;
            e2x = cx + offsetSide;
          } else {
            e1y = cy + offsetForward;
            e2y = cy + offsetForward;
            e1x = cx - offsetSide;
            e2x = cx + offsetSide;
          }

          ctx.beginPath();
          ctx.arc(e1x, e1y, eyeR, 0, Math.PI * 2);
          ctx.arc(e2x, e2y, eyeR, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // 6. Particle bursts
      for (let i = snap.particles.length - 1; i >= 0; i--) {
        const p = snap.particles[i];
        p.life += dt;
        if (p.life >= p.maxLife || reducedMotion) {
          snap.particles.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.94;
        p.vy *= 0.94;

        const alpha = 1 - p.life / p.maxLife;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(p.x * cell, p.y * cell, p.size * alpha, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 7. Floating score popups
      for (let i = snap.popups.length - 1; i >= 0; i--) {
        const pop = snap.popups[i];
        pop.life += dt;
        if (pop.life >= pop.maxLife) {
          snap.popups.splice(i, 1);
          continue;
        }
        pop.y -= 1.3 * dt;
        const alpha = 1 - pop.life / pop.maxLife;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = pop.color;
        ctx.font = `600 ${Math.max(12, Math.round(cell * 0.54))}px "JetBrains Mono", monospace`;
        ctx.textAlign = 'center';
        ctx.fillText(pop.text, pop.x * cell, pop.y * cell);
        ctx.restore();
      }

      ctx.restore();
      rafId = window.requestAnimationFrame(renderFrame);
    };

    rafId = window.requestAnimationFrame(renderFrame);
    return () => window.cancelAnimationFrame(rafId);
  }, [renderRef]);

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 0) return;
    touchStartRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
    };
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!touchStartRef.current || e.changedTouches.length === 0) return;
    const dx = e.changedTouches[0].clientX - touchStartRef.current.x;
    const dy = e.changedTouches[0].clientY - touchStartRef.current.y;
    touchStartRef.current = null;

    if (Math.hypot(dx, dy) < 22) return;
    if (Math.abs(dx) > Math.abs(dy)) {
      onDirection(dx > 0 ? 'RIGHT' : 'LEFT');
    } else {
      onDirection(dy > 0 ? 'DOWN' : 'UP');
    }
  };

  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className={`relative w-full aspect-square max-w-[580px] mx-auto rounded-2xl overflow-hidden bg-[#090C14] border ${theme.arenaBorder} transition-colors duration-200 select-none touch-none`}
    >
      <canvas
        ref={canvasRef}
        className="block w-full h-full"
        aria-label="Neon Snake game board"
      />

      {/* TITLE MENU OVERLAY */}
      {gameState === 'TITLE_MENU' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center p-6 sm:p-8 text-center bg-[#080A10]/85 backdrop-blur-sm">
          <p className="text-[13px] text-slate-300 mb-2">
            Arcade Mode · Demo Synth Audio
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-white text-balance mb-3">
            Neon Serpent
          </h1>
          <p className="text-[15px] text-slate-300 max-w-sm leading-relaxed mb-7">
            Steer with Arrow keys or WASD. Collect glowing energy orbs while demo tracks play in the background.
          </p>

          {/* Borderless segmented selectors (no nested bordered cards) */}
          <div className="flex flex-wrap items-center justify-center gap-3 mb-7">
            <div
              className="flex items-center gap-1 p-1 rounded-lg bg-white/[0.07]"
              role="group"
              aria-label="Select game speed"
            >
              {(['chill', 'normal', 'turbo'] as SpeedPreset[]).map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => onChangeSpeed(preset)}
                  className={`min-h-10 px-4 py-2 text-[13px] rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                    speed === preset
                      ? 'bg-white text-slate-950 font-semibold'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {SPEED_CONFIG[preset].label}
                </button>
              ))}
            </div>

            <div
              className="flex items-center gap-1 p-1 rounded-lg bg-white/[0.07]"
              role="group"
              aria-label="Select wall behavior"
            >
              <button
                type="button"
                onClick={() => onChangeWallMode('solid')}
                className={`min-h-10 px-4 py-2 text-[13px] rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                  wallMode === 'solid'
                    ? 'bg-white text-slate-950 font-semibold'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Solid Walls
              </button>
              <button
                type="button"
                onClick={() => onChangeWallMode('wrap')}
                className={`min-h-10 px-4 py-2 text-[13px] rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                  wallMode === 'wrap'
                    ? 'bg-white text-slate-950 font-semibold'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Wrap Edges
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={onStart}
            className={`min-h-11 inline-flex items-center gap-2.5 px-6 py-3 rounded-lg text-[15px] font-semibold transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white whitespace-nowrap shrink-0 ${theme.primaryButton}`}
          >
            <Play className="w-4 h-4 fill-current" />
            Start Game
          </button>

          <p className="mt-4 text-[13px] text-slate-400">
            Press Space or Enter to start
          </p>
        </div>
      )}

      {/* PAUSED OVERLAY */}
      {gameState === 'PAUSED' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-[#080A10]/82 backdrop-blur-sm">
          <h2 className="font-display text-3xl font-semibold text-white text-balance mb-2">
            Game Paused
          </h2>
          <p className="text-[15px] text-slate-300 mb-7">
            Background music continues playing.
          </p>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onResume}
              className={`min-h-11 inline-flex items-center gap-2 px-6 py-3 rounded-lg text-[15px] font-semibold transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white whitespace-nowrap shrink-0 ${theme.primaryButton}`}
            >
              <Play className="w-4 h-4 fill-current" />
              Resume
            </button>
            <button
              type="button"
              onClick={onStart}
              className="min-h-11 inline-flex items-center gap-2 px-5 py-3 rounded-lg text-[15px] text-slate-100 bg-white/10 hover:bg-white/15 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-4 h-4" />
              Restart
            </button>
          </div>
        </div>
      )}

      {/* GAME OVER OVERLAY */}
      {gameState === 'GAME_OVER' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-[#080A10]/88 backdrop-blur-sm">
          {isNewHighScore && (
            <div className={`inline-flex items-center gap-1.5 text-[13px] font-semibold mb-2 ${theme.accentText}`}>
              <Trophy className="w-4 h-4" />
              New Personal Best
            </div>
          )}
          <h2 className="font-display text-3xl font-semibold text-white text-balance mb-6">
            Game Over
          </h2>

          <div className="flex items-center justify-center gap-8 mb-8">
            <div>
              <div className="text-[13px] text-slate-400 mb-1">Score</div>
              <div className={`font-mono text-3xl font-semibold tabular-nums ${theme.accentText}`}>
                {score}
              </div>
            </div>
            <div className="h-10 w-px bg-white/12" aria-hidden="true" />
            <div>
              <div className="text-[13px] text-slate-400 mb-1">Best</div>
              <div className="font-mono text-3xl font-semibold text-white tabular-nums">
                {highScore}
              </div>
            </div>
            <div className="h-10 w-px bg-white/12" aria-hidden="true" />
            <div>
              <div className="text-[13px] text-slate-400 mb-1">Orbs</div>
              <div className="font-mono text-3xl font-semibold text-slate-200 tabular-nums">
                {foodEaten}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onStart}
            className={`min-h-11 inline-flex items-center gap-2.5 px-6 py-3 rounded-lg text-[15px] font-semibold transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white whitespace-nowrap shrink-0 ${theme.primaryButton}`}
          >
            <RotateCcw className="w-4 h-4" />
            Play Again
          </button>

          <p className="mt-4 text-[13px] text-slate-400">
            Press Space or Enter to play again
          </p>
        </div>
      )}
    </div>
  );
};
