import { useMemo } from "react"
import { getLocalDateYYYYMMDD, normalizeDaySlug } from "@/lib/utils"
import type { WorkoutLog, WorkoutDay } from "@/lib/types"

interface UseWorkoutLogicProps {
  workoutId: string
  dayId: string
  logs: WorkoutLog[]
  workoutDays: WorkoutDay[]
  today?: string
}

export function useWorkoutLogic({
  workoutId,
  dayId,
  logs,
  workoutDays,
  today: todayProp,
}: UseWorkoutLogicProps) {
  const today = todayProp || getLocalDateYYYYMMDD()

  const currentDay = useMemo(() => {
    const targetSlug = normalizeDaySlug(dayId)
    return workoutDays.find(
      (d) => d.workout_id === workoutId && normalizeDaySlug(d.day_id) === targetSlug
    )
  }, [workoutDays, workoutId, dayId])

  const completedLogs = useMemo(() => {
    const logsMap = new Map<string, WorkoutLog>()

    const todaysLogs = logs.filter(
      (log) =>
        log.workout_id === workoutId &&
        log.performed_at === today &&
        (currentDay ? log.workout_day_id === currentDay.id || log.workout_day_id === null : true)
    )

    todaysLogs.forEach((log) => {
      logsMap.set(log.exercise_name, log)
      if (log.exercise_id) {
        logsMap.set(log.exercise_id, log)
      }
    })

    return logsMap
  }, [logs, workoutId, today, currentDay])

  const completedExerciseNames = useMemo(() => {
    const set = new Set<string>()
    if (!currentDay?.exercises?.length) {
      completedLogs.forEach((log) => set.add(log.exercise_name))
      return set
    }
    for (const ex of currentDay.exercises) {
      if (
        completedLogs.has(ex.name) ||
        (ex.exercise_id && completedLogs.has(ex.exercise_id)) ||
        completedLogs.has(ex.id)
      ) {
        set.add(ex.name)
      }
    }
    return set
  }, [completedLogs, currentDay])

  const activeProgress = useMemo(() => {
    if (!currentDay?.exercises?.length) return 0
    const total = currentDay.exercises.length
    const completed = currentDay.exercises.filter((ex) => completedExerciseNames.has(ex.name)).length
    return Math.round((completed / total) * 100)
  }, [currentDay, completedExerciseNames])

  return {
    completedLogs,
    completedExerciseNames,
    activeProgress,
  }
}
