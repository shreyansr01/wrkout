import type { Workout, WorkoutDay, WorkoutLog } from "@/lib/types"

function getRelativeDateYYYYMMDD(offsetDays: number): string {
  const date = new Date()
  date.setDate(date.getDate() + offsetDays)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

export function createDemoData(): {
  workouts: Workout[]
  workoutDays: WorkoutDay[]
  logs: WorkoutLog[]
} {
  const now = new Date().toISOString()
  const yesterday = getRelativeDateYYYYMMDD(-1)
  const workoutId = "demo-workout-ppl"

  const workoutDays: WorkoutDay[] = [
    {
      id: "demo-day-push",
      workout_id: workoutId,
      day_id: "push",
      name: "Push Day",
      exercises: [
        { id: "demo-ex-1", exercise_id: "demo-ex-1", name: "Incline Bench Press" },
        { id: "demo-ex-2", exercise_id: "demo-ex-2", name: "Overhead Press" },
        { id: "demo-ex-3", exercise_id: "demo-ex-3", name: "Lateral Raises" },
        { id: "demo-ex-4", exercise_id: "demo-ex-4", name: "Tricep Pushdowns" },
      ],
      created_at: now,
      updated_at: now,
    },
    {
      id: "demo-day-pull",
      workout_id: workoutId,
      day_id: "pull",
      name: "Pull Day",
      exercises: [
        { id: "demo-ex-5", exercise_id: "demo-ex-5", name: "Pull Ups" },
        { id: "demo-ex-6", exercise_id: "demo-ex-6", name: "Barbell Row" },
        { id: "demo-ex-7", exercise_id: "demo-ex-7", name: "Face Pulls" },
      ],
      created_at: now,
      updated_at: now,
    },
    {
      id: "demo-day-leg",
      workout_id: workoutId,
      day_id: "leg",
      name: "Legs Day",
      exercises: [
        { id: "demo-ex-8", exercise_id: "demo-ex-8", name: "Back Squat" },
        { id: "demo-ex-9", exercise_id: "demo-ex-9", name: "Romanian Deadlift" },
        { id: "demo-ex-10", exercise_id: "demo-ex-10", name: "Standing Calf Raises" },
      ],
      created_at: now,
      updated_at: now,
    },
    {
      id: "demo-day-flex",
      workout_id: workoutId,
      day_id: "flex",
      name: "Flex Day",
      exercises: [
        { id: "demo-ex-11", exercise_id: "demo-ex-11", name: "Hanging Leg Raises" },
      ],
      created_at: now,
      updated_at: now,
    },
  ]

  const workouts: Workout[] = [
    {
      id: workoutId,
      user_id: "demo-user",
      name: "PPL Split",
      days: workoutDays,
      created_at: now,
      updated_at: now,
    },
  ]

  // Seed prior-session logs so logging today immediately shows progressive overload trends
  const logs: WorkoutLog[] = [
    {
      id: "demo-log-prev-1",
      user_id: "demo-user",
      workout_id: workoutId,
      workout_day_id: "demo-day-push",
      exercise_id: "demo-ex-1",
      exercise_name: "Incline Bench Press",
      weight: 55,
      avg_reps: 8,
      sets: 3,
      performed_at: yesterday,
      created_at: yesterday,
      updated_at: yesterday,
    },
    {
      id: "demo-log-prev-2",
      user_id: "demo-user",
      workout_id: workoutId,
      workout_day_id: "demo-day-pull",
      exercise_id: "demo-ex-5",
      exercise_name: "Pull Ups",
      weight: 0,
      avg_reps: 8,
      sets: 3,
      performed_at: yesterday,
      created_at: yesterday,
      updated_at: yesterday,
    },
  ]

  return { workouts, workoutDays, logs }
}
