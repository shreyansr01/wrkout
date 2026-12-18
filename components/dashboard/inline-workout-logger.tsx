"use client"

import { useState, useMemo } from "react"
import { Stepper } from "@/components/ui/stepper"
import type { Exercise, WorkoutLog } from "@/lib/types"
import { useExerciseStore } from "@/lib/exercise-store"
import { v4 as uuidv4 } from 'uuid'
import { Check } from "lucide-react"
import { useHaptics } from "@/hooks/use-haptics"
import { getLocalDateYYYYMMDD } from "@/lib/utils"
import { isBodyweightExerciseName } from "@/lib/bodyweight-utils"

interface InlineWorkoutLoggerProps {
    exercise: Exercise
    workoutId: string
    existingLog?: WorkoutLog
    recentLog?: WorkoutLog
    onSave: (log: WorkoutLog) => void
    onCancel: () => void
    dayColor: string
}

export function InlineWorkoutLogger({
    exercise,
    workoutId,
    existingLog,
    recentLog,
    onSave,
    onCancel,
    dayColor,
}: InlineWorkoutLoggerProps) {
    const { getLastUsedValues, setLastUsedValues } = useExerciseStore()
    const storeKey = exercise.id
    const { trigger: haptic } = useHaptics()

    const isBodyweightExercise = useMemo(() => {
        return isBodyweightExerciseName(exercise.name)
    }, [exercise.name])

    const initialValues = useMemo(() => {
        if (existingLog && existingLog.avg_reps > 0 && existingLog.sets > 0) {
            return {
                weight: Math.max(0, existingLog.weight),
                reps: existingLog.avg_reps,
                sets: existingLog.sets,
            }
        }
        const stored = getLastUsedValues(storeKey)
        if (stored) {
            return stored
        }
        if (recentLog && recentLog.avg_reps > 0 && recentLog.sets > 0) {
            return {
                weight: Math.max(0, recentLog.weight),
                reps: recentLog.avg_reps,
                sets: recentLog.sets,
            }
        }
        return {
            weight: isBodyweightExercise ? 0 : 20,
            reps: 8,
            sets: 3,
        }
    }, [existingLog, recentLog, getLastUsedValues, storeKey, isBodyweightExercise])

    const [weight, setWeight] = useState(initialValues.weight)
    const [reps, setReps] = useState(initialValues.reps)
    const [sets, setSets] = useState(initialValues.sets)
    const [isSaving, setIsSaving] = useState(false)

    const handleSave = () => {
        if (isSaving) return

        if (reps <= 0 || sets <= 0) {
            haptic("warning")
            onCancel()
            return
        }

        setIsSaving(true)
        haptic("medium")

        setLastUsedValues(storeKey, { weight, reps, sets })

        const log: WorkoutLog = {
            id: existingLog?.id || uuidv4(),
            user_id: "",
            workout_id: workoutId,
            workout_day_id: null,
            exercise_id: exercise.exercise_id || exercise.id,
            exercise_name: exercise.name,
            weight,
            avg_reps: reps,
            sets,
            performed_at: getLocalDateYYYYMMDD(),
            created_at: existingLog?.created_at || new Date().toISOString(),
            updated_at: new Date().toISOString(),
        }

        onSave(log)
    }

    return (
        <div className="pt-2 pb-1.5 space-y-2.5">
            {/* Top Row: Weight & Reps */}
            <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                <div className="space-y-1">
                    <span className="text-[11px] font-medium tracking-[0.02em] text-zinc-400 block text-center w-full">
                        Weight (kg)
                    </span>
                    <Stepper
                        value={weight}
                        onChange={setWeight}
                        min={0}
                        max={300}
                        step={2.5}
                        precision={1}
                        zeroLabel="BW"
                        decreaseLabel="Decrease weight"
                        increaseLabel="Increase weight"
                        className="w-full"
                        dayColor={dayColor}
                        size="default"
                    />
                </div>

                <div className="space-y-1">
                    <span className="text-[11px] font-medium tracking-[0.02em] text-zinc-400 block text-center w-full">
                        Reps
                    </span>
                    <Stepper
                        value={reps}
                        onChange={setReps}
                        min={1}
                        max={100}
                        decreaseLabel="Decrease reps"
                        increaseLabel="Increase reps"
                        className="w-full"
                        dayColor={dayColor}
                        size="default"
                    />
                </div>
            </div>

            {/* Bottom Row: Sets & Done Button */}
            <div className="grid grid-cols-2 gap-2.5 sm:gap-3 items-end">
                <div className="space-y-1">
                    <span className="text-[11px] font-medium tracking-[0.02em] text-zinc-400 block text-center w-full">
                        Sets
                    </span>
                    <Stepper
                        value={sets}
                        onChange={setSets}
                        min={1}
                        max={20}
                        decreaseLabel="Decrease sets"
                        increaseLabel="Increase sets"
                        className="w-full"
                        dayColor={dayColor}
                        size="default"
                    />
                </div>

                <button
                    type="button"
                    onClick={handleSave}
                    disabled={isSaving}
                    className="btn-primary h-10 w-full rounded-xl gap-1.5 disabled:opacity-40"
                >
                    {isSaving ? (
                        <span
                            className="h-4 w-4 rounded-full border-2 border-zinc-300/30 animate-spin"
                            style={{ borderTopColor: '#f4f4f5' }}
                        />
                    ) : (
                        <>
                            <Check className="h-3.5 w-3.5 stroke-[2.5] text-zinc-200" aria-hidden="true" />
                            <span>{existingLog ? "Update" : "Done"}</span>
                        </>
                    )}
                </button>
            </div>
        </div>
    )
}
