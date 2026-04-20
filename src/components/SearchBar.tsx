'use client';

import { Search, X } from 'lucide-react';
import { useStore } from '@/store/use-store';

export default function SearchBar({ placeholder = 'Search sounds...' }: { placeholder?: string }) {
  const { searchQuery, setSearchQuery } = useStore();

  return (
    <div className="relative">
      <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
      <input
        type="text"
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        placeholder={placeholder}
        className="w-full pl-10 pr-8 py-2.5 rounded-xl bg-bg-card border border-border text-sm text-zinc-200 placeholder-muted focus:outline-none focus:border-accent/50 transition"
      />
      {searchQuery && (
        <button
          onClick={() => setSearchQuery('')}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-zinc-300"
        >
          <X size={14} />
        </button>
      )}
    </div>
  );
}
