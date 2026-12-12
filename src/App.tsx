import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { DEMO_TRACKS } from './audio/tracks';
import { synthEngine } from './audio/synthEngine';
import { SPEED_CONFIG, type SpeedPreset } from './game/types';
import { useSnakeGame } from './game/useSnakeGame';
import { SnakeCanvas } from './components/SnakeCanvas';
import { MusicDeck } from './components/MusicDeck';
import { TrackQueueSidebar } from './components/TrackQueueSidebar';

export default function App() {
  const [trackIndex, setTrackIndex] = useState(0);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [volume, setVolume] = useState(0.65);
  const [isMuted, setIsMuted] = useState(false);
  const [sfxEnabled, setSfxEnabled] = useState(true);

  const userPausedExplicitlyRef = useRef(false);
  const isMusicPlayingRef = useRef(isMusicPlaying);
  isMusicPlayingRef.current = isMusicPlaying;

  const activeTrack = DEMO_TRACKS[trackIndex];

  const handleNextTrack = useCallback(() => {
    setTrackIndex((prev) => {
      const next = (prev + 1) % DEMO_TRACKS.length;
      synthEngine.setTrack(DEMO_TRACKS[next], isMusicPlayingRef.current);
      setCurrentTime(0);
      return next;
    });
  }, []);

  const handlePrevTrack = useCallback(() => {
    if (synthEngine.getCurrentTime() > 3) {
      synthEngine.seek(0);
      setCurrentTime(0);
      return;
    }
    setTrackIndex((prev) => {
      const next = (prev - 1 + DEMO_TRACKS.length) % DEMO_TRACKS.length;
      synthEngine.setTrack(DEMO_TRACKS[next], isMusicPlayingRef.current);
      setCurrentTime(0);
      return next;
    });
  }, []);

  const handleSelectTrack = useCallback((idx: number) => {
    setTrackIndex(idx);
    userPausedExplicitlyRef.current = false;
    synthEngine.setTrack(DEMO_TRACKS[idx], true);
    setIsMusicPlaying(true);
    setCurrentTime(0);
  }, []);

  const handleToggleMusic = useCallback(() => {
    if (isMusicPlayingRef.current) {
      userPausedExplicitlyRef.current = true;
      synthEngine.pause();
      setIsMusicPlaying(false);
    } else {
      userPausedExplicitlyRef.current = false;
      synthEngine.play();
      setIsMusicPlaying(true);
    }
  }, []);

  const handleSeek = useCallback((sec: number) => {
    synthEngine.seek(sec);
    setCurrentTime(sec);
  }, []);

  const handleVolumeChange = useCallback(
    (vol: number) => {
      setVolume(vol);
      if (vol > 0 && isMuted) {
        setIsMuted(false);
        synthEngine.setMuted(false);
      }
      synthEngine.setVolume(vol);
    },
    [isMuted]
  );

  const handleToggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      synthEngine.setMuted(next);
      return next;
    });
  }, []);

  const handleToggleSfx = useCallback(() => {
    setSfxEnabled((prev) => {
      const next = !prev;
      synthEngine.setSfxEnabled(next);
      return next;
    });
  }, []);

  useEffect(() => {
    synthEngine.setTrack(DEMO_TRACKS[0], false);
    synthEngine.setOnTrackComplete(() => {
      setTrackIndex((prev) => {
        const next = (prev + 1) % DEMO_TRACKS.length;
        synthEngine.setTrack(DEMO_TRACKS[next], true);
        setCurrentTime(0);
        return next;
      });
    });

    return () => {
      synthEngine.pause();
    };
  }, []);

  useEffect(() => {
    if (!isMusicPlaying) return;
    const id = window.setInterval(() => {
      setCurrentTime(synthEngine.getCurrentTime());
    }, 200);
    return () => window.clearInterval(id);
  }, [isMusicPlaying]);

  const handleGameFirstStart = useCallback(() => {
    if (!isMusicPlayingRef.current && !userPausedExplicitlyRef.current) {
      synthEngine.play();
      setIsMusicPlaying(true);
    }
  }, []);

  const scrollToSection = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const {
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
  } = useSnakeGame({
    accentHex: activeTrack.accentHex,
    secondaryHex: activeTrack.secondaryHex,
    onFirstStart: handleGameFirstStart,
  });

  const statusLabel =
    gameState === 'PLAYING'
      ? 'Playing'
      : gameState === 'PAUSED'
        ? 'Paused'
        : gameState === 'GAME_OVER'
          ? 'Game Over'
          : 'Ready';

  return (
    <div className="min-h-screen bg-[#080A10] text-slate-100 flex flex-col">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="border-b border-white/[0.08] bg-[#080A10]">
        <div className="max-w-[1380px] mx-auto px-6 sm:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <a
            href="#arena"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection('arena');
            }}
            className="font-display text-lg font-semibold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            Neon Serpent
          </a>

          {/* Zone 2: 4 Clean Single-Line Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-[15px] text-slate-300"
          >
            <a
              href="#arena"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('arena');
              }}
              className="hover:text-white hover:underline underline-offset-4 transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              Arena
            </a>
            <a
              href="#music-player"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('music-player');
              }}
              className="hover:text-white hover:underline underline-offset-4 transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              Player
            </a>
            <a
              href="#playlist"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('playlist');
              }}
              className="hover:text-white hover:underline underline-offset-4 transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              Playlist
            </a>
            <a
              href="#scores"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('scores');
              }}
              className="hover:text-white hover:underline underline-offset-4 transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              Scores
            </a>
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={
                gameState === 'PLAYING' || gameState === 'PAUSED'
                  ? togglePause
                  : startGame
              }
              className={`min-h-10 px-4 py-2 rounded-lg text-[13px] font-semibold transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${activeTrack.theme.primaryButton}`}
            >
              {gameState === 'PLAYING'
                ? 'Pause Game'
                : gameState === 'PAUSED'
                  ? 'Resume Game'
                  : 'Start Game'}
            </button>
          </div>
        </div>
      </header>

      {/* Main 3-Column 1440px Desktop Workspace */}
      <main className="flex-1 w-full max-w-[1380px] mx-auto px-6 sm:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-[316px_minmax(0,1fr)_300px] gap-8 items-start">
          {/* LEFT RAIL: Music Player Deck */}
          <div className="order-2 lg:order-1">
            <MusicDeck
              track={activeTrack}
              trackIndex={trackIndex}
              totalTracks={DEMO_TRACKS.length}
              isPlaying={isMusicPlaying}
              currentTime={currentTime}
              volume={volume}
              isMuted={isMuted}
              onTogglePlay={handleToggleMusic}
              onPrev={handlePrevTrack}
              onNext={handleNextTrack}
              onSeek={handleSeek}
              onVolumeChange={handleVolumeChange}
              onToggleMute={handleToggleMute}
            />
          </div>

          {/* CENTER WINDOW: Focal Snake Game Arena */}
          <section
            id="arena"
            aria-label="Snake Game Arena"
            className="order-1 lg:order-2 flex flex-col items-center w-full"
          >
            {/* Unobtrusive Top Score HUD */}
            <div className="w-full max-w-[580px] flex items-center justify-between gap-4 mb-5">
              <div className="flex items-baseline gap-6 sm:gap-8">
                <div>
                  <div className="text-[13px] text-slate-400">Score</div>
                  <div
                    className={`font-mono text-2xl sm:text-3xl font-semibold tabular-nums leading-tight ${activeTrack.theme.accentText}`}
                  >
                    {score}
                  </div>
                </div>

                <div>
                  <div className="text-[13px] text-slate-400">Best</div>
                  <div className="font-mono text-2xl sm:text-3xl font-semibold text-white tabular-nums leading-tight">
                    {highScore}
                  </div>
                </div>

                <div className="hidden sm:block">
                  <div className="text-[13px] text-slate-400">Length</div>
                  <div className="font-mono text-2xl sm:text-3xl font-semibold text-slate-200 tabular-nums leading-tight">
                    {snakeLength}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="hidden sm:inline text-[13px] text-slate-300 mr-2">
                  {statusLabel}
                </span>

                {(gameState === 'PLAYING' || gameState === 'PAUSED') && (
                  <button
                    type="button"
                    onClick={togglePause}
                    aria-label={gameState === 'PLAYING' ? 'Pause Snake' : 'Resume Snake'}
                    className="w-11 h-11 rounded-lg flex items-center justify-center bg-[#0F131D] hover:bg-white/[0.08] border border-white/[0.08] text-slate-200 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    {gameState === 'PLAYING' ? (
                      <Pause className="w-4 h-4" />
                    ) : (
                      <Play className="w-4 h-4 fill-current ml-0.5" />
                    )}
                  </button>
                )}

                <button
                  type="button"
                  onClick={startGame}
                  aria-label="Restart Snake"
                  className="w-11 h-11 rounded-lg flex items-center justify-center bg-[#0F131D] hover:bg-white/[0.08] border border-white/[0.08] text-slate-200 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Center Neon Snake Canvas (Dominant Focal Anchor) */}
            <SnakeCanvas
              renderRef={renderRef}
              gameState={gameState}
              score={score}
              highScore={highScore}
              isNewHighScore={isNewHighScore}
              foodEaten={foodEaten}
              speed={speed}
              wallMode={wallMode}
              accentHex={activeTrack.accentHex}
              secondaryHex={activeTrack.secondaryHex}
              theme={activeTrack.theme}
              onStart={startGame}
              onResume={togglePause}
              onDirection={queueDirection}
              onChangeSpeed={setSpeed}
              onChangeWallMode={setWallMode}
            />

            {/* Below-Canvas Game Settings Strip */}
            <div className="w-full max-w-[580px] mt-5 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <div
                  className="flex items-center gap-1 p-1 rounded-lg bg-[#0F131D]"
                  role="group"
                  aria-label="Game speed"
                >
                  {(['chill', 'normal', 'turbo'] as SpeedPreset[]).map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setSpeed(preset)}
                      className={`min-h-10 px-3.5 py-2 text-[13px] rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                        speed === preset
                          ? 'bg-white/15 text-white font-semibold'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {SPEED_CONFIG[preset].label}
                    </button>
                  ))}
                </div>

                <div
                  className="flex items-center gap-1 p-1 rounded-lg bg-[#0F131D]"
                  role="group"
                  aria-label="Wall mode"
                >
                  <button
                    type="button"
                    onClick={() => setWallMode('solid')}
                    className={`min-h-10 px-3.5 py-2 text-[13px] rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                      wallMode === 'solid'
                        ? 'bg-white/15 text-white font-semibold'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    Solid
                  </button>
                  <button
                    type="button"
                    onClick={() => setWallMode('wrap')}
                    className={`min-h-10 px-3.5 py-2 text-[13px] rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                      wallMode === 'wrap'
                        ? 'bg-white/15 text-white font-semibold'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    Wrap
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={handleToggleSfx}
                  className="min-h-10 px-2 inline-flex items-center gap-2 text-[13px] text-slate-300 hover:text-white transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  {sfxEnabled ? (
                    <Volume2 className={`w-4 h-4 ${activeTrack.theme.accentText}`} />
                  ) : (
                    <VolumeX className="w-4 h-4 text-slate-400" />
                  )}
                  <span>Sound {sfxEnabled ? 'On' : 'Off'}</span>
                </button>
                <span className="hidden sm:inline text-[13px] text-slate-400">
                  Arrows / WASD · Space
                </span>
              </div>
            </div>

            {/* Mobile & Touch Directional Pad (>= 48px touch targets) */}
            <div
              className="mt-6 grid grid-cols-3 gap-2 w-44 lg:hidden"
              aria-label="Touch directional controls"
            >
              <div />
              <button
                type="button"
                onClick={() => queueDirection('UP')}
                aria-label="Move up"
                className="h-12 rounded-lg bg-[#0F131D] active:bg-white/15 border border-white/[0.08] flex items-center justify-center text-slate-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <ChevronUp className="w-6 h-6" />
              </button>
              <div />
              <button
                type="button"
                onClick={() => queueDirection('LEFT')}
                aria-label="Move left"
                className="h-12 rounded-lg bg-[#0F131D] active:bg-white/15 border border-white/[0.08] flex items-center justify-center text-slate-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                type="button"
                onClick={() => queueDirection('DOWN')}
                aria-label="Move down"
                className="h-12 rounded-lg bg-[#0F131D] active:bg-white/15 border border-white/[0.08] flex items-center justify-center text-slate-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <ChevronDown className="w-6 h-6" />
              </button>
              <button
                type="button"
                onClick={() => queueDirection('RIGHT')}
                aria-label="Move right"
                className="h-12 rounded-lg bg-[#0F131D] active:bg-white/15 border border-white/[0.08] flex items-center justify-center text-slate-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </div>
          </section>

          {/* RIGHT RAIL: AI Demo Tracks Playlist & Personal Top Scores */}
          <div className="order-3">
            <TrackQueueSidebar
              tracks={DEMO_TRACKS}
              activeTrackId={activeTrack.id}
              isPlaying={isMusicPlaying}
              onSelectTrack={handleSelectTrack}
              recentRuns={recentRuns}
              highScore={highScore}
              theme={activeTrack.theme}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
