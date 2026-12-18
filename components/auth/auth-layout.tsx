'use client';

import { ReactNode } from 'react';
import Link from 'next/link';
import Image from 'next/image';

interface AuthLayoutProps {
  children: ReactNode;
  title: string;
  subtitle: string;
  footerText: string;
  footerLink: string;
  footerLinkText: string;
}

export function AuthLayout({
  children,
  title,
  subtitle,
  footerText,
  footerLink,
  footerLinkText,
}: AuthLayoutProps) {
  return (
    <div className="min-h-[100dvh] bg-background text-foreground select-none flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-[380px]">
        <div className="space-y-5">
          <div className="text-center space-y-2.5">
            <Link
              href="/"
              className="inline-flex transition-transform active:scale-95 cursor-pointer"
              aria-label="Back to home"
            >
              <div className="relative mx-auto flex h-11 w-11 items-center justify-center rounded-2xl border border-zinc-800/90 bg-zinc-900/80 shadow-sm transition-colors duration-150 hover:border-zinc-700 hover:bg-zinc-800/60 p-2">
                <Image
                  src="/logo_1.0-transparent.png"
                  alt="wrkout logo"
                  width={40}
                  height={40}
                  className="w-full h-full object-contain translate-x-[1.5px]"
                  priority
                />
              </div>
            </Link>
            <div className="space-y-1">
              <h1 className="text-[22px] sm:text-2xl font-bold tracking-[-0.025em] text-white">
                {title}
              </h1>
              <p className="mx-auto max-w-sm text-xs sm:text-[13px] text-zinc-400 leading-relaxed">
                {subtitle}
              </p>
            </div>
          </div>

          <div className="surface-card p-5 sm:p-6">
            {children}
          </div>

          {footerText && footerLink && footerLinkText && (
            <p className="text-center text-xs text-zinc-400">
              {footerText}{' '}
              <Link
                href={footerLink}
                className="font-semibold text-zinc-200 hover:text-white underline-offset-4 transition-colors hover:underline"
              >
                {footerLinkText}
              </Link>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
