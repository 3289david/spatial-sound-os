'use client';

import { useState, useEffect } from 'react';
import AppShell from '@/components/AppShell';
import MusicTrackCard from '@/components/MusicTrackCard';
import Waveform from '@/components/Waveform';
import { fetchTracks, searchTracks, fetchCategories, fetchCategoryTracks } from '@/lib/freetouse';
import type { FTUTrack, FTUCategory } from '@/lib/types';
import { Search, TrendingUp, Shuffle, Loader2 } from 'lucide-react';
import clsx from 'clsx';

export default function MusicPage() {
  const [tracks, setTracks] = useState<FTUTrack[]>([]);
  const [categories, setCategories] = useState<FTUCategory[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'trending' | 'random' | 'search'>('trending');
  const [selectedCat, setSelectedCat] = useState<string | null>(null);

  useEffect(() => {
    loadInitial();
  }, []);

  async function loadInitial() {
    setLoading(true);
    try {
      const [tracksRes, catsRes] = await Promise.all([
        fetchTracks({ limit: 30, order: 'plays', sort: 'desc' }),
        fetchCategories({ limit: 20 }),
      ]);
      setTracks(tracksRes.data || []);
      setCategories(catsRes.data || []);
    } catch (e) {
      console.error('Failed to load music:', e);
    }
    setLoading(false);
  }

  async function handleSearch() {
    if (!query.trim()) return;
    setLoading(true);
    setActiveTab('search');
    try {
      const res = await searchTracks(query, { limit: 30 });
      setTracks(res.data || []);
    } catch (e) {
      console.error('Search failed:', e);
    }
    setLoading(false);
  }

  async function loadTrending() {
    setLoading(true);
    setActiveTab('trending');
    setSelectedCat(null);
    try {
      const res = await fetchTracks({ limit: 30, order: 'plays', sort: 'desc' });
      setTracks(res.data || []);
    } catch (e) {
      console.error('Load failed:', e);
    }
    setLoading(false);
  }

  async function loadRandom() {
    setLoading(true);
    setActiveTab('random');
    setSelectedCat(null);
    try {
      const res = await fetchTracks({ limit: 30, order: 'random' });
      setTracks(res.data || []);
    } catch (e) {
      console.error('Load failed:', e);
    }
    setLoading(false);
  }

  async function loadCategory(catId: string) {
    setLoading(true);
    setSelectedCat(catId);
    try {
      const res = await fetchCategoryTracks(catId, { limit: 30 });
      setTracks(res.data || []);
    } catch (e) {
      console.error('Load category failed:', e);
    }
    setLoading(false);
  }

  return (
    <AppShell>
      <div className="p-4 md:p-6 max-w-5xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold mb-1">Music Library</h1>
          <p className="text-sm text-muted">Stream royalty-free music from FreeToUse · Mix with procedural sounds</p>
        </div>

        {/* Search */}
        <div className="relative mb-4">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            placeholder="Search music tracks..."
            className="w-full pl-10 pr-24 py-2.5 rounded-xl bg-bg-card border border-border text-sm text-zinc-200 placeholder-muted focus:outline-none focus:border-accent/50 transition"
          />
          <button
            onClick={handleSearch}
            className="absolute right-2 top-1/2 -translate-y-1/2 px-3 py-1 rounded-lg bg-accent text-sm text-white hover:bg-accent-light transition"
          >
            Search
          </button>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 mb-4">
          <button
            onClick={loadTrending}
            className={clsx(
              'flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition border',
              activeTab === 'trending' && !selectedCat
                ? 'bg-accent/20 border-accent/40 text-accent-light'
                : 'border-border text-muted hover:border-border-light'
            )}
          >
            <TrendingUp size={12} /> Trending
          </button>
          <button
            onClick={loadRandom}
            className={clsx(
              'flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition border',
              activeTab === 'random' && !selectedCat
                ? 'bg-accent/20 border-accent/40 text-accent-light'
                : 'border-border text-muted hover:border-border-light'
            )}
          >
            <Shuffle size={12} /> Discover
          </button>
          {categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => loadCategory(cat.id)}
              className={clsx(
                'px-3 py-1.5 rounded-full text-xs font-medium transition border',
                selectedCat === cat.id
                  ? 'bg-accent/20 border-accent/40 text-accent-light'
                  : 'border-border text-muted hover:border-border-light'
              )}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Track list */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 size={24} className="animate-spin text-accent" />
          </div>
        ) : tracks.length === 0 ? (
          <div className="text-center py-20 text-muted">
            <p className="text-lg mb-1">No tracks found</p>
            <p className="text-sm">Try a different search or category</p>
          </div>
        ) : (
          <div className="space-y-2">
            {tracks.map(track => (
              <div key={track.id}>
                <MusicTrackCard track={track} />
                {track.waveform && track.waveform.length > 0 && (
                  <div className="px-3 pb-1 -mt-1">
                    <Waveform track={track} />
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
