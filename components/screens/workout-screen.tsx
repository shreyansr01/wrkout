"use client"

import { useState, useEffect, useMemo, useRef } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent } from "@/components/ui/card"
import { DayExercises } from "@/components/dashboard/day-exercises"
import { EmptyWorkoutState } from "@/components/dashboard/empty-workout-state"
import { RoutineSelector } from "@/components/dashboard/routine-selector"
import { AddWorkoutDialog } from "@/components/settings/add-workout-dialog"
import { useTheme } from "@/components/theme-context"
import type { Workout, WorkoutLog, WorkoutDay } from "@/lib/types"
import {
  cn,
  formatDayTabLabel,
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
import { Button } from "@/components/ui/button"
import { useWorkoutLogic } from "@/hooks/use-workout-logic"
import { CompletionModal } from "@/components/modals/completion-modal"
import { motion } from "framer-motion"
import { Plus, Dumbbell } from "lucide-react"
import { v4 as uuidv4 } from 'uuid'
import { useAuth } from '@/lib/auth'
import { useToast } from "@/hooks/use-toast"
import { ToastAction } from "@/components/ui/toast"

interface WorkoutScreenProps {
  workouts: Workout[]
  workoutDays: WorkoutDay[]
  onAddWorkoutLog: (log: WorkoutLog) => void | Promise<void>
  logs: WorkoutLog[]
  onDeleteWorkoutLog: (logId: string) => void | Promise<void>
  onCreateWorkout: (name: string) => Promise<Workout | null>
  onNavigateToSettings?: () => void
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

  const hasCelebratedRef = useRef(false)
  const isInitialMountRef = useRef(true)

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
  })

  useEffect(() => {
    if (!selectedWorkout) return

    if (activeProgress === 100) {
      if (!isInitialMountRef.current && !hasCelebratedRef.current) {
        setShowCompletionModal(true)
        hasCelebratedRef.current = true
      }
    } else {
      hasCelebratedRef.current = false
    }

    if (isInitialMountRef.current) {
      isInitialMountRef.current = false
    }
  }, [activeProgress, selectedWorkout])

  const handleToggleExercise = async (exerciseName: string, isCompleted: boolean) => {
    if (!isCompleted) {
      const log = completedLogs.get(exerciseName)
      if (!log) return

      await onDeleteWorkoutLog(log.id)

      toast({
        variant: "destructive",
        title: "Log deleted",
        description: `${exerciseName} unchecked`,
        action: (
          <ToastAction
            altText="Undo delete log"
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
        variant: "destructive",
        title: "Error",
        description: "Failed to create routine.",
      })
    }
  }

  if (workouts.length === 0) {
    return (
      <>
        <Card className="border-0 shadow-none bg-transparent max-w-[410px] mx-auto w-full workout-selector">
          <CardContent className="px-3 sm:px-4 pt-0 pb-2">
            <div className="flex items-center justify-between mb-5 pt-2 sm:pt-4">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight">
                Train
              </h1>
            </div>

            <div className="flex flex-col items-center justify-center min-h-[300px] p-8 text-center rounded-2xl border border-zinc-800/80 bg-zinc-900/40 backdrop-blur-md w-full select-none">
              <div className="w-12 h-12 rounded-2xl border border-zinc-800/90 bg-zinc-900/80 flex items-center justify-center mb-3.5 shadow-sm text-zinc-400">
                <Dumbbell className="h-5 w-5 text-zinc-400" strokeWidth={1.8} />
              </div>
              <h3 className="text-base font-bold text-zinc-100 mb-1 tracking-tight">No Workout Routines</h3>
              <p className="text-zinc-400 text-xs max-w-xs mb-4 leading-relaxed font-medium">
                Create a routine to start tracking your workouts.
              </p>
              <Button
                onClick={() => setIsAddWorkoutOpen(true)}
                className="h-8 px-3.5 rounded-xl text-xs font-semibold bg-zinc-800/90 hover:bg-zinc-700 text-zinc-100 border border-zinc-700/70 shadow-sm transition-all flex items-center gap-1.5 active:scale-95 cursor-pointer"
                aria-label="Create routine"
              >
                <Plus className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
                <span>Create Routine</span>
              </Button>
            </div>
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
        <CardContent className="px-3 sm:px-4 pt-0 pb-2">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={CONTAINER_VARIANTS}
            className="w-full"
          >
            <Tabs value={selectedDay} onValueChange={handleDayChange} className="w-full">
              <motion.div variants={ITEM_VARIANTS} className="flex flex-col mb-5 pt-2 sm:pt-4">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight">
                  Train
                </h1>
              </motion.div>

              <motion.div variants={ITEM_VARIANTS} className="flex items-center gap-2 mb-4">
                <TabsList className="grid grid-cols-4 flex-1 min-w-0 h-[34px] min-h-[34px] bg-zinc-900/70 border border-zinc-800/70 backdrop-blur-xl p-[2px] rounded-xl gap-0.5 items-center overflow-hidden">
                  {displayDays.map((d) => {
                    const day = d.day_id
                    const dayColor = getWorkoutDayColor(day, colorMode)
                    const label = formatDayTabLabel(day)
                    const isSelected = selectedDay === day

                    return (
                      <TabsTrigger
                        key={day}
                        value={day}
                        className={cn(
                          'w-full min-w-0 h-[28px] rounded-[9px] flex items-center justify-center px-1 sm:px-2 transition-all duration-150 ease-out select-none border',
                          'text-[11px] font-semibold tracking-tight my-0',
                          isSelected
                            ? 'font-bold shadow-sm'
                            : 'bg-transparent text-zinc-400 border-transparent hover:text-zinc-200 hover:bg-white/[0.04]'
                        )}
                        style={{
                          color: isSelected ? dayColor : undefined,
                          backgroundColor: isSelected
                            ? `color-mix(in srgb, ${dayColor} 7%, #1a1a1e)`
                            : undefined,
                          borderColor: isSelected
                            ? `color-mix(in srgb, ${dayColor} 16%, #2c2c30)`
                            : 'transparent',
                        }}
                        aria-label={`${label} day`}
                      >
                        <span className="truncate">{label}</span>
                      </TabsTrigger>
                    )
                  })}
                </TabsList>

                <RoutineSelector
                  workouts={workouts}
                  selectedWorkoutId={selectedWorkout}
                  onSelectWorkout={(workoutId) => {
                    setSelectedWorkout(workoutId)
                    saveSelectedWorkout(workoutId)
                  }}
                />
              </motion.div>

              <motion.div variants={ITEM_VARIANTS}>
                {displayDays.map((day) => (
                  <TabsContent key={day.id} value={day.day_id} className="mt-0">
                    {day.exercises.length > 0 ? (
                      <DayExercises
                        key={day.id}
                        exercises={day.exercises}
                        dayId={day.day_id}
                        workoutId={day.workout_id}
                        completedExerciseNames={completedExerciseNames}
                        onLogWorkout={async (log) => {
                          await onAddWorkoutLog({ ...log, workout_day_id: day.id })
                        }}
                        onToggleExercise={handleToggleExercise}
                        dayColor={getWorkoutDayColor(day.day_id, colorMode)}
                      />
                    ) : (
                      <EmptyWorkoutState
                        dayId={day.day_id}
                        dayName={day.name}
                        onStart={onNavigateToSettings}
                      />
                    )}
                  </TabsContent>
                ))}
              </motion.div>
            </Tabs>
          </motion.div>
        </CardContent>
      </Card>

      <CompletionModal
        isOpen={showCompletionModal}
        onClose={() => setShowCompletionModal(false)}
      />
    </>
  )
}
