"use client"

import Link from "next/link"
import { ArrowLeft, Lock, Database, EyeOff, SlidersHorizontal } from "lucide-react"

const PRIVACY_ITEMS = [
  {
    icon: Lock,
    title: "Encrypted passwords",
    description: "Passwords are hashed at sign-up and never stored in plain text.",
  },
  {
    icon: Database,
    title: "Synced workout data",
    description: "Routines, exercises, and logs are saved only to sync across your devices.",
  },
  {
    icon: EyeOff,
    title: "No tracking or sharing",
    description: "Zero ads, analytics trackers, or third-party data sharing.",
  },
  {
    icon: SlidersHorizontal,
    title: "Full control",
    description: "Edit or delete your routines and workout logs anytime.",
  },
]

export default function PrivacyPage() {
  return (
    <main className="min-h-[100dvh] bg-background text-foreground flex flex-col items-center justify-center px-4 py-8 select-none">
      <div className="w-full max-w-[410px] space-y-5">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 py-1.5 pr-2 text-xs font-medium text-zinc-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back</span>
        </Link>

        <div className="space-y-1">
          <h1 className="page-title">Privacy</h1>
          <p className="text-[13px] text-zinc-400 leading-relaxed">
            What we store and how it stays yours.
          </p>
        </div>

        <div className="surface-card overflow-hidden divide-y divide-zinc-800/70">
          {PRIVACY_ITEMS.map((item) => {
            const Icon = item.icon
            return (
              <div key={item.title} className="flex items-start gap-3.5 px-4 py-3.5">
                <div className="h-8 w-8 rounded-lg flex items-center justify-center border border-zinc-800 bg-zinc-950/60 text-zinc-400 flex-shrink-0 mt-0.5">
                  <Icon className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
                </div>
                <div className="space-y-0.5 min-w-0">
                  <h2 className="text-[13px] font-semibold text-zinc-100 leading-snug">
                    {item.title}
                  </h2>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </main>
  )
}
