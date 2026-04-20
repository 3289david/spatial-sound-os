'use client';

import { create } from 'zustand';
import type { FTUTrack, Mode, ModeLayer, AutomationRule, TimerState } from '@/lib/types';

const STORAGE_PREFIX = 'ssos_';

function loadJSON<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + key);
    return raw ? JSON.parse(raw) : fallback;
  } catch { return fallback; }
}

function saveJSON(key: string, value: unknown) {
  if (typeof window === 'undefined') return;
  try { localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value)); } catch {}
}

const DEFAULT_MODES: Mode[] = [
  { id: 'focus', name: 'Focus', icon: 'brain', description: 'Deep concentration', isDefault: true,
    layers: [{ soundId: 'brown-noise', volume: 0.6, pan: 0 }, { soundId: 'rain', volume: 0.3, pan: 0 }, { soundId: 'lo-fi', volume: 0.2, pan: 0 }] },
  { id: 'chill', name: 'Chill', icon: 'cloud', description: 'Relaxed atmosphere', isDefault: true,
    layers: [{ soundId: 'ocean', volume: 0.5, pan: -0.3 }, { soundId: 'birds', volume: 0.2, pan: 0.3 }, { soundId: 'wind', volume: 0.15, pan: 0 }] },
  { id: 'deep-work', name: 'Deep Work', icon: 'zap', description: 'Maximum productivity', isDefault: true,
    layers: [{ soundId: 'binaural-alpha', volume: 0.3, pan: 0 }, { soundId: 'rain', volume: 0.4, pan: 0 }, { soundId: 'cafe', volume: 0.15, pan: 0 }] },
  { id: 'rest', name: 'Rest', icon: 'moon', description: 'Peaceful sleep', isDefault: true,
    layers: [{ soundId: 'stream', volume: 0.4, pan: -0.2 }, { soundId: 'crickets', volume: 0.2, pan: 0.2 }, { soundId: 'binaural-delta', volume: 0.25, pan: 0 }] },
  { id: 'creative', name: 'Creative', icon: 'sparkles', description: 'Creative flow', isDefault: true,
    layers: [{ soundId: 'cafe', volume: 0.4, pan: 0 }, { soundId: 'thunder', volume: 0.15, pan: -0.3 }, { soundId: 'vinyl-crackle', volume: 0.2, pan: 0.2 }] },
  { id: 'storm', name: 'Storm', icon: 'cloud-lightning', description: 'Dramatic atmosphere', isDefault: true,
    layers: [{ soundId: 'heavy-rain', volume: 0.6, pan: 0 }, { soundId: 'thunder', volume: 0.5, pan: 0 }, { soundId: 'strong-wind', volume: 0.3, pan: -0.2 }] },
];

export interface AppStore {
  // Procedural sounds
  activeSounds: Record<string, { volume: number; pan: number }>;
  masterVolume: number;
  isPlaying: boolean;

  // Music player
  currentTrack: FTUTrack | null;
  isMusicPlaying: boolean;
  musicVolume: number;
  musicProgress: number;

  // Modes
  modes: Mode[];
  activeMode: string | null;

  // Automation
  rules: AutomationRule[];
  automationEnabled: boolean;

  // Timer
  timer: TimerState;

  // UI
  favorites: string[];
  searchQuery: string;
  categoryFilter: string | null;

  // Dashboard
  totalListenTime: number;
  sessionStart: number | null;
  modeUsage: Record<string, number>;

  // Actions — Sounds
  toggleSound: (id: string) => void;
  setSoundVolume: (id: string, vol: number) => void;
  setSoundPan: (id: string, pan: number) => void;
  setMasterVolume: (vol: number) => void;
  togglePlayback: () => void;
  stopAllSounds: () => void;
  loadModeLayers: (layers: ModeLayer[]) => void;

  // Actions — Music
  playTrack: (track: FTUTrack) => void;
  toggleMusic: () => void;
  setMusicVolume: (vol: number) => void;
  setMusicProgress: (p: number) => void;
  stopMusic: () => void;

  // Actions — Modes
  activateMode: (id: string) => void;
  deactivateMode: () => void;
  addCustomMode: (mode: Mode) => void;
  removeCustomMode: (id: string) => void;

  // Actions — Automation
  addRule: (rule: AutomationRule) => void;
  updateRule: (id: string, updates: Partial<AutomationRule>) => void;
  removeRule: (id: string) => void;
  toggleAutomation: () => void;

  // Actions — Timer
  startTimer: (type: TimerState['type'], minutes: number) => void;
  stopTimer: () => void;
  tickTimer: () => void;

  // Actions — UI
  toggleFavorite: (id: string) => void;
  setSearchQuery: (q: string) => void;
  setCategoryFilter: (cat: string | null) => void;

  // Actions — Dashboard
  startSession: () => void;
  endSession: () => void;
  addListenTime: (seconds: number) => void;
}

