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
  showCounts?: boolean
  className?: string
}

/** Shared day-tabs + routine-selector filter bar used on Train and Settings. */
export function WorkoutFilterBar({
  days,
  selectedDaySlug,
  onSelectDay,
  workouts,
  selectedWorkoutId,
  onSelectWorkout,
  showCounts = false,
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
                    ? "bg-zinc-800/85 border-zinc-700/80 shadow-sm"
                    : "bg-transparent text-zinc-400 border-transparent hover:text-zinc-200 hover:bg-white/[0.05]"
                )}
                style={{
                  color: isSelected ? dayColor : undefined,
                }}
              >
                <span className="truncate leading-none">{label}</span>
                {showCounts && day.exercises.length > 0 && (
                  <span
                    className="text-[10px] leading-none opacity-60 tabular-nums font-medium flex-shrink-0"
                    aria-label={`${day.exercises.length} exercises`}
                  >
                    {day.exercises.length}
                  </span>
                )}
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
