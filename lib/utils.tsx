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

const DAY_CATEGORY_ORDER: Record<string, number> = {
  push: 0,
  pull: 1,
  leg: 2,
  legs: 2,
  flex: 3,
  flexible: 3,
  custom: 3,
}

export function sortWorkoutDays(days: WorkoutDay[]): WorkoutDay[] {
  return [...days].sort(
    (a, b) =>
      (DAY_CATEGORY_ORDER[a.day_id.toLowerCase()] ?? 99) -
      (DAY_CATEGORY_ORDER[b.day_id.toLowerCase()] ?? 99)
  )
}

export function formatDayTabLabel(dayId: string): string {
  const normalized = dayId.toLowerCase()
  if (normalized === 'leg' || normalized === 'legs') return 'Legs'
  if (normalized === 'flex' || normalized === 'flexible' || normalized === 'custom') return 'Flex'
  return dayId.charAt(0).toUpperCase() + dayId.slice(1)
}

export function formatDayTitle(dayId: string, dayName?: string): string {
  if (dayName && dayName.trim()) {
    const lower = dayName.toLowerCase()
    if (lower.includes('flex') || lower.includes('custom')) return 'Flex Day'
    return dayName
  }
  const normalized = dayId.toLowerCase()
  if (normalized === 'leg' || normalized === 'legs') return 'Legs Day'
  if (normalized === 'flex' || normalized === 'flexible' || normalized === 'custom') return 'Flex Day'
  return `${dayId.charAt(0).toUpperCase() + dayId.slice(1)} Day`
}

export function getWorkoutDayColor(dayId: string, _colorMode?: string): string {
  switch (dayId.toLowerCase()) {
    case "push":
    case "pushes":
      return "hsl(var(--push-dark))"
    case "pull":
    case "pulls":
      return "hsl(var(--pull-dark))"
    case "leg":
    case "legs":
      return "hsl(var(--leg-dark))"
    case "flex":
    case "flexible":
    case "fullbody":
    case "full body":
    case "cardio":
    case "custom":
    case "other":
    default:
      return "hsl(var(--flex-dark))"
  }
}