export const useStore = create<AppStore>((set, get) => ({
  // Initial state
  activeSounds: {},
  masterVolume: loadJSON('masterVolume', 0.8),
  isPlaying: true,

  currentTrack: null,
  isMusicPlaying: false,
  musicVolume: loadJSON('musicVolume', 0.7),
  musicProgress: 0,

  modes: [...DEFAULT_MODES, ...loadJSON<Mode[]>('customModes', [])],
  activeMode: null,

  rules: loadJSON<AutomationRule[]>('rules', []),
  automationEnabled: loadJSON('automationEnabled', false),

  timer: { type: null, minutes: 25, remaining: 0, isRunning: false, phase: 'work', sessions: 0 },

  favorites: loadJSON<string[]>('favorites', []),
  searchQuery: '',
  categoryFilter: null,

  totalListenTime: loadJSON('totalListenTime', 0),
  sessionStart: null,
  modeUsage: loadJSON('modeUsage', {}),

  // Sound actions
  toggleSound: (id) => set((s) => {
    const next = { ...s.activeSounds };
    if (next[id]) {
      delete next[id];
    } else {
      next[id] = { volume: 0.7, pan: 0 };
    }
    return { activeSounds: next };
  }),

  setSoundVolume: (id, vol) => set((s) => {
    if (!s.activeSounds[id]) return s;
    return { activeSounds: { ...s.activeSounds, [id]: { ...s.activeSounds[id], volume: vol } } };
  }),

  setSoundPan: (id, pan) => set((s) => {
    if (!s.activeSounds[id]) return s;
    return { activeSounds: { ...s.activeSounds, [id]: { ...s.activeSounds[id], pan } } };
  }),

  setMasterVolume: (vol) => {
    saveJSON('masterVolume', vol);
    set({ masterVolume: vol });
  },

  togglePlayback: () => set((s) => ({ isPlaying: !s.isPlaying })),

  stopAllSounds: () => set({ activeSounds: {}, activeMode: null }),

  loadModeLayers: (layers) => set(() => {
    const activeSounds: Record<string, { volume: number; pan: number }> = {};
    layers.forEach(l => { activeSounds[l.soundId] = { volume: l.volume, pan: l.pan }; });
    return { activeSounds };
  }),

  // Music actions
  playTrack: (track) => set({ currentTrack: track, isMusicPlaying: true, musicProgress: 0 }),
  toggleMusic: () => set((s) => ({ isMusicPlaying: !s.isMusicPlaying })),
  setMusicVolume: (vol) => { saveJSON('musicVolume', vol); set({ musicVolume: vol }); },
  setMusicProgress: (p) => set({ musicProgress: p }),
  stopMusic: () => set({ currentTrack: null, isMusicPlaying: false, musicProgress: 0 }),

  // Mode actions
  activateMode: (id) => {
    const mode = get().modes.find(m => m.id === id);
    if (!mode) return;
    get().loadModeLayers(mode.layers);
    set({ activeMode: id });
    const usage = { ...get().modeUsage };
    usage[id] = (usage[id] || 0) + 1;
    saveJSON('modeUsage', usage);
    set({ modeUsage: usage });
  },

  deactivateMode: () => {
    set({ activeMode: null, activeSounds: {} });
  },

  addCustomMode: (mode) => set((s) => {
    const modes = [...s.modes, mode];
    saveJSON('customModes', modes.filter(m => !m.isDefault));
    return { modes };
  }),

  removeCustomMode: (id) => set((s) => {
    const modes = s.modes.filter(m => m.id !== id);
    saveJSON('customModes', modes.filter(m => !m.isDefault));
    return { modes, activeMode: s.activeMode === id ? null : s.activeMode };
  }),

  // Automation actions
  addRule: (rule) => set((s) => {
    const rules = [...s.rules, rule];
    saveJSON('rules', rules);
    return { rules };
  }),

  updateRule: (id, updates) => set((s) => {
    const rules = s.rules.map(r => r.id === id ? { ...r, ...updates } : r);
    saveJSON('rules', rules);
    return { rules };
  }),

  removeRule: (id) => set((s) => {
    const rules = s.rules.filter(r => r.id !== id);
    saveJSON('rules', rules);
    return { rules };
  }),

  toggleAutomation: () => set((s) => {
    const v = !s.automationEnabled;
    saveJSON('automationEnabled', v);
    return { automationEnabled: v };
  }),

  // Timer actions
  startTimer: (type, minutes) => set({
    timer: { type, minutes, remaining: minutes * 60, isRunning: true, phase: 'work', sessions: 0 },
  }),

  stopTimer: () => set({
    timer: { type: null, minutes: 25, remaining: 0, isRunning: false, phase: 'work', sessions: 0 },
  }),

  tickTimer: () => set((s) => {
    if (!s.timer.isRunning || s.timer.remaining <= 0) return s;
    const remaining = s.timer.remaining - 1;
    if (remaining <= 0) {
      if (s.timer.type === 'pomodoro' && s.timer.phase === 'work') {
        return { timer: { ...s.timer, remaining: 5 * 60, phase: 'break', sessions: s.timer.sessions + 1 } };
      }
      if (s.timer.type === 'pomodoro' && s.timer.phase === 'break') {
        return { timer: { ...s.timer, remaining: s.timer.minutes * 60, phase: 'work' } };
      }
      // Sleep or custom timer ended
      return { timer: { ...s.timer, remaining: 0, isRunning: false } };
    }
    return { timer: { ...s.timer, remaining } };
  }),

  // UI actions
  toggleFavorite: (id) => set((s) => {
    const favorites = s.favorites.includes(id)
      ? s.favorites.filter(f => f !== id)
      : [...s.favorites, id];
    saveJSON('favorites', favorites);
    return { favorites };
  }),

  setSearchQuery: (q) => set({ searchQuery: q }),
  setCategoryFilter: (cat) => set({ categoryFilter: cat }),

  // Dashboard actions
  startSession: () => set({ sessionStart: Date.now() }),
  endSession: () => set((s) => {
    if (!s.sessionStart) return s;
    const elapsed = Math.floor((Date.now() - s.sessionStart) / 1000);
    const total = s.totalListenTime + elapsed;
    saveJSON('totalListenTime', total);
    return { totalListenTime: total, sessionStart: null };
  }),
  addListenTime: (seconds) => set((s) => {
    const total = s.totalListenTime + seconds;
    saveJSON('totalListenTime', total);
    return { totalListenTime: total };
  }),
}));
