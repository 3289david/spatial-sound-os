'use client';

import AppShell from '@/components/AppShell';
import SoundCard from '@/components/SoundCard';
import { useStore } from '@/store/use-store';
import { SOUND_CATALOG } from '@/lib/sounds';
import { Heart } from 'lucide-react';

export default function FavoritesPage() {
  const { favorites } = useStore();

  const favSounds = SOUND_CATALOG.filter(s => favorites.includes(s.id));

  return (
    <AppShell>
      <div className="p-4 md:p-6 max-w-5xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold mb-1">Favorites</h1>
          <p className="text-sm text-muted">{favorites.length} saved items</p>
        </div>

        {favSounds.length === 0 ? (
          <div className="text-center py-20 text-muted">
            <Heart size={40} className="mx-auto mb-3 opacity-50" />
            <p className="text-lg mb-1">No favorites yet</p>
            <p className="text-sm">Heart sounds and tracks to save them here</p>
          </div>
        ) : (
          <>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted mb-3">Sounds</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2">
              {favSounds.map(s => <SoundCard key={s.id} {...s} />)}
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}
