'use client';

import AppShell from '@/components/AppShell';
import TimerComponent from '@/components/Timer';

export default function TimerPage() {
  return (
    <AppShell>
      <div className="p-4 md:p-6 max-w-4xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold mb-1">Focus Timer</h1>
          <p className="text-sm text-muted">Pomodoro, sleep timer, and custom timers</p>
        </div>
        <TimerComponent />
      </div>
    </AppShell>
  );
}
