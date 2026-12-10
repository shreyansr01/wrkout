import React from "react"
import {
  ArrowDownRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Dumbbell,
  Minus,
  Plus,
  TrendingUp,
} from "lucide-react"
import type { LucideProps } from "lucide-react"

export interface OnboardingStep {
  id: string
  title: string
  description: string
  icon: React.ComponentType<LucideProps>
  iconClass: string
  barClass: string
  buttonClass: string
  buttonTextClass: string
  content: React.ReactNode
}

function MockStepper({ label, value }: { label: string; value: string }) {
  return (
    <div className="space-y-1">
      <span className="text-[10.5px] font-medium text-zinc-400 block text-center">
        {label}
      </span>
      <div className="flex h-9 items-center justify-between rounded-xl border border-white/[0.08] bg-black/40 px-1">
        <span className="flex h-6 w-6 items-center justify-center rounded-md text-zinc-400">
          <Minus className="h-3 w-3" />
        </span>
        <span className="text-sm font-bold text-pull-dark tabular-nums">{value}</span>
        <span className="flex h-6 w-6 items-center justify-center rounded-md text-zinc-400">
          <Plus className="h-3 w-3" />
        </span>
      </div>
    </div>
  )
}

export const ONBOARDING_STEPS: OnboardingStep[] = [
  {
    id: "split",
    title: "Build your split",
    description: "Organize your routines and split days in Settings.",
    icon: Dumbbell,
    iconClass: "text-push-dark",
    barClass: "bg-push-dark",
    buttonClass: "bg-push-dark hover:opacity-90 active:scale-95 shadow-sm",
    buttonTextClass: "text-white font-bold",
    content: (
      <div className="mx-auto w-full max-w-[285px] select-none text-left">
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/90 overflow-hidden shadow-sm">
          <div className="flex items-center justify-between p-3">
            <span className="text-[11.5px] font-bold text-zinc-100 tracking-tight">
              Routine 1
            </span>
            <ChevronDown className="h-3.5 w-3.5 text-zinc-400 rotate-180" />
          </div>

          <div className="border-t border-zinc-800/80 p-3 pt-2.5 space-y-1.5">
            {["Push Day", "Pull Day", "Legs Day", "Flex Day"].map((dayName) => (
              <div
                key={dayName}
                className="flex items-center justify-between py-1.5 px-2.5 rounded-[9px] border border-zinc-700/60 bg-zinc-800/70"
              >
                <span className="text-[11px] font-semibold text-zinc-100">{dayName}</span>
                <ChevronDown className="h-3 w-3 text-zinc-400" />
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
  },
  {
    id: "logging",
    title: "Log the set",
    description: "Record your weight, reps, and sets in seconds.",
    icon: CheckCircle2,
    iconClass: "text-pull-dark",
    barClass: "bg-pull-dark",
    buttonClass: "bg-pull-dark hover:opacity-90 active:scale-95 shadow-sm",
    buttonTextClass: "text-zinc-950 font-bold",
    content: (
      <div className="mx-auto w-full max-w-[305px] select-none text-left">
        <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/70 backdrop-blur-xl overflow-hidden shadow-sm">
          <div className="flex items-center justify-between px-3 py-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-[6px]"
                style={{ backgroundColor: "hsl(var(--pull-dark))" }}
              >
                <Check className="h-3.5 w-3.5 stroke-[3.5px] text-zinc-950" />
              </span>
              <span className="text-xs font-bold text-white tracking-tight truncate">
                Lat Pulldown
              </span>
            </div>
            <ChevronDown className="h-3.5 w-3.5 text-zinc-300 rotate-180 flex-shrink-0 ml-1.5" />
          </div>

          <div className="border-t border-zinc-800/60 bg-zinc-950/30 p-2.5 space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <MockStepper label="Weight (kg)" value="65" />
              <MockStepper label="Reps" value="10" />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <MockStepper label="Sets" value="3" />
              <div className="space-y-1">
                <span className="text-[10.5px] font-medium invisible block select-none" aria-hidden="true">
                  &nbsp;
                </span>
                <div
                  style={{
                    backgroundColor: "color-mix(in srgb, hsl(var(--pull-dark)) 18%, #18181b)",
                    borderColor: "color-mix(in srgb, hsl(var(--pull-dark)) 38%, #27272a)",
                    color: "hsl(var(--pull-dark))",
                  }}
                  className="flex h-9 w-full items-center justify-center gap-1.5 rounded-xl border font-bold text-xs shadow-sm cursor-pointer"
                >
                  <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                  <span className="font-bold text-xs tracking-wider">DONE</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: "progress",
    title: "Track progress",
    description: "Track volume and performance trends across workouts.",
    icon: TrendingUp,
    iconClass: "text-leg-dark",
    barClass: "bg-leg-dark",
    buttonClass: "bg-leg-dark hover:opacity-90 active:scale-95 shadow-sm",
    buttonTextClass: "text-white font-bold",
    content: (
      <div className="mx-auto w-full max-w-[305px] space-y-2.5 select-none text-left">
        <div className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-zinc-900/70 border border-zinc-800/90 text-xs select-none shadow-sm whitespace-nowrap">
          <div className="flex items-center gap-1.5 flex-shrink-0">
            <span className="font-bold text-white tracking-tight">1</span>
            <span className="text-zinc-400 font-medium">Exercise</span>
          </div>
          <span className="text-zinc-600 font-bold flex-shrink-0">•</span>
          <div className="flex items-center gap-1.5 flex-shrink-0">
            <span className="font-bold text-white tracking-tight">3</span>
            <span className="text-zinc-400 font-medium">Sets</span>
          </div>
          <span className="text-zinc-600 font-bold flex-shrink-0">•</span>
          <div className="flex items-center gap-1.5 flex-shrink-0">
            <span className="font-bold text-white tracking-tight">1,800</span>
            <span className="text-zinc-400 font-medium">
              <span className="sm:hidden">kg Vol</span>
              <span className="hidden sm:inline">kg Volume</span>
            </span>
          </div>
        </div>

        <div className="relative rounded-2xl bg-zinc-900/90 border border-zinc-800 overflow-hidden shadow-sm">
          <div className="flex items-center justify-between gap-2 px-3 py-2 min-h-5">
            <h3 className="text-xs font-bold text-zinc-100 tracking-tight truncate flex-1 min-w-0">
              Squat
            </h3>
            <span className="inline-flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 select-none">
              <ArrowUpRight className="h-3 w-3" strokeWidth={2.25} />
            </span>
          </div>

          <div className="grid grid-cols-3 py-2 px-3 border-t border-zinc-800/80 bg-zinc-950/20">
            <div className="flex flex-col items-center justify-center">
              <span className="text-[10px] font-medium text-zinc-400">Weight</span>
              <div className="flex items-baseline gap-0.5 mt-0.5">
                <span className="text-sm font-bold text-white tracking-tight">60</span>
                <span className="text-[10px] font-medium text-zinc-400">kg</span>
              </div>
            </div>
            <div className="flex flex-col items-center justify-center">
              <span className="text-[10px] font-medium text-zinc-400">Reps</span>
              <span className="text-sm font-bold text-white tracking-tight mt-0.5">10</span>
            </div>
            <div className="flex flex-col items-center justify-center">
              <span className="text-[10px] font-medium text-zinc-400">Sets</span>
              <span className="text-sm font-bold text-white tracking-tight mt-0.5">3</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="flex items-center gap-2 rounded-xl border border-zinc-800/80 bg-zinc-900/60 p-2 px-2.5 min-h-[42px]">
            <span className="inline-flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
              <ArrowUpRight className="h-2.5 w-2.5" strokeWidth={2.5} />
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-[10px] font-semibold text-zinc-200 leading-tight">Higher volume</div>
              <div className="text-[8.5px] text-zinc-400 font-medium leading-tight mt-0.5">Weight or reps up</div>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-zinc-800/80 bg-zinc-900/60 p-2 px-2.5 min-h-[42px]">
            <span className="inline-flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full border border-red-500/30 bg-red-500/10 text-red-400">
              <ArrowDownRight className="h-2.5 w-2.5" strokeWidth={2.5} />
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-[10px] font-semibold text-zinc-200 leading-tight">Lower volume</div>
              <div className="text-[8.5px] text-zinc-400 font-medium leading-tight mt-0.5">Weight or reps down</div>
            </div>
          </div>
        </div>
      </div>
    ),
  },
]
