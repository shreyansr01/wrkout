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
      <span className="text-[10.5px] font-medium tracking-[0.02em] text-zinc-400 block text-center">
        {label}
      </span>
      <div className="flex h-9 items-center justify-between rounded-xl border border-zinc-800/85 bg-zinc-950/70 px-1.5">
        <span className="flex h-6 w-6 items-center justify-center rounded-lg text-zinc-400">
          <Minus className="h-3 w-3" />
        </span>
        <span className="text-sm font-bold text-zinc-100 tabular-nums">{value}</span>
        <span className="flex h-6 w-6 items-center justify-center rounded-lg text-zinc-400">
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
    description: "Set up routines, days, and exercises in Settings.",
    icon: Dumbbell,
    iconClass: "text-push-dark",
    barClass: "bg-push-dark",
    buttonClass: "bg-push-dark hover:brightness-110 active:scale-95 shadow-sm",
    buttonTextClass: "text-white font-semibold",
    content: (
      <div className="mx-auto w-full max-w-[295px] select-none text-left space-y-2.5">
        {/* Shared Filter Bar preview */}
        <div className="flex items-center gap-1.5">
          <div className="grid grid-cols-4 flex-1 h-8 bg-zinc-900/75 border border-zinc-800/80 p-[2px] rounded-xl gap-0.5 items-center">
            <span className="h-[26px] rounded-[8px] flex items-center justify-center gap-0.5 bg-zinc-800/85 border border-zinc-700/80 text-[10px] font-semibold text-push-dark leading-none">
              <span>Push</span>
              <span className="text-[9px] opacity-60 tabular-nums">3</span>
            </span>
            <span className="h-[26px] rounded-[8px] flex items-center justify-center text-[10px] font-semibold text-zinc-400 leading-none">
              Pull
            </span>
            <span className="h-[26px] rounded-[8px] flex items-center justify-center text-[10px] font-semibold text-zinc-400 leading-none">
              Legs
            </span>
            <span className="h-[26px] rounded-[8px] flex items-center justify-center text-[10px] font-semibold text-zinc-400 leading-none">
              Flex
            </span>
          </div>
          <div className="h-8 px-2 rounded-xl border border-zinc-800/80 bg-zinc-900/75 flex items-center gap-1 text-[10px] font-semibold text-zinc-200 flex-shrink-0">
            <span>PPL Split</span>
            <ChevronDown className="h-3 w-3 text-zinc-400" />
          </div>
        </div>

        {/* Flat exercises card */}
        <div className="surface-card overflow-hidden">
          <div className="divide-y divide-zinc-800/60">
            {["Incline Bench Press", "Overhead Press", "Lateral Raises"].map((name) => (
              <div key={name} className="flex items-center gap-2 px-3 py-2">
                <span className="h-1.5 w-1.5 rounded-full bg-zinc-600 flex-shrink-0" />
                <span className="text-[11.5px] font-medium text-zinc-200 truncate">{name}</span>
              </div>
            ))}
          </div>
          <div className="px-2.5 pb-2.5 pt-1.5">
            <div className="h-8 w-full rounded-xl bg-zinc-900/75 text-zinc-200 border border-zinc-800/90 shadow-[0_1px_0_0_rgba(255,255,255,0.04)_inset] font-semibold text-[11px] flex items-center justify-center gap-1">
              <Plus className="h-3 w-3 text-zinc-400" />
              <span>Add exercise</span>
            </div>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: "logging",
    title: "Log each set",
    description: "Track weight, reps, and sets in a tap.",
    icon: CheckCircle2,
    iconClass: "text-pull-dark",
    barClass: "bg-pull-dark",
    buttonClass: "bg-pull-dark hover:brightness-110 active:scale-95 shadow-sm",
    buttonTextClass: "text-zinc-950 font-semibold",
    content: (
      <div className="mx-auto w-full max-w-[300px] select-none text-left">
        <div className="surface-card overflow-hidden">
          <div className="flex items-center justify-between px-3 py-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-[6px]"
                style={{ backgroundColor: "hsl(var(--pull-dark))" }}
              >
                <Check className="h-3.5 w-3.5 stroke-[3.5px] text-zinc-950" />
              </span>
              <span className="text-xs font-semibold text-white tracking-tight truncate">
                Lat Pulldown
              </span>
            </div>
            <ChevronDown className="h-3.5 w-3.5 text-zinc-300 rotate-180 flex-shrink-0 ml-1.5" />
          </div>

          <div className="border-t border-zinc-800/65 bg-zinc-950/35 p-2.5 space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <MockStepper label="Weight (kg)" value="65" />
              <MockStepper label="Reps" value="10" />
            </div>

            <div className="grid grid-cols-2 gap-2 items-end">
              <MockStepper label="Sets" value="3" />
              <div className="h-9 w-full rounded-xl bg-[#225ed1] text-white border border-white/10 shadow-[0_1px_0_0_rgba(255,255,255,0.12)_inset,0_1px_2px_rgba(0,0,0,0.45)] font-semibold text-xs flex items-center justify-center gap-1.5">
                <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                <span>Done</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: "progress",
    title: "Watch your progress",
    description: "Compare today's volume against your last session.",
    icon: TrendingUp,
    iconClass: "text-leg-dark",
    barClass: "bg-leg-dark",
    buttonClass: "bg-leg-dark hover:brightness-110 active:scale-95 shadow-sm",
    buttonTextClass: "text-zinc-950 font-semibold",
    content: (
      <div className="mx-auto w-full max-w-[300px] space-y-2.5 select-none text-left">
        <div className="surface-card flex items-center gap-2.5 px-3 py-2 rounded-xl text-[11px] whitespace-nowrap">
          <div className="flex items-center gap-1 flex-shrink-0">
            <span className="font-semibold text-zinc-100 tabular-nums">1</span>
            <span className="text-zinc-400">Exercise</span>
          </div>
          <span className="h-3 w-px bg-zinc-800 flex-shrink-0" />
          <div className="flex items-center gap-1 flex-shrink-0">
            <span className="font-semibold text-zinc-100 tabular-nums">3</span>
            <span className="text-zinc-400">Sets</span>
          </div>
          <span className="h-3 w-px bg-zinc-800 flex-shrink-0" />
          <div className="flex items-center gap-1 flex-shrink-0">
            <span className="font-semibold text-zinc-100 tabular-nums">1,800</span>
            <span className="text-zinc-400">kg Volume</span>
          </div>
        </div>

        <div className="surface-card overflow-hidden">
          <div className="flex items-center justify-between gap-2 px-3 py-2">
            <h3 className="text-xs font-semibold text-zinc-100 tracking-tight truncate flex-1 min-w-0">
              Back Squat
            </h3>
            <span className="inline-flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full border border-emerald-900/55 bg-emerald-950/45 text-emerald-400">
              <ArrowUpRight className="h-3 w-3" strokeWidth={2.2} />
            </span>
          </div>

          <div className="grid grid-cols-3 py-2 px-3 border-t border-zinc-800/75 bg-zinc-950/35">
            <div className="flex flex-col items-center justify-center">
              <span className="text-[10px] font-medium text-zinc-400">Weight</span>
              <div className="flex items-baseline gap-0.5 mt-0.5">
                <span className="text-sm font-bold text-white tabular-nums">60</span>
                <span className="text-[10px] font-medium text-zinc-400">kg</span>
              </div>
            </div>
            <div className="flex flex-col items-center justify-center">
              <span className="text-[10px] font-medium text-zinc-400">Reps</span>
              <span className="text-sm font-bold text-white tabular-nums mt-0.5">10</span>
            </div>
            <div className="flex flex-col items-center justify-center">
              <span className="text-[10px] font-medium text-zinc-400">Sets</span>
              <span className="text-sm font-bold text-white tabular-nums mt-0.5">3</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="flex items-center gap-2 rounded-xl border border-zinc-800/80 bg-zinc-950/55 p-2 px-2.5 min-h-[42px]">
            <span className="inline-flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full border border-emerald-900/55 bg-emerald-950/45 text-emerald-400">
              <ArrowUpRight className="h-2.5 w-2.5" strokeWidth={2.4} />
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-[10px] font-semibold text-zinc-200 leading-tight">Higher volume</div>
              <div className="text-[9px] text-zinc-400 font-medium leading-tight mt-0.5">Weight or reps up</div>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-zinc-800/80 bg-zinc-950/55 p-2 px-2.5 min-h-[42px]">
            <span className="inline-flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full border border-red-900/50 bg-red-950/40 text-[#e04848]">
              <ArrowDownRight className="h-2.5 w-2.5" strokeWidth={2.4} />
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-[10px] font-semibold text-zinc-200 leading-tight">Lower volume</div>
              <div className="text-[9px] text-zinc-400 font-medium leading-tight mt-0.5">Weight or reps down</div>
            </div>
          </div>
        </div>
      </div>
    ),
  },
]
