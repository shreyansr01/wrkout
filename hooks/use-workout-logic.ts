
import { useMemo } from "react"
import { getLocalDateYYYYMMDD } from "@/lib/utils"

// Types needed for logic
import type { WorkoutLog, WorkoutDay } from "@/lib/types"

interface UseWorkoutLogicProps {
    workoutId: string
    dayId: string
    // Full list of logs for history checking
    logs: WorkoutLog[]
    // Current day's configuration
    workoutDays: WorkoutDay[]
    today?: string
}

export function useWorkoutLogic({ workoutId, dayId, logs, workoutDays, today: todayProp }: UseWorkoutLogicProps) {
    const today = todayProp || getLocalDateYYYYMMDD()

    // Memoize completed logs for the current session
    const completedLogs = useMemo(() => {
        const logsMap = new Map<string, WorkoutLog>()

        // Find the specific day config to link logs correctly
        const currentDay = workoutDays.find(d => d.day_id === dayId && d.workout_id === workoutId)

        const todaysLogs = logs.filter(log =>
            log.workout_id === workoutId &&
            log.performed_at === today &&
            (currentDay ? log.workout_day_id === currentDay.id : true)
        )

        todaysLogs.forEach(log => {
            logsMap.set(log.exercise_name, log)
        })

        return logsMap
    }, [logs, workoutId, dayId, today, workoutDays])

    const completedExerciseNames = useMemo(() => new Set(completedLogs.keys()), [completedLogs])

    // Calculate Progress
    const activeProgress = useMemo(() => {
        const day = workoutDays.find(d => d.day_id === dayId && d.workout_id === workoutId)
        if (!day || !day.exercises?.length) return 0

        const total = day.exercises.length
        const completed = day.exercises.filter(ex => completedExerciseNames.has(ex.name)).length
        return Math.round((completed / total) * 100)
    }, [workoutDays, dayId, workoutId, completedExerciseNames])


    return {
        completedLogs,
        completedExerciseNames,
        activeProgress,
    }
}
