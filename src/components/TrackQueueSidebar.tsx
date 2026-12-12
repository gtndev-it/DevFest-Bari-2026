import React, { useState } from 'react';
import { AudioLines, Music2, Play, Trophy } from 'lucide-react';
import { formatDuration, type MusicTrack, type TrackThemeClasses } from '../audio/tracks';
import { SPEED_CONFIG, type RunRecord } from '../game/types';

interface TrackQueueSidebarProps {
  tracks: MusicTrack[];
  activeTrackId: string;
  isPlaying: boolean;
  onSelectTrack: (index: number) => void;
  recentRuns: RunRecord[];
  highScore: number;
  theme: TrackThemeClasses;
}

export const TrackQueueSidebar: React.FC<TrackQueueSidebarProps> = ({
  tracks,
  activeTrackId,
  isPlaying,
  onSelectTrack,
  recentRuns,
  highScore,
  theme,
}) => {
  const [failedThumbs, setFailedThumbs] = useState<Record<string, boolean>>({});

  return (
    <aside className="flex flex-col rounded-2xl bg-[#0F131D] border border-white/[0.08] p-6">
      {/* Playlist Section */}
      <section id="playlist" aria-label="AI Demo Tracks">
        <div className="flex items-baseline justify-between gap-4 mb-4">
          <h2 className="font-display text-base font-semibold text-white">
            AI Demo Tracks
          </h2>
          <span className="text-[13px] text-slate-400">3 tracks</span>
        </div>

        {/* Clean hairline-divided interactive rows (no nested bordered cards) */}
        <div className="flex flex-col divide-y divide-white/[0.07]" role="list">
          {tracks.map((track, idx) => {
            const isSelected = track.id === activeTrackId;
            const isTrackPlaying = isSelected && isPlaying;
            const thumbFailed = Boolean(failedThumbs[track.id]);

            return (
              <button
                key={track.id}
                type="button"
                onClick={() => onSelectTrack(idx)}
                className={`group w-full min-h-14 text-left flex items-center gap-3.5 py-3 px-2.5 first:pt-2.5 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                  isSelected
                    ? `${track.theme.activeRowBg} rounded-lg`
                    : 'hover:bg-white/[0.04] rounded-lg'
                }`}
              >
                {/* Thumbnail */}
                <div className="relative w-12 h-12 rounded-md overflow-hidden shrink-0 bg-[#080A10]">
                  {!thumbFailed ? (
                    <img
                      src={track.coverUrl}
                      alt={`${track.title} thumbnail`}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedThumbs((prev) => ({ ...prev, [track.id]: true }))
                      }
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div
                      className={`w-full h-full flex items-center justify-center ${track.theme.fallbackBg}`}
                    >
                      <Music2 className="w-5 h-5 text-white/85" />
                    </div>
                  )}

                  <div
                    className={`absolute inset-0 flex items-center justify-center bg-black/50 transition-opacity duration-150 ${
                      isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                    }`}
                  >
                    {isTrackPlaying ? (
                      <AudioLines className={`w-4 h-4 ${track.theme.accentText}`} />
                    ) : (
                      <Play className="w-4 h-4 text-white fill-current ml-0.5" />
                    )}
                  </div>
                </div>

                {/* Track Info */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <span
                      className={`text-[15px] truncate ${
                        isSelected ? 'text-white font-semibold' : 'text-slate-200'
                      }`}
                    >
                      {track.title}
                    </span>
                    <span className="font-mono text-[13px] text-slate-400 tabular-nums shrink-0">
                      {formatDuration(track.durationSec)}
                    </span>
                  </div>
                  <div className="mt-0.5 flex items-center gap-1.5 text-[13px] text-slate-400 truncate">
                    <span className="truncate">{track.genre}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums shrink-0">
                      {track.bpm} BPM
                    </span>
                  </div>
                  {isSelected && (
                    <div className={`mt-1 text-[12px] font-semibold ${track.theme.accentText}`}>
                      {isTrackPlaying ? 'Playing now' : 'Selected · Paused'}
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Hairline Divider */}
      <div className="my-6 border-t border-white/[0.08]" />

      {/* Personal Top Scores */}
      <section id="scores" aria-label="Top Scores">
        <div className="flex items-center justify-between gap-4 mb-4">
          <h2 className="font-display text-base font-semibold text-white">
            Top Scores
          </h2>
          <div className="flex items-center gap-1.5 text-[13px] text-slate-300">
            <Trophy className={`w-4 h-4 ${theme.accentText}`} />
            <span className="font-mono font-semibold tabular-nums">
              {highScore}
            </span>
          </div>
        </div>

        {recentRuns.length === 0 ? (
          <p className="text-[13px] text-slate-400 leading-relaxed py-2">
            Finish a round of Snake to record your best runs here.
          </p>
        ) : (
          <ol className="flex flex-col divide-y divide-white/[0.07]">
            {recentRuns.map((run, idx) => (
              <li
                key={run.id}
                className="py-3 first:pt-1 flex items-center justify-between gap-3 text-[13px]"
              >
                <div className="flex items-baseline gap-2.5 min-w-0">
                  <span className="font-mono text-slate-400 tabular-nums w-5 shrink-0">
                    {idx + 1}.
                  </span>
                  <div className="min-w-0">
                    <div className="font-mono font-semibold text-white tabular-nums">
                      {run.score} pts
                    </div>
                    <div className="text-[12px] text-slate-400 truncate">
                      {SPEED_CONFIG[run.speed].label} ·{' '}
                      {run.wallMode === 'wrap' ? 'Wrap' : 'Solid'} · {run.foodEaten}{' '}
                      orbs
                    </div>
                  </div>
                </div>
                <span className="font-mono text-[12px] text-slate-400 tabular-nums shrink-0">
                  {run.playedAt}
                </span>
              </li>
            ))}
          </ol>
        )}
      </section>
    </aside>
  );
};
