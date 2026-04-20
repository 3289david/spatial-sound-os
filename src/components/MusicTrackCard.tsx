'use client';

import type { FTUTrack } from '@/lib/types';
import { useStore } from '@/store/use-store';
import { formatDuration, getArtistNames } from '@/lib/freetouse';
import { Play, Pause, Heart } from 'lucide-react';
import clsx from 'clsx';

interface Props {
  track: FTUTrack;
}

export default function MusicTrackCard({ track }: Props) {
  const { currentTrack, isMusicPlaying, playTrack, toggleMusic, favorites, toggleFavorite } = useStore();
  const isCurrentTrack = currentTrack?.id === track.id;
  const isFav = favorites.includes(`music:${track.id}`);

  return (
    <div className={clsx(
      'group flex items-center gap-3 p-3 rounded-xl transition-all',
      'border border-border hover:border-border-light',
      isCurrentTrack ? 'bg-accent/10 sound-active' : 'bg-bg-card hover:bg-bg-hover'
    )}>
      {/* Thumbnail */}
      <div className="relative w-12 h-12 rounded-lg overflow-hidden flex-shrink-0 bg-zinc-800">
        {track.thumbnails?.sm ? (
          <img src={track.thumbnails.sm} alt="" className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-muted">
            <Play size={16} />
          </div>
        )}
        <button
          onClick={() => isCurrentTrack ? toggleMusic() : playTrack(track)}
          className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity"
        >
          {isCurrentTrack && isMusicPlaying ? (
            <Pause size={20} className="text-white" />
          ) : (
            <Play size={20} className="text-white" />
          )}
        </button>
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className={clsx('text-sm font-medium truncate', isCurrentTrack && 'text-accent-light')}>
          {track.title}
        </p>
        <p className="text-xs text-muted truncate">{getArtistNames(track.artists)}</p>
      </div>

      {/* Duration + Fav */}
      <div className="flex items-center gap-2 flex-shrink-0">
        <span className="text-xs text-muted">{formatDuration(track.duration)}</span>
        <button
          onClick={() => toggleFavorite(`music:${track.id}`)}
          className="p-1 rounded hover:bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <Heart size={14} className={isFav ? 'fill-pink-500 text-pink-500' : 'text-muted'} />
        </button>
      </div>

      {/* Playing indicator */}
      {isCurrentTrack && isMusicPlaying && (
        <div className="flex gap-0.5 items-end h-4">
          {[1, 2, 3].map(i => (
            <div
              key={i}
              className="w-0.5 bg-accent-light rounded-full animate-pulse"
              style={{ height: `${8 + Math.random() * 8}px`, animationDelay: `${i * 0.15}s` }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
