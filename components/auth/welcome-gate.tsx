'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Play } from 'lucide-react';

interface WelcomeGateProps {
  onStartDemo: () => void;
}

export function WelcomeGate({ onStartDemo }: WelcomeGateProps) {
  return (
    <div className="min-h-[100dvh] bg-background text-foreground flex flex-col items-center justify-center px-4 py-8 select-none">
      <div className="w-full max-w-[340px] space-y-6">
        <div className="text-center space-y-3">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl border border-zinc-800/90 bg-zinc-900/80 shadow-sm p-2">
            <Image
              src="/logo_1.0-transparent.png"
              alt="wrkout logo"
              width={40}
              height={40}
              className="w-full h-full object-contain translate-x-[1.5px]"
              priority
            />
          </div>

          <div className="space-y-1">
            <h1 className="text-[28px] font-bold tracking-[-0.03em] leading-tight text-white">
              wrkout
            </h1>
            <p className="text-[13px] text-zinc-400 leading-relaxed">
              Log sets. Track progressive overload.
            </p>
          </div>
        </div>

        <div className="surface-card p-4 space-y-2">
          <Link
            href="/auth/signin"
            className="btn-primary w-full h-10 rounded-xl"
          >
            Sign in
          </Link>

          <Link
            href="/auth/signup"
            className="btn-secondary w-full h-10 rounded-xl"
          >
            Create account
          </Link>

          <button
            type="button"
            onClick={onStartDemo}
            className="w-full h-9 rounded-xl text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40 text-xs font-medium transition-colors cursor-pointer flex items-center justify-center gap-1.5"
          >
            <Play className="h-3 w-3" aria-hidden="true" />
            <span>Try demo</span>
          </button>
        </div>

        <div className="text-center">
          <Link
            href="/privacy"
            className="inline-flex items-center justify-center px-3 py-2 text-xs text-zinc-500 hover:text-zinc-300 underline-offset-4 transition-colors hover:underline"
          >
            Privacy
          </Link>
        </div>
      </div>
    </div>
  );
}
