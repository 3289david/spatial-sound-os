'use client';

import { useStore } from '@/store/use-store';
import { CATEGORIES } from '@/lib/sounds';
import clsx from 'clsx';
import { Heart, Volume2 } from 'lucide-react';

interface Props {
  id: string;
  name: string;
  category: string;
  icon: string;
}

export default function SoundCard({ id, name, category }: Props) {
  const { activeSounds, toggleSound, setSoundVolume, favorites, toggleFavorite } = useStore();
  const isActive = !!activeSounds[id];
  const layer = activeSounds[id];
  const cat = CATEGORIES.find(c => c.id === category);
  const isFav = favorites.includes(id);

  return (
    <div
      className={clsx(
        'group relative rounded-xl p-3 transition-all cursor-pointer select-none',
        'border border-border hover:border-border-light',
        isActive ? 'sound-active bg-accent/10' : 'bg-bg-card hover:bg-bg-hover'
      )}
      onClick={() => toggleSound(id)}
    >
      {/* Category dot */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <div
            className="w-2 h-2 rounded-full"
            style={{ backgroundColor: cat?.color || '#71717a' }}
          />
          <span className="text-[10px] uppercase tracking-wider text-muted">{cat?.name || category}</span>
        </div>

        <button
          onClick={(e) => { e.stopPropagation(); toggleFavorite(id); }}
          className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded hover:bg-white/10"
        >
          <Heart size={12} className={isFav ? 'fill-pink-500 text-pink-500' : 'text-muted'} />
        </button>
      </div>

      {/* Sound name */}
      <p className={clsx('text-sm font-medium', isActive ? 'text-accent-light' : 'text-zinc-300')}>
        {name}
      </p>

      {/* Volume slider (when active) */}
      {isActive && (
        <div
          className="flex items-center gap-2 mt-2"
          onClick={(e) => e.stopPropagation()}
        >
          <Volume2 size={12} className="text-muted flex-shrink-0" />
          <input
            type="range"
            min="0" max="1" step="0.01"
            value={layer.volume}
            onChange={(e) => setSoundVolume(id, parseFloat(e.target.value))}
            className="flex-1"
          />
          <span className="text-[10px] text-muted w-7 text-right">{Math.round(layer.volume * 100)}</span>
        </div>
      )}

      {/* Active indicator */}
      {isActive && (
        <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-accent animate-pulse-slow" />
      )}
    </div>
  );
}
