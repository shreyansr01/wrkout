import type { SupabaseClient } from '@supabase/supabase-js'
import { v4 as uuidv4 } from 'uuid'
import type { Database } from './database.types'
import type { Workout, WorkoutDay, WorkoutExercise, WorkoutLog } from './types'

type SupabaseClientLike = SupabaseClient<Database>

const DEFAULT_ROUTINE_EXERCISES = [
  // Push
  { name: "Incline Dumbbell Press", dayId: "push" },
  { name: "Bench Press", dayId: "push" },
  { name: "Shoulder Press", dayId: "push" },
  { name: "Lateral Raise", dayId: "push" },
  { name: "Triceps Pushdown", dayId: "push" },
  // Pull
  { name: "Lat Pulldown", dayId: "pull" },
  { name: "Barbell Row", dayId: "pull" },
  { name: "Face Pull", dayId: "pull" },
  { name: "Bicep Curl", dayId: "pull" },
  { name: "Hammer Curl", dayId: "pull" },
  // Legs
  { name: "Squat", dayId: "leg" },
  { name: "Romanian Deadlift", dayId: "leg" },
  { name: "Leg Press", dayId: "leg" },
  { name: "Leg Curl", dayId: "leg" },
  { name: "Calf Raise", dayId: "leg" },
  // Flex
  { name: "Core Plank", dayId: "flex" },
  { name: "Jumping Jacks", dayId: "flex" },
  { name: "Kettlebell Swings", dayId: "flex" },
  { name: "Russian Twists", dayId: "flex" },
  { name: "Burpees", dayId: "flex" },
] as const

export const DEFAULT_EXERCISE_SUGGESTIONS: string[] = [
  ...DEFAULT_ROUTINE_EXERCISES.map((ex) => ex.name),
  "Chest Fly",
  "Overhead Extension",
]

const WORKOUT_COLUMNS = 'id, user_id, name, created_at, updated_at'
const WORKOUT_DAY_COLUMNS = 'id, workout_id, day_id, name, exercises, created_at, updated_at'
const WORKOUT_LOG_COLUMNS =
  'id, user_id, workout_id, workout_day_id, exercise_id, exercise_name, weight, avg_reps, sets, volume, performed_at, created_at, updated_at'

export async function loadUserWorkouts(supabase: SupabaseClientLike, userId: string): Promise<Workout[]> {
  const { data, error } = await supabase
    .from('workouts')
    .select(WORKOUT_COLUMNS)
    .eq('user_id', userId)
    .order('created_at', { ascending: true })
  if (error) {
    console.error('Error loading workouts:', error)
    throw error
  }
  return (data || []).map((row) => ({
    id: row.id,
    user_id: row.user_id ?? userId,
    name: row.name,
    days: [],
    created_at: row.created_at,
    updated_at: row.updated_at,
  }))
}

export async function loadUserWorkoutDays(
  supabase: SupabaseClientLike,
  userId: string,
  prefetchedWorkoutIds?: string[],
): Promise<WorkoutDay[]> {
  let workoutIds = prefetchedWorkoutIds

  if (!workoutIds) {
    const { data: workouts, error: workoutsError } = await supabase
      .from('workouts')
      .select('id')
      .eq('user_id', userId)

    if (workoutsError) {
      console.error('Error loading workout ids:', workoutsError)
      throw workoutsError
    }
    workoutIds = (workouts || []).map((row) => row.id)
  }

  if (workoutIds.length === 0) return []

  const { data, error } = await supabase
    .from('workout_days')
    .select(WORKOUT_DAY_COLUMNS)
    .in('workout_id', workoutIds)

  if (error) {
    console.error('Error loading workout days:', error)
    throw error
  }
  return (data || []) as unknown as WorkoutDay[]
}

export async function deleteWorkout(
  supabase: SupabaseClientLike,
  workoutId: string,
  userId: string,
): Promise<void> {
  const { error } = await supabase
    .from('workouts')
    .delete()
    .eq('id', workoutId)
    .eq('user_id', userId)

  if (error) {
    console.error('Failed to delete workout:', error)
    throw error
  }
}

export async function loadWorkoutLogs(
  supabase: SupabaseClientLike,
  userId: string,
  limit: number = 100,
  offset: number = 0,
): Promise<WorkoutLog[]> {
  const { data, error } = await supabase
    .from('workout_logs')
    .select(WORKOUT_LOG_COLUMNS)
    .eq('user_id', userId)
    .order('performed_at', { ascending: false })
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1)

  if (error) {
    console.error('Error loading workout logs:', error)
    throw error
  }
  return (data || []) as unknown as WorkoutLog[]
}

export async function saveWorkoutLog(supabase: SupabaseClientLike, log: WorkoutLog, userId: string): Promise<void> {
  // Exclude generated `volume` column so re-saving/undoing DB-loaded logs never violates Postgres GENERATED ALWAYS
  const { volume: _volume, ...logWithoutVolume } = log

  const { error } = await supabase.from('workout_logs').upsert([
    {
      ...logWithoutVolume,
      user_id: userId,
      workout_day_id: log.workout_day_id ?? null,
      created_at: log.created_at,
      updated_at: log.updated_at,
    },
  ], {
    onConflict: 'user_id,exercise_id,performed_at,workout_day_id',
  })

  if (error) {
    console.error('Error saving workout log:', error)
    throw error
  }
}

