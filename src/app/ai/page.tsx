'use client';

import { useState } from 'react';
import AppShell from '@/components/AppShell';
import { useStore } from '@/store/use-store';
import { SOUND_CATALOG } from '@/lib/sounds';
import { aiRecommendMix, aiGenerateScene, aiAutoMix, getAIImageUrl } from '@/lib/pollinations';
import { Sparkles, Wand2, Image as ImageIcon, Zap, Loader2, Play, RefreshCw } from 'lucide-react';
import clsx from 'clsx';

function getTimeOfDay(): string {
  const h = new Date().getHours();
  if (h < 6) return 'late night';
  if (h < 9) return 'early morning';
  if (h < 12) return 'morning';
  if (h < 14) return 'early afternoon';
  if (h < 17) return 'afternoon';
  if (h < 20) return 'evening';
  if (h < 23) return 'night';
  return 'late night';
}

export default function AIPage() {
  const { activeSounds, toggleSound, setSoundVolume } = useStore();
  const [mood, setMood] = useState('');
  const [loading, setLoading] = useState<string | null>(null);
  const [recommendation, setRecommendation] = useState<{
    mood: string;
    sounds: string[];
    description: string;
    color: string;
  } | null>(null);
  const [scene, setScene] = useState<{
    title: string;
    description: string;
    imageUrl: string;
  } | null>(null);
  const [autoMix, setAutoMix] = useState<{
    name: string;
    sounds: { id: string; volume: number }[];
  } | null>(null);

  const activeIds = Object.keys(activeSounds);

  async function handleRecommend() {
    setLoading('recommend');
    const rec = await aiRecommendMix({
      timeOfDay: getTimeOfDay(),
      currentSounds: activeIds,
      userMood: mood || undefined,
    });
    setRecommendation(rec);
    setLoading(null);
  }

  async function handleScene() {
    if (activeIds.length === 0) return;
    setLoading('scene');
    const s = await aiGenerateScene(activeIds);
    setScene({
      title: s.title,
      description: s.description,
      imageUrl: getAIImageUrl(s.imagePrompt),
    });
    setLoading(null);
  }

  async function handleAutoMix() {
    setLoading('automix');
    const mix = await aiAutoMix(getTimeOfDay(), mood || 'relaxed');
    setAutoMix(mix);
    setLoading(null);
  }

  function applyRecommendation() {
    if (!recommendation) return;
    recommendation.sounds.forEach(id => {
      const exists = SOUND_CATALOG.find(s => s.id === id);
      if (exists && !activeSounds[id]) {
        toggleSound(id);
      }
    });
  }

  function applyAutoMix() {
    if (!autoMix) return;
    // Stop all current sounds
    activeIds.forEach(id => toggleSound(id));
    // Apply new mix
    autoMix.sounds.forEach(({ id, volume }) => {
      const exists = SOUND_CATALOG.find(s => s.id === id);
      if (exists) {
        toggleSound(id);
        setTimeout(() => setSoundVolume(id, volume), 50);
      }
    });
  }

  return (
    <AppShell>
      <div className="p-4 md:p-6 max-w-5xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold mb-1 flex items-center gap-2">
            <Sparkles className="text-accent-light" size={24} />
            AI Sound Lab
          </h1>
          <p className="text-sm text-muted">
            Powered by Pollinations.ai — AI-generated recommendations, scenes, and auto-mixes
          </p>
        </div>

        {/* Mood input */}
        <div className="mb-6">
          <label className="text-sm text-muted block mb-2">How are you feeling? (optional)</label>
          <div className="flex gap-2">
            <input
              type="text"
              value={mood}
              onChange={e => setMood(e.target.value)}
              placeholder="e.g. stressed, creative, sleepy, focused..."
              className="flex-1 px-4 py-2.5 rounded-xl bg-bg-card border border-border text-sm text-zinc-200 placeholder-muted focus:outline-none focus:border-accent/50 transition"
            />
          </div>
          <div className="flex flex-wrap gap-2 mt-2">
            {['focused', 'relaxed', 'creative', 'sleepy', 'energetic', 'stressed', 'meditative'].map(m => (
              <button
                key={m}
                onClick={() => setMood(m)}
                className={clsx(
                  'px-3 py-1 rounded-full text-xs border transition',
                  mood === m ? 'border-accent/50 bg-accent/15 text-accent-light' : 'border-border text-muted hover:border-border-light'
                )}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        {/* Action cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <button
            onClick={handleRecommend}
            disabled={loading !== null}
            className="p-5 rounded-xl border border-border bg-bg-card hover:bg-bg-hover hover:border-accent/30 transition text-left group disabled:opacity-50"
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2.5 rounded-lg bg-violet-500/15 group-hover:bg-violet-500/25 transition">
                <Wand2 size={20} className="text-violet-400" />
              </div>
              <div>
                <p className="text-sm font-semibold">AI Recommend</p>
                <p className="text-xs text-muted">Get a personalized mix</p>
              </div>
            </div>
            {loading === 'recommend' && <Loader2 size={16} className="animate-spin text-accent" />}
          </button>

          <button
            onClick={handleScene}
            disabled={loading !== null || activeIds.length === 0}
            className="p-5 rounded-xl border border-border bg-bg-card hover:bg-bg-hover hover:border-accent/30 transition text-left group disabled:opacity-50"
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2.5 rounded-lg bg-blue-500/15 group-hover:bg-blue-500/25 transition">
                <ImageIcon size={20} className="text-blue-400" />
              </div>
              <div>
                <p className="text-sm font-semibold">AI Scene</p>
                <p className="text-xs text-muted">{activeIds.length > 0 ? 'Visualize your soundscape' : 'Play sounds first'}</p>
              </div>
            </div>
            {loading === 'scene' && <Loader2 size={16} className="animate-spin text-accent" />}
          </button>

          <button
            onClick={handleAutoMix}
            disabled={loading !== null}
            className="p-5 rounded-xl border border-border bg-bg-card hover:bg-bg-hover hover:border-accent/30 transition text-left group disabled:opacity-50"
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2.5 rounded-lg bg-green-500/15 group-hover:bg-green-500/25 transition">
                <Zap size={20} className="text-green-400" />
              </div>
              <div>
                <p className="text-sm font-semibold">AI Auto-Mix</p>
                <p className="text-xs text-muted">Let AI create a mix for you</p>
              </div>
            </div>
            {loading === 'automix' && <Loader2 size={16} className="animate-spin text-accent" />}
          </button>
        </div>

        {/* AI Recommendation result */}
        {recommendation && (
          <div className="mb-6 p-5 rounded-xl border border-border bg-bg-card">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="w-4 h-4 rounded-full" style={{ backgroundColor: recommendation.color }} />
                <h3 className="font-semibold">{recommendation.mood}</h3>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={applyRecommendation}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent text-sm text-white hover:bg-accent-light transition"
                >
                  <Play size={12} /> Apply
                </button>
                <button
                  onClick={handleRecommend}
                  className="p-1.5 rounded-lg hover:bg-white/10 transition"
                >
                  <RefreshCw size={14} className="text-muted" />
                </button>
              </div>
            </div>
            <p className="text-sm text-zinc-400 mb-3">{recommendation.description}</p>
            <div className="flex flex-wrap gap-2">
              {recommendation.sounds.map(id => {
                const sound = SOUND_CATALOG.find(s => s.id === id);
                return (
                  <span key={id} className="px-2.5 py-1 rounded-full bg-accent/15 text-xs text-accent-light">
                    {sound?.name || id}
                  </span>
                );
              })}
            </div>
          </div>
        )}

        {/* AI Scene result */}
        {scene && (
          <div className="mb-6 rounded-xl border border-border overflow-hidden">
            <div className="relative h-48 md:h-64 bg-zinc-900">
              <img
                src={scene.imageUrl}
                alt={scene.title}
                className="w-full h-full object-cover opacity-80"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-5">
                <h3 className="font-bold text-lg mb-1">{scene.title}</h3>
                <p className="text-sm text-zinc-300">{scene.description}</p>
              </div>
            </div>
            <div className="p-3 flex justify-end">
              <button
                onClick={handleScene}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-white/10 text-xs text-muted transition"
              >
                <RefreshCw size={12} /> Regenerate
              </button>
            </div>
          </div>
        )}

        {/* AI Auto-Mix result */}
        {autoMix && (
          <div className="mb-6 p-5 rounded-xl border border-border bg-bg-card">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold flex items-center gap-2">
                <Zap size={16} className="text-green-400" />
                {autoMix.name}
              </h3>
              <div className="flex gap-2">
                <button
                  onClick={applyAutoMix}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent text-sm text-white hover:bg-accent-light transition"
                >
                  <Play size={12} /> Apply Mix
                </button>
                <button
                  onClick={handleAutoMix}
                  className="p-1.5 rounded-lg hover:bg-white/10 transition"
                >
                  <RefreshCw size={14} className="text-muted" />
                </button>
              </div>
            </div>
            <div className="space-y-2">
              {autoMix.sounds.map(({ id, volume }) => {
                const sound = SOUND_CATALOG.find(s => s.id === id);
                return (
                  <div key={id} className="flex items-center gap-3">
                    <span className="text-sm text-zinc-300 w-32 truncate">{sound?.name || id}</span>
                    <div className="flex-1 h-2 rounded-full bg-zinc-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-green-500 to-green-400"
                        style={{ width: `${volume * 100}%` }}
                      />
                    </div>
                    <span className="text-xs text-muted w-10 text-right">{Math.round(volume * 100)}%</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
