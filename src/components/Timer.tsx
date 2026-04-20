'use client';

import { useEffect } from 'react';
import { useStore } from '@/store/use-store';
import { Timer as TimerIcon, Play, Square, Coffee, Moon, Clock } from 'lucide-react';
import clsx from 'clsx';

function formatTime(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

export default function TimerComponent() {
  const { timer, startTimer, stopTimer, tickTimer } = useStore();

  // Tick every second
  useEffect(() => {
    if (!timer.isRunning) return;
    const id = setInterval(tickTimer, 1000);
    return () => clearInterval(id);
  }, [timer.isRunning, tickTimer]);

  const presets = [
    { label: 'Pomodoro', type: 'pomodoro' as const, minutes: 25, icon: Coffee, desc: '25min work / 5min break' },
    { label: 'Deep Focus', type: 'pomodoro' as const, minutes: 50, icon: TimerIcon, desc: '50min work / 10min break' },
    { label: 'Sleep 30m', type: 'sleep' as const, minutes: 30, icon: Moon, desc: 'Stops all sounds after 30min' },
    { label: 'Sleep 60m', type: 'sleep' as const, minutes: 60, icon: Moon, desc: 'Stops all sounds after 60min' },
    { label: 'Sleep 90m', type: 'sleep' as const, minutes: 90, icon: Moon, desc: 'Stops all sounds after 90min' },
    { label: 'Custom 15m', type: 'custom' as const, minutes: 15, icon: Clock, desc: '15 minute timer' },
  ];

  return (
    <div>
      {/* Active timer */}
      {timer.isRunning && (
        <div className="mb-8 p-6 rounded-2xl border border-accent/30 bg-accent/5 text-center">
          <p className="text-xs text-muted uppercase tracking-wider mb-1">
            {timer.type === 'pomodoro' ? (timer.phase === 'work' ? 'Work Session' : 'Break') : timer.type}
          </p>
          <p className="text-5xl font-mono font-bold text-accent-light mb-4">
            {formatTime(timer.remaining)}
          </p>
          {timer.type === 'pomodoro' && (
            <p className="text-sm text-muted mb-4">Session {timer.sessions + 1}</p>
          )}
          <button
            onClick={stopTimer}
            className="px-4 py-2 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 transition flex items-center gap-2 mx-auto"
          >
            <Square size={14} /> Stop Timer
          </button>
        </div>
      )}

      {/* Timer presets */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {presets.map((p) => {
          const Icon = p.icon;
          return (
            <button
              key={p.label}
              onClick={() => startTimer(p.type, p.minutes)}
              disabled={timer.isRunning}
              className={clsx(
                'p-4 rounded-xl border border-border bg-bg-card hover:bg-bg-hover hover:border-border-light transition text-left',
                timer.isRunning && 'opacity-50 cursor-not-allowed'
              )}
            >
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 rounded-lg bg-accent/15">
                  <Icon size={18} className="text-accent-light" />
                </div>
                <div>
                  <p className="text-sm font-medium">{p.label}</p>
                  <p className="text-[11px] text-muted">{p.desc}</p>
                </div>
              </div>
              <div className="flex items-center gap-1 text-xs text-muted mt-1">
                <Play size={10} /> Start
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
