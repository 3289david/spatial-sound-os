'use client';

import Sidebar from '@/components/Sidebar';
import PlayerBar from '@/components/PlayerBar';

export default function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <Sidebar />
      <main className="md:ml-[220px] pb-20 min-h-screen">
        <div className="page-enter">
          {children}
        </div>
      </main>
      <PlayerBar />
    </div>
  );
}
