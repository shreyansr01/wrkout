'use client';

import { useState } from 'react';
import { useAuth } from '@/lib/auth';
import { WorkoutTracker } from '@/components/dashboard/workout-tracker';
import { WelcomeGate } from '@/components/auth/welcome-gate';

export default function Home() {
  const { user, isLoading } = useAuth();
  const [isDemoMode, setIsDemoMode] = useState(false);

  if (isLoading && !isDemoMode) {
    return (
      <main className="min-h-screen bg-background">
        <div className="max-w-[410px] mx-auto px-4 pt-5 md:pt-8" aria-label="Loading workspace">
          <div className="h-8 w-24 rounded-lg bg-zinc-900/80 animate-pulse mb-6 mt-2 sm:mt-4" />
          <div className="flex items-center gap-2 mb-4">
            <div className="h-[34px] flex-1 rounded-xl bg-zinc-900/60 border border-zinc-800/70 animate-pulse" />
            <div className="h-[34px] w-24 rounded-xl bg-zinc-900/60 border border-zinc-800/70 animate-pulse" />
          </div>
          <div className="rounded-2xl border border-zinc-800/70 bg-zinc-900/40 divide-y divide-zinc-800/60 overflow-hidden">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-14 px-4 flex items-center gap-3">
                <div className="h-5 w-5 rounded-[6px] bg-zinc-800/70 animate-pulse" />
                <div className="h-3.5 w-36 rounded bg-zinc-800/70 animate-pulse" />
              </div>
            ))}
          </div>
        </div>
      </main>
    );
  }

  if (!user && !isDemoMode) {
    return (
      <main className="min-h-screen bg-background">
        <WelcomeGate onStartDemo={() => setIsDemoMode(true)} />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background">
      <WorkoutTracker
        isDemoMode={!user && isDemoMode}
        onExitDemo={() => setIsDemoMode(false)}
      />
    </main>
  );
}
