export type TrackId = 'midnight-overdrive' | 'chrome-lotus' | 'hyperion-pulse';

export interface TrackThemeClasses {
  accentText: string;
  primaryButton: string;
  arenaBorder: string;
  rangeAccent: string;
  fallbackBg: string;
  activeRowBg: string;
}

export interface MusicTrack {
  id: TrackId;
  title: string;
  artist: string;
  genre: string;
  bpm: number;
  durationSec: number;
  coverUrl: string;
  accentHex: string;
  secondaryHex: string;
  theme: TrackThemeClasses;
  description: string;
}

export const DEMO_TRACKS: MusicTrack[] = [
  {
    id: 'midnight-overdrive',
    title: 'Midnight Overdrive',
    artist: 'AI Synth Model · Demo 01',
    genre: 'Neural Synthwave',
    bpm: 118,
    durationSec: 144,
    coverUrl: '/src/assets/images/track_midnight_overdrive_1797068475739.jpg',
    accentHex: '#22D3EE',
    secondaryHex: '#F472B6',
    theme: {
      accentText: 'text-cyan-300',
      primaryButton: 'bg-cyan-400 text-slate-950 hover:bg-cyan-300',
      arenaBorder: 'border-cyan-400/45',
      rangeAccent: 'accent-cyan-400',
      fallbackBg: 'bg-gradient-to-br from-slate-900 via-cyan-950 to-fuchsia-950',
      activeRowBg: 'bg-cyan-400/10',
    },
    description: 'Driving sawtooth bassline and shimmering arpeggios in D minor.',
  },
  {
    id: 'chrome-lotus',
    title: 'Chrome Lotus',
    artist: 'AI Synth Model · Demo 02',
    genre: 'Ambient Electro',
    bpm: 96,
    durationSec: 168,
    coverUrl: '/src/assets/images/track_chrome_lotus_1797068476302.jpg',
    accentHex: '#34D399',
    secondaryHex: '#818CF8',
    theme: {
      accentText: 'text-emerald-300',
      primaryButton: 'bg-emerald-400 text-slate-950 hover:bg-emerald-300',
      arenaBorder: 'border-emerald-400/45',
      rangeAccent: 'accent-emerald-400',
      fallbackBg: 'bg-gradient-to-br from-slate-900 via-emerald-950 to-indigo-950',
      activeRowBg: 'bg-emerald-400/10',
    },
    description: 'Deep sub-bass groove with crystalline bell plucks in F# minor.',
  },
  {
    id: 'hyperion-pulse',
    title: 'Hyperion Pulse',
    artist: 'AI Synth Model · Demo 03',
    genre: 'Chiptune Acid',
    bpm: 132,
    durationSec: 132,
    coverUrl: '/src/assets/images/track_hyperion_pulse_1797068473298.jpg',
    accentHex: '#C084FC',
    secondaryHex: '#22D3EE',
    theme: {
      accentText: 'text-purple-300',
      primaryButton: 'bg-purple-400 text-slate-950 hover:bg-purple-300',
      arenaBorder: 'border-purple-400/45',
      rangeAccent: 'accent-purple-400',
      fallbackBg: 'bg-gradient-to-br from-slate-900 via-purple-950 to-cyan-950',
      activeRowBg: 'bg-purple-400/10',
    },
    description: 'High-tempo arcade pulse waves and resonant acid hooks in A minor.',
  },
];

export function formatDuration(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}
