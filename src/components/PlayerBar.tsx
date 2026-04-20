'use client';

import { useEffect, useRef, useCallback } from 'react';
import { useStore } from '@/store/use-store';
import { audioEngine } from '@/lib/audio-engine';
import { Play, Pause, Square, Volume2, VolumeX, SkipForward, Music } from 'lucide-react';
import Visualizer from './Visualizer';
import { formatDuration, getArtistNames } from '@/lib/freetouse';

export default function PlayerBar() {
  const {
    activeSounds, masterVolume, isPlaying, currentTrack, isMusicPlaying,
    musicVolume, musicProgress,
    togglePlayback, setMasterVolume, stopAllSounds, toggleMusic,
    setMusicVolume, setMusicProgress, stopMusic,
  } = useStore();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const initRef = useRef(false);

  // Sync procedural sounds with store
  const syncSounds = useCallback(() => {
    if (!audioEngine.isInitialized && Object.keys(activeSounds).length > 0) {
      audioEngine.init();
    }
    // Remove layers not in store
    for (const [id] of audioEngine.activeLayers) {
      if (!activeSounds[id]) audioEngine.removeLayer(id);
    }
    // Add/update layers from store
    for (const [id, { volume, pan }] of Object.entries(activeSounds)) {
      if (!audioEngine.activeLayers.has(id)) {
        audioEngine.addLayer(id);
      }
      audioEngine.setLayerVolume(id, isPlaying ? volume : 0);
      audioEngine.setLayerPan(id, pan);
    }
    audioEngine.setMasterVolume(masterVolume);
  }, [activeSounds, isPlaying, masterVolume]);

  useEffect(() => { syncSounds(); }, [syncSounds]);

  // HTML5 Audio for music tracks
  useEffect(() => {
    if (!currentTrack) {
      if (audioRef.current) { audioRef.current.pause(); audioRef.current = null; }
      return;
    }
    if (!audioRef.current || audioRef.current.src !== currentTrack.files.mp3) {
      if (audioRef.current) audioRef.current.pause();
      audioRef.current = new Audio(currentTrack.files.mp3);
      audioRef.current.volume = musicVolume;
      audioRef.current.ontimeupdate = () => {
        if (audioRef.current) {
          setMusicProgress(audioRef.current.currentTime / audioRef.current.duration);
        }
      };
      audioRef.current.onended = () => stopMusic();
    }
    if (isMusicPlaying) audioRef.current.play().catch(() => {});
    else audioRef.current.pause();
  }, [currentTrack, isMusicPlaying, musicVolume, setMusicProgress, stopMusic]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = musicVolume;
  }, [musicVolume]);

  // First interaction init
  useEffect(() => {
    if (initRef.current) return;
    const handler = () => {
      audioEngine.ensureCtx();
      initRef.current = true;
      window.removeEventListener('click', handler);
    };
    window.addEventListener('click', handler);
    return () => window.removeEventListener('click', handler);
  }, []);

  const soundCount = Object.keys(activeSounds).length;

  return (
    <footer className="fixed bottom-0 left-0 right-0 h-16 glass-strong z-30 flex items-center px-4 md:pl-[236px] gap-4">
      {/* Left: Now playing info */}
      <div className="flex items-center gap-3 min-w-0 w-1/3">
        {currentTrack ? (
          <div className="flex items-center gap-2 min-w-0">
            {currentTrack.thumbnails?.sm && (
              <img
                src={currentTrack.thumbnails.sm}
                alt=""
                className="w-10 h-10 rounded object-cover flex-shrink-0"
              />
            )}
            <div className="min-w-0">
              <p className="text-sm font-medium truncate">{currentTrack.title}</p>
              <p className="text-xs text-muted truncate">{getArtistNames(currentTrack.artists)}</p>
            </div>
          </div>
        ) : soundCount > 0 ? (
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded bg-accent/20 flex items-center justify-center">
              <Music size={18} className="text-accent-light" />
            </div>
            <div>
              <p className="text-sm font-medium">{soundCount} sound{soundCount !== 1 ? 's' : ''} active</p>
              <p className="text-xs text-muted">Procedural mix</p>
            </div>
          </div>
        ) : (
          <p className="text-sm text-muted">No sounds playing</p>
        )}
      </div>

      {/* Center: Transport controls */}
      <div className="flex items-center justify-center gap-3 w-1/3">
        {currentTrack && (
          <>
            <button onClick={toggleMusic} className="p-2 rounded-full bg-accent hover:bg-accent-light transition">
              {isMusicPlaying ? <Pause size={18} /> : <Play size={18} />}
            </button>
            <button onClick={stopMusic} className="p-1.5 rounded-full hover:bg-white/10 transition">
              <SkipForward size={16} className="text-muted" />
            </button>
            {/* Progress bar */}
            <div className="hidden sm:flex items-center gap-2 flex-1 max-w-[200px]">
              <span className="text-[10px] text-muted w-8 text-right">
                {currentTrack ? formatDuration(musicProgress * currentTrack.duration) : '0:00'}
              </span>
              <div className="flex-1 h-1 bg-zinc-800 rounded-full overflow-hidden">
                <div className="h-full bg-accent rounded-full progress-bar" style={{ width: `${musicProgress * 100}%` }} />
              </div>
              <span className="text-[10px] text-muted w-8">
                {currentTrack ? formatDuration(currentTrack.duration) : '0:00'}
              </span>
            </div>
          </>
        )}

        {soundCount > 0 && (
          <>
            <button
              onClick={togglePlayback}
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition"
              data-tooltip={isPlaying ? 'Pause sounds' : 'Resume sounds'}
            >
              {isPlaying ? <Pause size={16} /> : <Play size={16} />}
            </button>
            <button
              onClick={stopAllSounds}
              className="p-1.5 rounded-full hover:bg-white/10 transition"
              data-tooltip="Stop all"
            >
              <Square size={14} className="text-muted" />
            </button>
          </>
        )}
      </div>

      {/* Right: Volume + Visualizer */}
      <div className="flex items-center justify-end gap-3 w-1/3">
        <Visualizer />

        <div className="hidden sm:flex items-center gap-2">
          {masterVolume === 0 ? (
            <VolumeX size={16} className="text-muted" />
          ) : (
            <Volume2 size={16} className="text-muted" />
          )}
          <input
            type="range"
            min="0" max="1" step="0.01"
            value={masterVolume}
            onChange={(e) => setMasterVolume(parseFloat(e.target.value))}
            className="w-20"
          />
        </div>
      </div>
    </footer>
  );
}
