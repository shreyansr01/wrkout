"use client"

import { RoutineSelector } from "@/components/dashboard/routine-selector"
import { useTheme } from "@/components/theme-context"
import type { Workout, WorkoutDay } from "@/lib/types"
import { cn, formatDayTabLabel, getWorkoutDayColor, normalizeDaySlug } from "@/lib/utils"

interface WorkoutFilterBarProps {
  days: WorkoutDay[]
  selectedDaySlug: string
  onSelectDay: (daySlug: string) => void
  workouts: Workout[]
  selectedWorkoutId: string
  onSelectWorkout: (workoutId: string) => void
  className?: string
}

const ACTIVE_DAY_PILL_CLASSES: Record<string, string> = {
  push: "bg-push-dark/[0.12] border-push-dark/[0.28]",
  pull: "bg-pull-dark/[0.12] border-pull-dark/[0.28]",
  leg: "bg-leg-dark/[0.12] border-leg-dark/[0.28]",
  flex: "bg-flex-dark/[0.12] border-flex-dark/[0.28]",
}

/** Shared day-tabs + routine-selector filter bar used on Train and Settings. */
export function WorkoutFilterBar({
  days,
  selectedDaySlug,
  onSelectDay,
  workouts,
  selectedWorkoutId,
  onSelectWorkout,
  className,
}: WorkoutFilterBarProps) {
  const { colorMode } = useTheme()

  return (
    <div className={cn("flex items-center gap-2", className)}>
      {days.length > 0 && (
        <div
          className="grid flex-1 min-w-0 h-[34px] min-h-[34px] bg-zinc-900/75 border border-zinc-800/80 backdrop-blur-xl p-[2px] rounded-xl gap-0.5 items-center overflow-hidden"
          style={{ gridTemplateColumns: `repeat(${days.length}, minmax(0, 1fr))` }}
          role="tablist"
          aria-label="Workout split days"
        >
          {days.map((day) => {
            const daySlug = normalizeDaySlug(day.day_id)
            const dayColor = getWorkoutDayColor(day.day_id, colorMode)
            const label = formatDayTabLabel(day.day_id)
            const isSelected = normalizeDaySlug(selectedDaySlug) === daySlug

            return (
              <button
                key={day.id || daySlug}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-label={`${label} day`}
                onClick={() => onSelectDay(daySlug)}
                className={cn(
                  "w-full min-w-0 h-[28px] rounded-[9px] flex items-center justify-center gap-1 px-1 sm:px-2 transition-all duration-150 ease-out select-none border cursor-pointer leading-none",
                  "text-[11px] font-semibold tracking-tight",
                  isSelected
                    ? (ACTIVE_DAY_PILL_CLASSES[daySlug] ?? ACTIVE_DAY_PILL_CLASSES.flex)
                    : "bg-transparent text-zinc-400 border-transparent hover:text-zinc-200 hover:bg-zinc-800/50"
                )}
                style={{
                  color: isSelected ? dayColor : undefined,
                }}
              >
                <span className="truncate leading-none">{label}</span>
              </button>
            )
          })}
        </div>
      )}

      <RoutineSelector
        workouts={workouts}
        selectedWorkoutId={selectedWorkoutId}
        onSelectWorkout={onSelectWorkout}
        align="right"
      />
    </div>
  )
}
