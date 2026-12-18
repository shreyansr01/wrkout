"use client"

import { useState, useEffect, useMemo } from "react"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"
import type { Exercise, WorkoutLog } from "@/lib/types"
import { ChevronDown } from "lucide-react"
import { AnimatedCheckbox } from "@/components/ui/animated-checkbox"
import { InlineWorkoutLogger } from "@/components/dashboard/inline-workout-logger"
import { EmptyWorkoutState } from "@/components/dashboard/empty-workout-state"
import { motion, AnimatePresence } from "framer-motion"
import { useHaptics } from "@/hooks/use-haptics"

interface DayExercisesProps {
  exercises: Exercise[]
  dayId: string
  workoutId: string
  logs: WorkoutLog[]
  completedLogs: Map<string, WorkoutLog>
  completedExerciseNames: Set<string>
  onLogWorkout: (log: WorkoutLog) => void | Promise<void>
  onToggleExercise: (exerciseName: string, isCompleted: boolean) => void
  dayColor: string
}

export function DayExercises({
  exercises,
  dayId,
  workoutId,
  logs,
  completedLogs,
  completedExerciseNames,
  onLogWorkout,
  onToggleExercise,
  dayColor,
}: DayExercisesProps) {
  const [expandedExerciseId, setExpandedExerciseId] = useState<string | null>(null)
  const { trigger: haptic } = useHaptics()

  // Index most recent valid historical log per exerciseId/name for pre-filling
  const recentLogByExercise = useMemo(() => {
    const map = new Map<string, WorkoutLog>()
    for (const log of logs) {
      if ((log.avg_reps ?? 0) <= 0 || (log.sets ?? 0) <= 0) continue
      const idKey = log.exercise_id
      if (idKey && !map.has(idKey)) map.set(idKey, log)
      const nameKey = log.exercise_name.toLowerCase()
      if (!map.has(nameKey)) map.set(nameKey, log)
    }
    return map
  }, [logs])

  // Smooth scroll when expanding on shorter viewports
  useEffect(() => {
    if (expandedExerciseId) {
      const timer = setTimeout(() => {
        const element = document.getElementById(`exercise-${expandedExerciseId}`)
        if (element) {
          element.scrollIntoView({ behavior: "smooth", block: "nearest" })
        }
      }, 120)
      return () => clearTimeout(timer)
    }
  }, [expandedExerciseId])

  const handleToggleExpand = (exerciseId: string) => {
    haptic("light")
    setExpandedExerciseId((prev) => (prev === exerciseId ? null : exerciseId))
  }

  const handleCheckboxToggle = (exercise: Exercise) => {
    const isCompleted = completedExerciseNames.has(exercise.name)

    if (!isCompleted) {
      haptic("light")
      setExpandedExerciseId(exercise.id)
    } else {
      haptic("light")
      onToggleExercise(exercise.name, false)
    }
  }

  return (
    <div className="w-full" style={{ overflowAnchor: "none" }}>
      {exercises.length > 0 ? (
        <div className="surface-card overflow-hidden">
          <div className="divide-y divide-zinc-800/65">
            {exercises.map((exercise) => {
              const completed = completedExerciseNames.has(exercise.name)
              const isExpanded = expandedExerciseId === exercise.id
              const existingLog = completedLogs.get(exercise.name)
              const recentLog =
                recentLogByExercise.get(exercise.exercise_id || exercise.id) ||
                recentLogByExercise.get(exercise.name.toLowerCase())

              return (
                <div
                  key={exercise.id}
                  id={`exercise-${exercise.id}`}
                  className={cn(
                    "transition-colors duration-150 overflow-hidden",
                    isExpanded
                      ? "bg-zinc-950/35"
                      : completed
                        ? "bg-zinc-950/25 hover:bg-zinc-950/40"
                        : "hover:bg-white/[0.025]"
                  )}
                >
                  <div
                    className="group relative py-3.5 px-3.5 sm:px-4 flex items-center gap-3 cursor-pointer select-none"
                    onClick={() => handleToggleExpand(exercise.id)}
                  >
                    <div onClick={(e) => e.stopPropagation()}>
                      <AnimatedCheckbox
                        checked={completed}
                        dayColor={dayColor}
                        className="mr-0.5 flex-shrink-0"
                        onClick={() => handleCheckboxToggle(exercise)}
                        aria-label={completed ? `Completed ${exercise.name}` : `Mark ${exercise.name} as completed`}
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <Label
                        className={cn(
                          "text-[14px] font-semibold block leading-snug cursor-pointer tracking-[-0.01em] transition-opacity duration-150",
                          isExpanded ? "text-white whitespace-normal" : "text-zinc-100 truncate",
                          completed && "exercise-label-checked opacity-45 font-medium text-zinc-400"
                        )}
                        title={exercise.name}
                      >
                        {exercise.name}
                      </Label>
                      {exercise.description && (
                        <p
                          className={cn(
                            "text-xs text-zinc-400/80 mt-0.5 leading-relaxed font-normal transition-opacity duration-150",
                            isExpanded ? "whitespace-normal" : "truncate",
                            completed && "opacity-45"
                          )}
                          title={exercise.description}
                        >
                          {exercise.description}
                        </p>
                      )}
                    </div>

                    <div className="flex-shrink-0 text-zinc-500 pl-1">
                      <ChevronDown
                        className={cn(
                          "h-4 w-4 transition-all duration-200",
                          isExpanded
                            ? "text-zinc-300 rotate-180"
                            : "text-zinc-500 group-hover:text-zinc-300"
                        )}
                        aria-hidden="true"
                      />
                    </div>
                  </div>

                  {/* Inline Logger - Single Smooth Collapse */}
                  <AnimatePresence initial={false}>
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{
                          height: { duration: 0.28, ease: [0.4, 0, 0.2, 1] },
                          opacity: { duration: 0.2, ease: "easeInOut" },
                        }}
                        style={{ overflowAnchor: "none" }}
                        className="overflow-hidden"
                      >
                        <div className="border-t border-zinc-800/65 bg-zinc-950/35 px-3.5 sm:px-4 pb-3 pt-1.5">
                          <InlineWorkoutLogger
                            exercise={exercise}
                            workoutId={workoutId}
                            existingLog={existingLog}
                            recentLog={recentLog}
                            onSave={(log) => {
                              onLogWorkout(log)
                              setExpandedExerciseId(null)
                            }}
                            onCancel={() => setExpandedExerciseId(null)}
                            dayColor={dayColor}
                          />
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )
            })}
          </div>
        </div>
      ) : (
        <EmptyWorkoutState dayId={dayId} />
      )}

      {/* Subtle mobile clearance above floating nav when expanded */}
      <motion.div
        initial={false}
        animate={{ height: expandedExerciseId ? "16vh" : 0 }}
        transition={{ duration: 0.28, ease: [0.4, 0, 0.2, 1] }}
        className="md:hidden overflow-hidden"
        aria-hidden="true"
      />
    </div>
  )
}
