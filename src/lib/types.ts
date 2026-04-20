// ─── Procedural Sound Types ───
export interface SoundCatalogEntry {
  id: string;
  name: string;
  category: string;
  icon: string;
}

export interface CategoryEntry {
  id: string;
  name: string;
  color: string;
}

export interface ActiveSoundLayer {
  volume: number;
  pan: number;
}

// ─── FreeToUse API Types ───
export interface FTUTrackArtist {
  id: string;
  name: string;
}

export interface FTUTrackCategory {
  id: string;
  name: string;
}

export interface FTUTrack {
  id: string;
  title: string;
  artists: [number, FTUTrackArtist][];
  genre: string | null;
  lyrics: string | null;
  is_premium: boolean;
  duration: number;
  release_date: string;
  waveform: number[];
  views: number;
  plays: number;
  likes: number;
  downloads: number;
  tags: [number, string][];
  categories: [number, FTUTrackCategory][];
  tags_categories: [number, FTUTrackCategory | string][];
  thumbnails: {
    sm: string;
    md: string;
    lg: string;
    xl: string;
  };
  files: {
    mp3: string;
  };
}

export interface FTUArtist {
  id: string;
  name: string;
  description: string;
  views: number;
  thumbnails: {
    sm: string;
    md: string;
    lg: string;
    xl: string;
  };
}

export interface FTUCategory {
  id: string;
  type: string;
  type_id: string;
  name: string;
  description: string;
  thumbnails: {
    sm: string;
    md: string;
    lg: string;
    xl: string;
  };
}

export interface FTUPagination {
  limit: number | null;
  offset: number;
  count: number;
}

export interface FTUResponse<T> {
  ok: boolean;
  data: T;
  pagination?: FTUPagination;
}

// ─── Mode Types ───
export interface ModeLayer {
  soundId: string;
  volume: number;
  pan: number;
}

export interface Mode {
  id: string;
  name: string;
  icon: string;
  description: string;
  layers: ModeLayer[];
  isDefault?: boolean;
}

// ─── Automation Types ───
export interface AutomationRule {
  id: string;
  name: string;
  enabled: boolean;
  trigger: 'time' | 'idle';
  timeStart?: string; // HH:mm
  timeEnd?: string;   // HH:mm
  idleMinutes?: number;
  modeId: string;
}

// ─── Timer Types ───
export type TimerType = 'pomodoro' | 'sleep' | 'custom';

export interface TimerState {
  type: TimerType | null;
  minutes: number;
  remaining: number;
  isRunning: boolean;
  phase: 'work' | 'break';
  sessions: number;
}

// ─── Dashboard Types ───
export interface DashboardData {
  totalListenTime: number;
  sessionStart: number | null;
  modeUsage: Record<string, number>;
  hourlyActivity: number[];
  streak: number;
  lastDate: string;
  focusScore: number;
  weekSummary: number[];
  topModes: { id: string; name: string; time: number }[];
}
