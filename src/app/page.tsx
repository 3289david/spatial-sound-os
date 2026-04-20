'use client';

import { useMemo } from 'react';
import AppShell from '@/components/AppShell';
import SoundCard from '@/components/SoundCard';
import SearchBar from '@/components/SearchBar';
import { SOUND_CATALOG, CATEGORIES } from '@/lib/sounds';
import { useStore } from '@/store/use-store';
import clsx from 'clsx';

export default function SoundsPage() {
  const { searchQuery, categoryFilter, setCategoryFilter, activeSounds } = useStore();

  const filtered = useMemo(() => {
    let items = SOUND_CATALOG;
    if (categoryFilter) items = items.filter(s => s.category === categoryFilter);
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      items = items.filter(s => s.name.toLowerCase().includes(q) || s.category.toLowerCase().includes(q));
    }
    return items;
  }, [searchQuery, categoryFilter]);

  const grouped = useMemo(() => {
    const map = new Map<string, typeof filtered>();
    CATEGORIES.forEach(c => {
      const sounds = filtered.filter(s => s.category === c.id);
      if (sounds.length > 0) map.set(c.id, sounds);
    });
    return map;
  }, [filtered]);

  const activeCount = Object.keys(activeSounds).length;

  return (
    <AppShell>
      <div className="p-4 md:p-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold mb-1">Sound Environment</h1>
          <p className="text-sm text-muted">
            {SOUND_CATALOG.length} procedural sounds · {activeCount} active
          </p>
        </div>

        {/* Search + Category filter */}
        <div className="mb-6 space-y-3">
          <SearchBar placeholder="Search 80 sounds..." />

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setCategoryFilter(null)}
              className={clsx(
                'category-pill px-3 py-1.5 rounded-full text-xs font-medium transition border',
                !categoryFilter
                  ? 'bg-accent/20 border-accent/40 text-accent-light'
                  : 'border-border text-muted hover:text-zinc-300 hover:border-border-light'
              )}
            >
              All ({SOUND_CATALOG.length})
            </button>
            {CATEGORIES.map(cat => {
              const count = SOUND_CATALOG.filter(s => s.category === cat.id).length;
              return (
                <button
                  key={cat.id}
                  onClick={() => setCategoryFilter(categoryFilter === cat.id ? null : cat.id)}
                  className={clsx(
                    'category-pill px-3 py-1.5 rounded-full text-xs font-medium transition border',
                    categoryFilter === cat.id
                      ? 'border-current bg-current/10'
                      : 'border-border text-muted hover:text-zinc-300 hover:border-border-light'
                  )}
                  style={categoryFilter === cat.id ? { color: cat.color } : undefined}
                >
                  <span className="inline-block w-1.5 h-1.5 rounded-full mr-1.5" style={{ backgroundColor: cat.color }} />
                  {cat.name} ({count})
                </button>
              );
            })}
          </div>
        </div>

        {/* Sound grid grouped by category */}
        {!categoryFilter ? (
          Array.from(grouped.entries()).map(([catId, sounds]) => {
            const cat = CATEGORIES.find(c => c.id === catId);
            return (
              <section key={catId} className="mb-8">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: cat?.color }} />
                  <h2 className="text-sm font-semibold uppercase tracking-wider" style={{ color: cat?.color }}>
                    {cat?.name}
                  </h2>
                  <span className="text-xs text-muted">({sounds.length})</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2">
                  {sounds.map(s => (
                    <SoundCard key={s.id} {...s} />
                  ))}
                </div>
              </section>
            );
          })
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2">
            {filtered.map(s => (
              <SoundCard key={s.id} {...s} />
            ))}
          </div>
        )}

        {filtered.length === 0 && (
          <div className="text-center py-20 text-muted">
            <p className="text-lg mb-1">No sounds found</p>
            <p className="text-sm">Try a different search term or category</p>
          </div>
        )}
      </div>
    </AppShell>
  );
}
