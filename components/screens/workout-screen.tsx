"use client"

import { useState, useEffect, useMemo, useRef } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { DayExercises } from "@/components/dashboard/day-exercises"
import { EmptyWorkoutState } from "@/components/dashboard/empty-workout-state"
import { WorkoutFilterBar } from "@/components/dashboard/workout-filter-bar"
import { AddWorkoutDialog } from "@/components/settings/add-workout-dialog"
import { useTheme } from "@/components/theme-context"
import type { Workout, WorkoutLog, WorkoutDay } from "@/lib/types"
import {
  formatDayTitle,
  getLocalDateYYYYMMDD,
  getWorkoutDayColor,
  sortWorkoutDays,
} from "@/lib/utils"
import {
  saveLastWorkoutSection,
  loadLastWorkoutSection,
  saveSelectedWorkout,
  loadSelectedWorkout,
} from "@/lib/storage"
import { EmptyStateCard } from "@/components/ui/empty-state-card"
import { useWorkoutLogic } from "@/hooks/use-workout-logic"
import { CompletionModal } from "@/components/modals/completion-modal"
import { motion } from "framer-motion"
import { Plus, Dumbbell, AlertTriangle, RefreshCw } from "lucide-react"
import { v4 as uuidv4 } from 'uuid'
import { useAuth } from '@/lib/auth'
import { useToast } from "@/hooks/use-toast"
import { ToastAction } from "@/components/ui/toast"

interface WorkoutScreenProps {
  workouts: Workout[]
  workoutDays: WorkoutDay[]
  isLoading?: boolean
  loadError?: string | null
  onRetry?: () => void
  onAddWorkoutLog: (log: WorkoutLog) => void | Promise<void>
  logs: WorkoutLog[]
  onDeleteWorkoutLog: (logId: string) => Promise<boolean>
  onCreateWorkout: (name: string) => Promise<Workout | null>
  onNavigateToSettings?: (workoutId?: string, daySlug?: string) => void
}

const CONTAINER_VARIANTS = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.07, delayChildren: 0.02 },
  },
}

const ITEM_VARIANTS = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: [0.25, 1, 0.5, 1] },
  },
}

