'use client';

import AppShell from '@/components/AppShell';
import SpatialMixer from '@/components/SpatialMixer';

export default function SpatialPage() {
  return (
    <AppShell>
      <div className="p-4 md:p-6 max-w-5xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold mb-1">Spatial Audio</h1>
          <p className="text-sm text-muted">Position sounds in the stereo field for an immersive experience</p>
        </div>
        <SpatialMixer />
      </div>
    </AppShell>
  );
}
