'use client';

import { useState } from 'react';
import AppShell from '@/components/AppShell';
import ModeCard from '@/components/ModeCard';
import { useStore } from '@/store/use-store';
import { SOUND_CATALOG } from '@/lib/sounds';
import { Plus, X } from 'lucide-react';
import type { Mode, ModeLayer } from '@/lib/types';

export default function ModesPage() {
  const { modes, addCustomMode, activeSounds } = useStore();
  const [showCreator, setShowCreator] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');

  function createMode() {
    if (!newName.trim()) return;
    const layers: ModeLayer[] = Object.entries(activeSounds).map(([soundId, { volume, pan }]) => ({
      soundId, volume, pan,
    }));
    if (layers.length === 0) return;

    const mode: Mode = {
      id: `custom-${Date.now()}`,
      name: newName.trim(),
      description: newDesc.trim() || 'Custom mode',
      icon: 'layers',
      layers,
    };
    addCustomMode(mode);
    setNewName('');
    setNewDesc('');
    setShowCreator(false);
  }

  const defaultModes = modes.filter(m => m.isDefault);
  const customModes = modes.filter(m => !m.isDefault);

  return (
    <AppShell>
      <div className="p-4 md:p-6 max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold mb-1">Sound Modes</h1>
            <p className="text-sm text-muted">Preset and custom sound combinations</p>
          </div>
          <button
            onClick={() => setShowCreator(!showCreator)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-accent text-sm text-white hover:bg-accent-light transition"
          >
            {showCreator ? <X size={16} /> : <Plus size={16} />}
            {showCreator ? 'Cancel' : 'Create Mode'}
          </button>
        </div>

        {/* Mode creator */}
        {showCreator && (
          <div className="mb-6 p-4 rounded-xl border border-accent/30 bg-accent/5">
            <h3 className="text-sm font-semibold mb-3">Create from Active Sounds</h3>
            {Object.keys(activeSounds).length === 0 ? (
              <p className="text-sm text-muted">Activate some sounds first, then save them as a mode.</p>
            ) : (
              <div className="space-y-3">
                <div className="flex flex-wrap gap-1 mb-2">
                  {Object.keys(activeSounds).map(id => {
                    const s = SOUND_CATALOG.find(s => s.id === id);
                    return (
                      <span key={id} className="px-2 py-0.5 rounded-full bg-accent/20 text-xs text-accent-light">
                        {s?.name || id}
                      </span>
                    );
                  })}
                </div>
                <input
                  type="text"
                  value={newName}
                  onChange={e => setNewName(e.target.value)}
                  placeholder="Mode name..."
                  className="w-full px-3 py-2 rounded-lg bg-bg-card border border-border text-sm focus:outline-none focus:border-accent/50"
                />
                <input
                  type="text"
                  value={newDesc}
                  onChange={e => setNewDesc(e.target.value)}
                  placeholder="Description (optional)..."
                  className="w-full px-3 py-2 rounded-lg bg-bg-card border border-border text-sm focus:outline-none focus:border-accent/50"
                />
                <button
                  onClick={createMode}
                  disabled={!newName.trim()}
                  className="px-4 py-2 rounded-lg bg-accent text-sm text-white hover:bg-accent-light disabled:opacity-50 transition"
                >
                  Save Mode
                </button>
              </div>
            )}
          </div>
        )}

        {/* Default modes */}
        <section className="mb-8">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted mb-3">Default Modes</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {defaultModes.map(m => <ModeCard key={m.id} mode={m} />)}
          </div>
        </section>

        {/* Custom modes */}
        {customModes.length > 0 && (
          <section>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted mb-3">Custom Modes</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {customModes.map(m => <ModeCard key={m.id} mode={m} />)}
            </div>
          </section>
        )}
      </div>
    </AppShell>
  );
}
