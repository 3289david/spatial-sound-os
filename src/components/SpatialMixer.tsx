'use client';

import { useState, useRef, useCallback } from 'react';
import { useStore } from '@/store/use-store';
import { SOUND_CATALOG } from '@/lib/sounds';
import clsx from 'clsx';

interface SpatialNode {
  soundId: string;
  x: number;
  y: number;
}

export default function SpatialMixer() {
  const { activeSounds, setSoundPan, setSoundVolume } = useStore();
  const containerRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState<string | null>(null);
  const [nodes, setNodes] = useState<SpatialNode[]>(() =>
    Object.keys(activeSounds).map((id, i) => ({
      soundId: id,
      x: 0.3 + (i % 3) * 0.2,
      y: 0.3 + Math.floor(i / 3) * 0.2,
    }))
  );

  // Update nodes when active sounds change
  const activeIds = Object.keys(activeSounds);
  const nodeIds = nodes.map(n => n.soundId);
  if (activeIds.length !== nodeIds.length || activeIds.some(id => !nodeIds.includes(id))) {
    const updated = activeIds.map(id => {
      const existing = nodes.find(n => n.soundId === id);
      return existing || { soundId: id, x: 0.3 + Math.random() * 0.4, y: 0.3 + Math.random() * 0.4 };
    });
    // Use setTimeout to avoid setting state during render
    setTimeout(() => setNodes(updated), 0);
  }

  const handleMove = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    if (!dragging || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    const x = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const y = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));

    setNodes(prev => prev.map(n => n.soundId === dragging ? { ...n, x, y } : n));

    // Map x to pan (-1 to 1)
    const pan = (x - 0.5) * 2;
    setSoundPan(dragging, pan);
    // Map distance from center to volume
    const dx = x - 0.5;
    const dy = y - 0.5;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const vol = Math.max(0.1, 1 - dist);
    setSoundVolume(dragging, vol);
  }, [dragging, setSoundPan, setSoundVolume]);

  if (activeIds.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-muted">
        <p className="text-lg mb-2">No sounds active</p>
        <p className="text-sm">Add sounds from the Sounds page to position them spatially</p>
      </div>
    );
  }

  return (
    <div>
      <p className="text-sm text-muted mb-4">Drag sounds to position them in the stereo field. Center = louder, edges = quieter.</p>

      <div
        ref={containerRef}
        className="relative w-full aspect-square max-w-[500px] mx-auto rounded-2xl border border-border bg-bg-card overflow-hidden"
        onMouseMove={handleMove}
        onTouchMove={handleMove}
        onMouseUp={() => setDragging(null)}
        onTouchEnd={() => setDragging(null)}
        onMouseLeave={() => setDragging(null)}
      >
        {/* Grid lines */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute left-1/2 top-0 bottom-0 w-px bg-white" />
          <div className="absolute top-1/2 left-0 right-0 h-px bg-white" />
          <div className="absolute left-1/2 top-1/2 w-32 h-32 -translate-x-1/2 -translate-y-1/2 border border-white rounded-full" />
          <div className="absolute left-1/2 top-1/2 w-64 h-64 -translate-x-1/2 -translate-y-1/2 border border-white rounded-full" />
        </div>

        {/* Labels */}
        <span className="absolute top-2 left-1/2 -translate-x-1/2 text-[10px] text-muted">Front</span>
        <span className="absolute bottom-2 left-1/2 -translate-x-1/2 text-[10px] text-muted">Back</span>
        <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-muted">L</span>
        <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-muted">R</span>

        {/* Listener */}
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-accent/30 border-2 border-accent flex items-center justify-center">
          <div className="w-2 h-2 rounded-full bg-accent" />
        </div>

        {/* Sound nodes */}
        {nodes.map(node => {
          const sound = SOUND_CATALOG.find(s => s.id === node.soundId);
          const isBeingDragged = dragging === node.soundId;
          return (
            <div
              key={node.soundId}
              className={clsx(
                'absolute -translate-x-1/2 -translate-y-1/2 cursor-grab select-none z-10',
                isBeingDragged && 'cursor-grabbing z-20'
              )}
              style={{ left: `${node.x * 100}%`, top: `${node.y * 100}%` }}
              onMouseDown={() => setDragging(node.soundId)}
              onTouchStart={() => setDragging(node.soundId)}
            >
              <div className={clsx(
                'w-10 h-10 rounded-full flex items-center justify-center text-[10px] font-medium transition-transform',
                isBeingDragged ? 'bg-accent scale-125' : 'bg-accent/40 hover:bg-accent/60'
              )}>
                {(sound?.name || node.soundId).slice(0, 3)}
              </div>
              <p className="text-center text-[9px] text-muted mt-0.5 whitespace-nowrap">
                {sound?.name || node.soundId}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
