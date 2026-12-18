import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"
import type { WorkoutDay } from "./types"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function getLocalDateYYYYMMDD(): string {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function formatDate(dateString: string): string {
  const date = new Date(dateString)
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date)
}

export function normalizeDaySlug(dayId: string): string {
  const normalized = dayId.trim().toLowerCase()
  if (normalized === 'push' || normalized === 'pushes') return 'push'
  if (normalized === 'pull' || normalized === 'pulls') return 'pull'
  if (normalized === 'leg' || normalized === 'legs') return 'leg'
  if (normalized === 'flex' || normalized === 'flexible' || normalized === 'custom') return 'flex'
  return normalized
}

const DAY_CATEGORY_ORDER: Record<string, number> = {
  push: 0,
  pull: 1,
  leg: 2,
  flex: 3,
}

export function sortWorkoutDays(days: WorkoutDay[]): WorkoutDay[] {
  return [...days].sort((a, b) => {
    const orderA = DAY_CATEGORY_ORDER[normalizeDaySlug(a.day_id)] ?? 99
    const orderB = DAY_CATEGORY_ORDER[normalizeDaySlug(b.day_id)] ?? 99
    if (orderA !== orderB) return orderA - orderB
    return a.name.localeCompare(b.name)
  })
}

export function getDisplayWorkoutDays(workoutDays: WorkoutDay[], workoutId: string): WorkoutDay[] {
  const existingDays = sortWorkoutDays(workoutDays.filter((d) => d.workout_id === workoutId))
  if (existingDays.length > 0) {
    return existingDays
  }

  // Fallback only if a routine has zero day rows in DB (uses empty id so writes never pass invalid UUIDs)
  const now = new Date().toISOString()
  return ['push', 'pull', 'leg', 'flex'].map((dayId) => ({
    id: '',
    workout_id: workoutId,
    day_id: dayId,
    name: formatDayTitle(dayId),
    exercises: [],
    created_at: now,
    updated_at: now,
  }))
}

export function formatDayTabLabel(dayId: string): string {
  const slug = normalizeDaySlug(dayId)
  if (slug === 'leg') return 'Legs'
  if (slug === 'flex') return 'Flex'
  if (slug === 'push') return 'Push'
  if (slug === 'pull') return 'Pull'
  const trimmed = dayId.trim()
  return trimmed ? trimmed.charAt(0).toUpperCase() + trimmed.slice(1) : 'Day'
}

export function formatDayTitle(dayId: string, dayName?: string): string {
  if (dayName && dayName.trim()) {
    const lower = dayName.toLowerCase()
    if (lower.includes('flex') || lower.includes('custom')) return 'Flex Day'
    return dayName
  }
  const slug = normalizeDaySlug(dayId)
  if (slug === 'leg') return 'Legs Day'
  if (slug === 'flex') return 'Flex Day'
  if (slug === 'push') return 'Push Day'
  if (slug === 'pull') return 'Pull Day'
  const trimmed = dayId.trim()
  return trimmed ? `${trimmed.charAt(0).toUpperCase() + trimmed.slice(1)} Day` : 'Workout Day'
}

export function getWorkoutDayColor(dayId: string, _colorMode?: string): string {
  switch (normalizeDaySlug(dayId)) {
    case "push":
      return "hsl(var(--push-dark))"
    case "pull":
      return "hsl(var(--pull-dark))"
    case "leg":
      return "hsl(var(--leg-dark))"
    case "flex":
    default:
      return "hsl(var(--flex-dark))"
  }
}