export async function deleteWorkoutLogById(
  supabase: SupabaseClientLike,
  logId: string,
  userId: string,
): Promise<void> {
  const { error } = await supabase
    .from('workout_logs')
    .delete()
    .eq('id', logId)
    .eq('user_id', userId)

  if (error) {
    console.error('Error deleting workout log:', error)
    throw error
  }
}

export async function updateWorkoutDayExercises(
  supabase: SupabaseClientLike,
  workoutDayId: string,
  newExercises: WorkoutExercise[],
): Promise<void> {
  const { error } = await supabase
    .from('workout_days')
    .update({ exercises: newExercises, updated_at: new Date().toISOString() })
    .eq('id', workoutDayId)

  if (error) {
    console.error('Error updating workout day exercises:', error)
    throw error
  }
}

export async function loadUserExercises(
  supabase: SupabaseClientLike,
  userId: string,
): Promise<{ id: string; name: string }[]> {
  const { data, error } = await supabase
    .from('exercises')
    .select('id, name')
    .eq('user_id', userId)
    .order('name', { ascending: true })

  if (error) {
    console.error('Error loading exercises:', error)
    return []
  }

  return data || []
}

export async function createExercise(
  supabase: SupabaseClientLike,
  userId: string,
  name: string,
): Promise<string | null> {
  const trimmedName = name.trim()
  const { data, error } = await supabase
    .from('exercises')
    .upsert({
      user_id: userId,
      name: trimmedName,
      normalized_name: trimmedName.toLowerCase(),
    }, {
      onConflict: 'user_id,normalized_name',
    })
    .select('id')
    .single()

  if (error) {
    console.error('Error creating exercise:', error)
    throw error
  }

  return data?.id || null
}

export async function createDefaultRoutinesForWorkout(
  supabase: SupabaseClientLike,
  userId: string,
  workoutId: string,
): Promise<WorkoutDay[]> {
  const now = new Date().toISOString()
  const exercisesToInsert = DEFAULT_ROUTINE_EXERCISES.map((ex) => ({
    user_id: userId,
    name: ex.name,
    normalized_name: ex.name.trim().toLowerCase(),
    created_at: now,
    updated_at: now,
  }))

  const { data: insertedExercises, error: exError } = await supabase
    .from('exercises')
    .upsert(exercisesToInsert, { onConflict: 'user_id,normalized_name' })
    .select('id, name')

  if (exError) {
    console.error('Error upserting default exercises:', exError)
    throw exError
  }

  const findExId = (name: string): string | undefined =>
    insertedExercises?.find((e) => e.name.toLowerCase() === name.toLowerCase())?.id

  const dayMeta: Array<{ dayId: string; name: string }> = [
    { dayId: 'push', name: 'Push Day' },
    { dayId: 'pull', name: 'Pull Day' },
    { dayId: 'leg', name: 'Legs Day' },
    { dayId: 'flex', name: 'Flex Day' },
  ]

  const defaultDays: WorkoutDay[] = dayMeta.map(({ dayId, name }) => ({
    id: uuidv4(),
    workout_id: workoutId,
    day_id: dayId,
    name,
    exercises: DEFAULT_ROUTINE_EXERCISES
      .filter((ex) => ex.dayId === dayId)
      .map((ex) => ({
        id: uuidv4(),
        exercise_id: findExId(ex.name),
        name: ex.name,
      })),
    created_at: now,
    updated_at: now,
  }))

  const { error: daysError } = await supabase
    .from('workout_days')
    .insert(
      defaultDays.map((day) => ({
        id: day.id,
        workout_id: day.workout_id,
        day_id: day.day_id,
        name: day.name,
        exercises: day.exercises,
        created_at: day.created_at,
        updated_at: day.updated_at,
      })),
    )

  if (daysError) {
    console.error('Error inserting default workout days:', daysError)
    throw daysError
  }

  return defaultDays
}

export async function createWorkoutWithDefaults(
  supabase: SupabaseClientLike,
  userId: string,
  name: string,
): Promise<{ workout: Workout; days: WorkoutDay[] }> {
  const now = new Date().toISOString()
  const workoutId = uuidv4()
  const trimmedName = name.trim()

  const { error: workoutError } = await supabase.from('workouts').insert({
    id: workoutId,
    user_id: userId,
    name: trimmedName,
    created_at: now,
    updated_at: now,
  })

  if (workoutError) {
    console.error('Failed to create workout:', workoutError)
    throw workoutError
  }

  let days: WorkoutDay[]
  try {
    days = await createDefaultRoutinesForWorkout(supabase, userId, workoutId)
  } catch (error) {
    await supabase.from('workouts').delete().eq('id', workoutId).eq('user_id', userId)
    throw error
  }

  return {
    workout: {
      id: workoutId,
      user_id: userId,
      name: trimmedName,
      days,
      created_at: now,
      updated_at: now,
    },
    days,
  }
}