export function WorkoutScreen({
  workouts,
  workoutDays,
  isLoading = false,
  loadError = null,
  onRetry,
  onAddWorkoutLog,
  onCreateWorkout,
  logs,
  onDeleteWorkoutLog,
  onNavigateToSettings,
}: WorkoutScreenProps) {
  const [selectedWorkout, setSelectedWorkout] = useState("")
  const [selectedDay, setSelectedDay] = useState<string>("push")
  const [showCompletionModal, setShowCompletionModal] = useState(false)
  const [isAddWorkoutOpen, setIsAddWorkoutOpen] = useState(false)
  const [newWorkoutName, setNewWorkoutName] = useState("")
  const [today, setToday] = useState(getLocalDateYYYYMMDD)

  const { user } = useAuth()
  const { colorMode } = useTheme()
  const { toast } = useToast()

  const prevProgressRef = useRef<{ key: string; progress: number } | null>(null)

  const currentWorkoutDays = useMemo(
    () => workoutDays.filter((d) => d.workout_id === selectedWorkout),
    [workoutDays, selectedWorkout]
  )

  const handleDayChange = (val: string) => {
    setSelectedDay(val)
    saveLastWorkoutSection(val)
  }

  // Synthesize days so Push/Pull/Legs/Flex tabs are always available in consistent order
  const displayDays = useMemo(() => {
    const standardIds = ['push', 'pull', 'leg', 'flex']
    const dayMap = new Map(currentWorkoutDays.map((d) => [d.day_id.toLowerCase(), d]))
    const allIds = Array.from(new Set([...standardIds, ...currentWorkoutDays.map((d) => d.day_id.toLowerCase())]))

    const mapped = allIds.map((dayId) => {
      const existing = dayMap.get(dayId)
      if (existing) return existing
      const now = new Date().toISOString()
      return {
        id: `${selectedWorkout || 'temp'}-${dayId}`,
        workout_id: selectedWorkout,
        day_id: dayId,
        name: formatDayTitle(dayId),
        exercises: [],
        created_at: now,
        updated_at: now,
      } as WorkoutDay
    })

    return sortWorkoutDays(mapped)
  }, [currentWorkoutDays, selectedWorkout])

  // Restore last selected workout and day once workouts arrive
  useEffect(() => {
    if (workouts.length > 0 && !selectedWorkout) {
      const savedDay = loadLastWorkoutSection()
      if (savedDay) setSelectedDay(savedDay)

      const savedWorkout = loadSelectedWorkout()
      if (savedWorkout && workouts.some((w) => w.id === savedWorkout)) {
        setSelectedWorkout(savedWorkout)
      } else {
        setSelectedWorkout(workouts[0].id)
      }
    } else if (selectedWorkout && workouts.length > 0 && !workouts.some((w) => w.id === selectedWorkout)) {
      setSelectedWorkout(workouts[0].id)
    }
  }, [workouts, selectedWorkout])

  // Refresh local date when app returns to foreground or passes midnight
  useEffect(() => {
    const checkDateChange = () => {
      if (document.visibilityState === 'visible') {
        const currentDate = getLocalDateYYYYMMDD()
        if (currentDate !== today) setToday(currentDate)
      }
    }

    const interval = setInterval(() => {
      const currentDate = getLocalDateYYYYMMDD()
      if (currentDate !== today) setToday(currentDate)
    }, 60000)

    window.addEventListener('visibilitychange', checkDateChange)
    window.addEventListener('focus', checkDateChange)

    return () => {
      window.removeEventListener('visibilitychange', checkDateChange)
      window.removeEventListener('focus', checkDateChange)
      clearInterval(interval)
    }
  }, [today])

  const { completedLogs, completedExerciseNames, activeProgress } = useWorkoutLogic({
    workoutId: selectedWorkout,
    dayId: selectedDay,
    logs,
    workoutDays,
    today,
  })

  const activeDisplayDay = useMemo(
    () => displayDays.find((d) => d.day_id === selectedDay) || displayDays[0],
    [displayDays, selectedDay]
  )

  const activeCompletedCount = useMemo(() => {
    if (!activeDisplayDay?.exercises?.length) return 0
    return activeDisplayDay.exercises.filter((ex) => completedExerciseNames.has(ex.name)).length
  }, [activeDisplayDay, completedExerciseNames])

  useEffect(() => {
    if (!selectedWorkout) return
    const sessionKey = `${selectedWorkout}:${selectedDay}:${today}`
    const prev = prevProgressRef.current

    if (prev && prev.key === sessionKey && prev.progress < 100 && activeProgress === 100) {
      setShowCompletionModal(true)
    }

    prevProgressRef.current = { key: sessionKey, progress: activeProgress }
  }, [activeProgress, selectedWorkout, selectedDay, today])

  const handleToggleExercise = async (exerciseName: string, isCompleted: boolean) => {
    if (!isCompleted) {
      const log = completedLogs.get(exerciseName)
      if (!log) return

      const deleted = await onDeleteWorkoutLog(log.id)
      if (!deleted) return

      toast({
        variant: "destructive",
        title: "Removed log",
        description: exerciseName,
        action: (
          <ToastAction
            altText="Undo remove log"
            onClick={() => onAddWorkoutLog(log)}
          >
            Undo
          </ToastAction>
        ),
        duration: 4000,
      })
      return
    }

    if (completedLogs.has(exerciseName) || !user?.id) return

    const activeDay = currentWorkoutDays.find((d) => d.day_id === selectedDay)
    const exercise = activeDay?.exercises.find((e) => e.name === exerciseName)
    const exerciseId = exercise?.exercise_id || exercise?.id
    if (!exerciseId) return

    const now = new Date().toISOString()
    await onAddWorkoutLog({
      id: uuidv4(),
      user_id: user.id,
      workout_id: selectedWorkout,
      workout_day_id: activeDay?.id ?? null,
      exercise_id: exerciseId,
      exercise_name: exerciseName,
      weight: 0,
      avg_reps: 0,
      sets: 0,
      performed_at: today,
      created_at: now,
      updated_at: now,
    })
  }

  const handleCreateRoutine = async () => {
    if (!newWorkoutName.trim()) return
    try {
      const created = await onCreateWorkout(newWorkoutName)
      if (created) {
        setSelectedWorkout(created.id)
        saveSelectedWorkout(created.id)
      }
      setNewWorkoutName("")
      setIsAddWorkoutOpen(false)
    } catch (error) {
      console.error("Error creating workout with default days:", error)
      toast({
        variant: "error",
        title: "Couldn't create routine",
        description: "Check your connection and try again.",
      })
    }
  }

  if (isLoading) {
    return (
      <Card className="border-0 shadow-none bg-transparent max-w-[410px] mx-auto w-full workout-selector">
        <CardContent className="p-0 pb-2">
          <div className="flex flex-col mb-5 pt-2 sm:pt-4">
            <h1 className="page-title">Train</h1>
          </div>
          <div className="flex items-center gap-2 mb-4">
            <div className="h-[34px] flex-1 rounded-xl border border-zinc-800/70 bg-zinc-900/50 animate-pulse" />
            <div className="h-[34px] w-24 rounded-xl border border-zinc-800/70 bg-zinc-900/50 animate-pulse" />
          </div>
          <div className="rounded-2xl border border-zinc-800/70 bg-zinc-900/40 divide-y divide-zinc-800/60 overflow-hidden">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-14 px-4 flex items-center gap-3">
                <div className="h-5 w-5 rounded-[6px] bg-zinc-800/80 animate-pulse" />
                <div className="h-3.5 w-36 rounded bg-zinc-800/80 animate-pulse" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  if (loadError) {
    return (
      <Card className="border-0 shadow-none bg-transparent max-w-[410px] mx-auto w-full workout-selector">
        <CardContent className="p-0 pb-2">
          <div className="flex flex-col mb-5 pt-2 sm:pt-4">
            <h1 className="page-title">Train</h1>
          </div>
          <EmptyStateCard
            icon={AlertTriangle}
            variant="error"
            title="Couldn't load workouts"
            description="Check your connection and try again."
            actionLabel={onRetry ? "Retry" : undefined}
            actionIcon={onRetry ? <RefreshCw className="h-3.5 w-3.5 text-zinc-300" /> : undefined}
            onAction={onRetry}
          />
        </CardContent>
      </Card>
    )
  }

  if (workouts.length === 0) {
    return (
      <>
        <Card className="border-0 shadow-none bg-transparent max-w-[410px] mx-auto w-full workout-selector">
          <CardContent className="p-0 pb-2">
            <div className="flex items-center justify-between mb-5 pt-2 sm:pt-4">
              <h1 className="page-title">
                Train
              </h1>
            </div>

            <EmptyStateCard
              icon={Dumbbell}
              title="No routines yet"
              description="Add a split to start logging."
              actionLabel="Create routine"
              actionIcon={<Plus className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />}
              onAction={() => setIsAddWorkoutOpen(true)}
            />
          </CardContent>
        </Card>

        <AddWorkoutDialog
          open={isAddWorkoutOpen}
          onOpenChange={setIsAddWorkoutOpen}
          workoutName={newWorkoutName}
          onWorkoutNameChange={setNewWorkoutName}
          onAddWorkout={handleCreateRoutine}
        />
      </>
    )
  }

  return (
    <>
      <Card className="border-0 shadow-none bg-transparent max-w-[410px] mx-auto w-full workout-selector">
        <CardContent className="p-0 pb-2">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={CONTAINER_VARIANTS}
            className="w-full"
          >
            <motion.div variants={ITEM_VARIANTS} className="flex flex-col mb-5 pt-2 sm:pt-4">
              <h1 className="page-title">
                Train
              </h1>
              {activeDisplayDay && (
                <p className="text-xs text-zinc-400 font-medium mt-1.5 tracking-[0.01em] tabular-nums">
                  {formatDayTitle(activeDisplayDay.day_id, activeDisplayDay.name)}
                  {activeDisplayDay.exercises.length > 0 && (
                    <> ({activeCompletedCount} of {activeDisplayDay.exercises.length})</>
                  )}
                </p>
              )}
            </motion.div>

            <motion.div variants={ITEM_VARIANTS} className="mb-4">
              <WorkoutFilterBar
                days={displayDays}
                selectedDaySlug={selectedDay}
                onSelectDay={handleDayChange}
                workouts={workouts}
                selectedWorkoutId={selectedWorkout}
                onSelectWorkout={(workoutId) => {
                  setSelectedWorkout(workoutId)
                  saveSelectedWorkout(workoutId)
                }}
              />
            </motion.div>

            <motion.div variants={ITEM_VARIANTS}>
              {activeDisplayDay && activeDisplayDay.exercises.length > 0 ? (
                <DayExercises
                  key={activeDisplayDay.id}
                  exercises={activeDisplayDay.exercises}
                  dayId={activeDisplayDay.day_id}
                  workoutId={activeDisplayDay.workout_id}
                  logs={logs}
                  completedLogs={completedLogs}
                  completedExerciseNames={completedExerciseNames}
                  onLogWorkout={async (log) => {
                    await onAddWorkoutLog({ ...log, workout_day_id: activeDisplayDay.id })
                  }}
                  onToggleExercise={handleToggleExercise}
                  dayColor={getWorkoutDayColor(activeDisplayDay.day_id, colorMode)}
                />
              ) : activeDisplayDay ? (
                <EmptyWorkoutState
                  dayId={activeDisplayDay.day_id}
                  dayName={activeDisplayDay.name}
                  onStart={onNavigateToSettings ? () => onNavigateToSettings(selectedWorkout, activeDisplayDay.day_id) : undefined}
                />
              ) : null}
            </motion.div>
          </motion.div>
        </CardContent>
      </Card>

      <CompletionModal
        isOpen={showCompletionModal}
        onClose={() => setShowCompletionModal(false)}
        dayTitle={activeDisplayDay ? formatDayTitle(activeDisplayDay.day_id, activeDisplayDay.name) : undefined}
        exerciseCount={activeDisplayDay?.exercises.length}
        dayColor={getWorkoutDayColor(selectedDay, colorMode)}
      />
    </>
  )
}
