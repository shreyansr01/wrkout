import { create } from "zustand"
import { persist } from "zustand/middleware"

export interface ExerciseValues {
  weight: number
  reps: number
  sets: number
}

interface ExerciseStore {
  lastUsedValues: Record<string, ExerciseValues>
  setLastUsedValues: (exerciseId: string, values: ExerciseValues) => void
  getLastUsedValues: (exerciseId: string) => ExerciseValues | null
}

export const useExerciseStore = create<ExerciseStore>()(
  persist(
    (set, get) => ({
      lastUsedValues: {},

      setLastUsedValues: (exerciseId, values) => {
        set((state) => ({
          lastUsedValues: {
            ...state.lastUsedValues,
            [exerciseId]: values,
          },
        }))
      },
      getLastUsedValues: (exerciseId) => {
        const state = get()
        return state.lastUsedValues[exerciseId] ?? null
      },
    }),
    {
      name: "exercise-values-storage",
    },
  ),
)
