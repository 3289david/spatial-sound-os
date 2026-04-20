'use client';

import AppShell from '@/components/AppShell';
import { useStore } from '@/store/use-store';
import { BarChart3, Clock, Zap, TrendingUp, Headphones, Award } from 'lucide-react';

function formatHours(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}

export default function DashboardPage() {
  const { totalListenTime, modeUsage, modes, activeSounds } = useStore();

  const topModes = Object.entries(modeUsage)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5)
    .map(([id, count]) => ({
      name: modes.find(m => m.id === id)?.name || id,
      count,
    }));

  const activeCount = Object.keys(activeSounds).length;

  return (
    <AppShell>
      <div className="p-4 md:p-6 max-w-5xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold mb-1">Dashboard</h1>
          <p className="text-sm text-muted">Your listening analytics and stats</p>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-8">
          <div className="p-4 rounded-xl border border-border bg-bg-card">
            <div className="flex items-center gap-2 mb-2">
              <div className="p-1.5 rounded-lg bg-violet-500/15"><Clock size={16} className="text-violet-400" /></div>
              <span className="text-xs text-muted">Total Time</span>
            </div>
            <p className="text-xl font-bold">{formatHours(totalListenTime)}</p>
          </div>
          <div className="p-4 rounded-xl border border-border bg-bg-card">
            <div className="flex items-center gap-2 mb-2">
              <div className="p-1.5 rounded-lg bg-blue-500/15"><Headphones size={16} className="text-blue-400" /></div>
              <span className="text-xs text-muted">Active Now</span>
            </div>
            <p className="text-xl font-bold">{activeCount} sound{activeCount !== 1 ? 's' : ''}</p>
          </div>
          <div className="p-4 rounded-xl border border-border bg-bg-card">
            <div className="flex items-center gap-2 mb-2">
              <div className="p-1.5 rounded-lg bg-green-500/15"><Zap size={16} className="text-green-400" /></div>
              <span className="text-xs text-muted">Modes Used</span>
            </div>
            <p className="text-xl font-bold">{Object.keys(modeUsage).length}</p>
          </div>
          <div className="p-4 rounded-xl border border-border bg-bg-card">
            <div className="flex items-center gap-2 mb-2">
              <div className="p-1.5 rounded-lg bg-orange-500/15"><TrendingUp size={16} className="text-orange-400" /></div>
              <span className="text-xs text-muted">Total Activations</span>
            </div>
            <p className="text-xl font-bold">{Object.values(modeUsage).reduce((a, b) => a + b, 0)}</p>
          </div>
        </div>

        {/* Top Modes */}
        <section className="mb-8">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted mb-3 flex items-center gap-2">
            <Award size={14} /> Top Modes
          </h2>
          {topModes.length === 0 ? (
            <p className="text-sm text-muted py-8 text-center">No mode usage data yet. Activate some modes to see stats!</p>
          ) : (
            <div className="space-y-2">
              {topModes.map((m, i) => {
                const maxCount = topModes[0].count;
                const width = maxCount > 0 ? (m.count / maxCount) * 100 : 0;
                return (
                  <div key={i} className="flex items-center gap-3">
                    <span className="text-sm font-mono text-muted w-6">#{i + 1}</span>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm">{m.name}</span>
                        <span className="text-xs text-muted">{m.count}x</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-zinc-800 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-accent to-accent-light transition-all"
                          style={{ width: `${width}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Quick Mix suggestion */}
        <section>
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted mb-3 flex items-center gap-2">
            <BarChart3 size={14} /> Session Info
          </h2>
          <div className="p-4 rounded-xl border border-border bg-bg-card">
            <p className="text-sm text-zinc-400">
              You&apos;ve listened for <span className="text-accent-light font-semibold">{formatHours(totalListenTime)}</span> total.
              {Object.keys(modeUsage).length > 0 && (
                <> Your favorite mode is <span className="text-accent-light font-semibold">{topModes[0]?.name}</span> with {topModes[0]?.count} activations.</>
              )}
            </p>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
