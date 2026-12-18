"use client"

import { EmptyStateCard } from "@/components/ui/empty-state-card"
import { useTheme } from "@/components/theme-context"
import { Dumbbell, Settings } from "lucide-react"
import { formatDayTitle, getWorkoutDayColor } from "@/lib/utils"

interface EmptyWorkoutStateProps {
  dayId: string
  dayName?: string
  onStart?: () => void
}

export function EmptyWorkoutState({ dayId, dayName, onStart }: EmptyWorkoutStateProps) {
  const { colorMode } = useTheme()
  const dayColor = getWorkoutDayColor(dayId, colorMode)
  const categoryTitle = formatDayTitle(dayId, dayName)

  return (
    <EmptyStateCard
      icon={Dumbbell}
      accentColor={dayColor}
      title={`Nothing in ${categoryTitle}`}
      description="Add exercises in Settings."
      actionLabel={onStart ? "Open Settings" : undefined}
      actionIcon={onStart ? <Settings className="h-3.5 w-3.5 text-zinc-400" /> : undefined}
      onAction={onStart}
    />
  )
}
