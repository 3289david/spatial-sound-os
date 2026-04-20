'use client';

import { useStore } from '@/store/use-store';
import type { Mode } from '@/lib/types';
import { SOUND_CATALOG } from '@/lib/sounds';
import clsx from 'clsx';
import { Play, Square, Trash2 } from 'lucide-react';

interface Props {
  mode: Mode;
}

export default function ModeCard({ mode }: Props) {
  const { activeMode, activateMode, deactivateMode, removeCustomMode } = useStore();
  const isActive = activeMode === mode.id;

  return (
    <div className={clsx(
      'rounded-xl p-4 transition-all border',
      isActive
        ? 'border-accent/50 bg-accent/10 sound-active'
        : 'border-border bg-bg-card hover:bg-bg-hover hover:border-border-light'
    )}>
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className={clsx('font-semibold text-sm', isActive && 'text-accent-light')}>{mode.name}</h3>
          <p className="text-xs text-muted mt-0.5">{mode.description}</p>
        </div>

        <div className="flex gap-1">
          <button
            onClick={() => isActive ? deactivateMode() : activateMode(mode.id)}
            className={clsx(
              'p-2 rounded-lg transition',
              isActive ? 'bg-accent text-white' : 'bg-white/5 hover:bg-white/10'
            )}
          >
            {isActive ? <Square size={14} /> : <Play size={14} />}
          </button>
          {!mode.isDefault && (
            <button
              onClick={() => removeCustomMode(mode.id)}
              className="p-2 rounded-lg bg-white/5 hover:bg-red-500/20 text-muted hover:text-red-400 transition"
            >
              <Trash2 size={14} />
            </button>
          )}
        </div>
      </div>

      {/* Layers */}
      <div className="space-y-1">
        {mode.layers.map((layer, i) => {
          const sound = SOUND_CATALOG.find(s => s.id === layer.soundId);
          return (
            <div key={i} className="flex items-center gap-2 text-xs">
              <div className="w-1.5 h-1.5 rounded-full bg-accent/60" />
              <span className="text-zinc-400">{sound?.name || layer.soundId}</span>
              <span className="text-muted ml-auto">{Math.round(layer.volume * 100)}%</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
