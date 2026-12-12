import React, { useState } from 'react';
import {
  Music2,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { formatDuration, type MusicTrack } from '../audio/tracks';
import { AudioVisualizer } from './AudioVisualizer';

interface MusicDeckProps {
  track: MusicTrack;
  trackIndex: number;
  totalTracks: number;
  isPlaying: boolean;
  currentTime: number;
  volume: number;
  isMuted: boolean;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onSeek: (sec: number) => void;
  onVolumeChange: (vol: number) => void;
  onToggleMute: () => void;
}

export const MusicDeck: React.FC<MusicDeckProps> = ({
  track,
  trackIndex,
  totalTracks,
  isPlaying,
  currentTime,
  volume,
  isMuted,
  onTogglePlay,
  onPrev,
  onNext,
  onSeek,
  onVolumeChange,
  onToggleMute,
}) => {
  const [failedCovers, setFailedCovers] = useState<Record<string, boolean>>({});
  const effectiveVolume = isMuted ? 0 : volume;
  const coverFailed = Boolean(failedCovers[track.id]);

  return (
    <section
      id="music-player"
      aria-label="Music Player"
      className="flex flex-col rounded-2xl bg-[#0F131D] border border-white/[0.08] p-6"
    >
      {/* Header */}
      <div className="flex items-baseline justify-between gap-4 mb-5">
        <h2 className="font-display text-base font-semibold text-white">
          Now Playing
        </h2>
        <span className="font-mono text-[13px] text-slate-400 tabular-nums">
          {String(trackIndex + 1).padStart(2, '0')} / {String(totalTracks).padStart(2, '0')}
        </span>
      </div>

      {/* Album Cover Artwork (nested radius: 16px outer - padding -> rounded-lg, zero inner borders/shadows) */}
      <div className="relative w-full aspect-square rounded-lg overflow-hidden mb-5 bg-[#080A10]">
        {!coverFailed ? (
          <img
            src={track.coverUrl}
            alt={`${track.title} album cover artwork`}
            referrerPolicy="no-referrer"
            onError={() =>
              setFailedCovers((prev) => ({ ...prev, [track.id]: true }))
            }
            className={`w-full h-full object-cover transition-transform duration-300 ${
              isPlaying ? 'scale-[1.03]' : 'scale-100'
            }`}
          />
        ) : (
          <div
            className={`w-full h-full flex flex-col items-center justify-center p-6 text-center ${track.theme.fallbackBg}`}
          >
            <Music2 className={`w-12 h-12 mb-3 ${track.theme.accentText}`} />
            <span className="font-display text-base font-semibold text-white">
              {track.title}
            </span>
          </div>
        )}
      </div>

      {/* Track Metadata (Unboxed typography with subtle separators) */}
      <div className="mb-5">
        <h3 className="font-display text-xl font-semibold text-white leading-snug truncate">
          {track.title}
        </h3>
        <p className="mt-1 text-[13px] text-slate-400 truncate">
          {track.artist}
        </p>
        <div className="mt-2 flex items-center gap-2 text-[13px] text-slate-400">
          <span className={`font-semibold ${track.theme.accentText}`}>
            {track.genre}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">{track.bpm} BPM</span>
          <span aria-hidden="true">·</span>
          <span className="text-slate-300">{isPlaying ? 'Playing' : 'Paused'}</span>
        </div>
      </div>

      {/* Live Frequency Spectrum */}
      <div className="mb-5 py-3 border-y border-white/[0.07]">
        <AudioVisualizer
          isPlaying={isPlaying}
          accentHex={track.accentHex}
          secondaryHex={track.secondaryHex}
        />
      </div>

      {/* Progress Scrubber (pure Tailwind accent styling, zero inline styles) */}
      <div className="mb-5">
        <input
          type="range"
          min={0}
          max={track.durationSec}
          step={0.5}
          value={Math.min(currentTime, track.durationSec)}
          onChange={(e) => onSeek(Number(e.target.value))}
          aria-label="Track playback position"
          className={`w-full h-1.5 rounded-full bg-white/15 cursor-pointer ${track.theme.rangeAccent} focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white`}
        />
        <div className="flex items-center justify-between text-[13px] font-mono text-slate-400 tabular-nums mt-2">
          <span>{formatDuration(currentTime)}</span>
          <span>{formatDuration(track.durationSec)}</span>
        </div>
      </div>

      {/* Transport Controls: Previous / Play-Pause / Next */}
      <div className="flex items-center justify-center gap-4 mb-6">
        <button
          type="button"
          onClick={onPrev}
          aria-label="Previous track"
          className="w-11 h-11 rounded-lg flex items-center justify-center text-slate-300 hover:text-white bg-white/[0.06] hover:bg-white/[0.12] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <SkipBack className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={onTogglePlay}
          aria-label={isPlaying ? 'Pause music' : 'Play music'}
          className={`w-14 h-14 rounded-xl flex items-center justify-center transition-transform duration-150 hover:scale-[1.03] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${track.theme.primaryButton}`}
        >
          {isPlaying ? (
            <Pause className="w-6 h-6 fill-current" />
          ) : (
            <Play className="w-6 h-6 fill-current ml-0.5" />
          )}
        </button>

        <button
          type="button"
          onClick={onNext}
          aria-label="Next track"
          className="w-11 h-11 rounded-lg flex items-center justify-center text-slate-300 hover:text-white bg-white/[0.06] hover:bg-white/[0.12] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <SkipForward className="w-5 h-5" />
        </button>
      </div>

      {/* Volume Control */}
      <div className="flex items-center gap-3 pt-5 border-t border-white/[0.07]">
        <button
          type="button"
          onClick={onToggleMute}
          aria-label={isMuted ? 'Unmute music' : 'Mute music'}
          className="w-11 h-11 rounded-lg flex items-center justify-center text-slate-300 hover:text-white hover:bg-white/[0.06] transition-colors duration-150 shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          {isMuted || volume === 0 ? (
            <VolumeX className="w-4 h-4 text-slate-400" />
          ) : (
            <Volume2 className={`w-4 h-4 ${track.theme.accentText}`} />
          )}
        </button>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={effectiveVolume}
          onChange={(e) => onVolumeChange(Number(e.target.value))}
          aria-label="Music volume"
          className={`flex-1 h-1.5 rounded-full bg-white/15 cursor-pointer ${track.theme.rangeAccent} focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white`}
        />
        <span className="font-mono text-[13px] text-slate-400 tabular-nums w-10 text-right shrink-0">
          {Math.round(effectiveVolume * 100)}%
        </span>
      </div>
    </section>
  );
};
