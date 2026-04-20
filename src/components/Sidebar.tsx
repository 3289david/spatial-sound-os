'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import clsx from 'clsx';
import {
  Waves, Music, Layers, Move3D, Clock, BarChart3, Heart, Timer, X, Menu, Sparkles
} from 'lucide-react';
import { useState } from 'react';

const NAV = [
  { href: '/', label: 'Sounds', icon: Waves },
  { href: '/music', label: 'Music', icon: Music },
  { href: '/ai', label: 'AI Lab', icon: Sparkles },
  { href: '/modes', label: 'Modes', icon: Layers },
  { href: '/spatial', label: 'Spatial', icon: Move3D },
  { href: '/automation', label: 'Automation', icon: Clock },
  { href: '/dashboard', label: 'Dashboard', icon: BarChart3 },
  { href: '/favorites', label: 'Favorites', icon: Heart },
  { href: '/timer', label: 'Timer', icon: Timer },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Mobile toggle */}
      <button
        onClick={() => setOpen(!open)}
        className="fixed top-3 left-3 z-50 p-2 rounded-lg glass md:hidden"
      >
        {open ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Sidebar */}
      <aside className={clsx(
        'fixed top-0 left-0 h-full w-[220px] glass-strong z-40 flex flex-col py-6 transition-transform duration-300',
        'md:translate-x-0',
        open ? 'translate-x-0' : '-translate-x-full'
      )}>
        {/* Logo */}
        <div className="px-5 mb-8">
          <h1 className="text-lg font-bold bg-gradient-to-r from-violet-400 to-purple-300 bg-clip-text text-transparent">
            Spatial Sound OS
          </h1>
          <p className="text-[11px] text-muted mt-0.5">Made by Rukkit.net</p>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 space-y-1">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || (href !== '/' && pathname.startsWith(href));
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setOpen(false)}
                className={clsx(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all',
                  active
                    ? 'bg-accent/15 text-accent-light font-medium'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-white/5'
                )}
              >
                <Icon size={18} className={active ? 'text-accent-light' : ''} />
                {label}
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="px-5 pt-4 border-t border-border">
          <p className="text-[10px] text-muted">80 Sounds · 9 Categories</p>
          <p className="text-[10px] text-muted">Music by FreeToUse</p>
        </div>
      </aside>

      {/* Mobile overlay */}
      {open && (
        <div
          className="fixed inset-0 bg-black/50 z-30 md:hidden"
          onClick={() => setOpen(false)}
        />
      )}
    </>
  );
}
