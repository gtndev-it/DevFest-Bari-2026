import React, { useEffect, useRef } from 'react';
import { synthEngine } from '../audio/synthEngine';

interface AudioVisualizerProps {
  isPlaying: boolean;
  accentHex: string;
  secondaryHex: string;
}

export const AudioVisualizer: React.FC<AudioVisualizerProps> = ({
  isPlaying,
  accentHex,
  secondaryHex,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const playingRef = useRef(isPlaying);
  const accentRef = useRef(accentHex);
  const secondaryRef = useRef(secondaryHex);

  useEffect(() => {
    playingRef.current = isPlaying;
  }, [isPlaying]);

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
    const barCount = 24;
    const smoothed = new Float32Array(barCount).fill(0.1);
    let rafId = 0;

    const draw = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.max(1, Math.round(rect.width * dpr));
      const targetH = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      const w = rect.width;
      const h = rect.height;

      ctx.clearRect(0, 0, w, h);

      const freq = synthEngine.getFrequencyData();
      const playing = playingRef.current;
      const gap = 4;
      const barW = Math.max(2, (w - gap * (barCount - 1)) / barCount);

      const grad = ctx.createLinearGradient(0, h, 0, 0);
      grad.addColorStop(0, accentRef.current);
      grad.addColorStop(1, secondaryRef.current);

      for (let i = 0; i < barCount; i++) {
        const binIndex = Math.min(
          freq.length - 1,
          Math.floor((i / barCount) * (freq.length * 0.72))
        );
        const raw = playing ? freq[binIndex] / 255 : 0.08;
        const target = reducedMotion
          ? playing
            ? 0.25 + (i % 4) * 0.1
            : 0.1
          : Math.max(0.08, raw);
        smoothed[i] += (target - smoothed[i]) * (playing ? 0.3 : 0.14);

        const barH = Math.max(3, smoothed[i] * (h - 4));
        const x = i * (barW + gap);
        const y = h - barH;

        ctx.fillStyle = playing ? grad : 'rgba(148, 163, 184, 0.28)';
        ctx.beginPath();
        ctx.roundRect(x, y, barW, barH, 2);
        ctx.fill();
      }

      ctx.restore();
      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  return (
    <div className="w-full h-12">
      <canvas
        ref={canvasRef}
        className="w-full h-full block"
        aria-label="Live audio frequency spectrum"
      />
    </div>
  );
};
