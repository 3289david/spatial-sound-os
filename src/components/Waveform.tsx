'use client';

import type { FTUTrack } from '@/lib/types';
import { useStore } from '@/store/use-store';
import clsx from 'clsx';

interface Props {
  track: FTUTrack;
}

export default function Waveform({ track }: Props) {
  const { currentTrack, musicProgress } = useStore();
  const isCurrentTrack = currentTrack?.id === track.id;
  const waveform = track.waveform || [];

  // Downsample to 60 bars
  const bars = 60;
  const step = Math.max(1, Math.floor(waveform.length / bars));
  const samples = Array.from({ length: bars }, (_, i) => {
    const idx = i * step;
    return waveform[idx] || 0;
  });
  const max = Math.max(...samples, 1);

  return (
    <div className="flex items-end gap-[1px] h-8 w-full">
      {samples.map((val, i) => {
        const height = Math.max(2, (val / max) * 100);
        const progress = i / bars;
        const isPast = isCurrentTrack && progress <= musicProgress;
        return (
          <div
            key={i}
            className={clsx(
              'flex-1 rounded-sm waveform-bar',
              isPast ? 'bg-accent' : 'bg-zinc-700'
            )}
            style={{ height: `${height}%` }}
          />
        );
      })}
    </div>
  );
}
