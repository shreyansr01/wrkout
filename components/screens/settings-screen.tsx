"use client"

import { useState, useEffect, useMemo } from "react"
import dynamic from 'next/dynamic'
import { AlertTriangle, Plus, RefreshCw, Trash2 } from "lucide-react"
import { motion } from "framer-motion"
import { EmptyStateCard } from "@/components/ui/empty-state-card"
import { Tooltip } from "@/components/ui/tooltip"
import { v4 as uuidv4 } from 'uuid'
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs'
import { useToast } from "@/hooks/use-toast"
import { useHaptics } from "@/hooks/use-haptics"
import { useAuth } from '@/lib/auth/auth-context'
import { cn } from "@/lib/utils"
import type { Workout, WorkoutDay, WorkoutExercise } from "@/lib/types"
import {
  createExercise,
  DEFAULT_EXERCISE_SUGGESTIONS,
  loadUserExercises,
} from '@/lib/supabase-data'
import { DeletionConfirmationModal } from "@/components/modals/deletion-confirmation-modal"
import { ResetConfirmationModal } from "@/components/modals/reset-confirmation-modal"
import { ShowcaseFooter } from "@/components/dashboard/showcase-footer"
import {
  AddWorkoutDialog,
  AddExerciseDialog,
  AccountSettingsCard,
  RoutinesList,
} from "@/components/settings"

const OnboardingGuide = dynamic(
  () => import("@/components/onboarding/onboarding-guide").then((mod) => mod.OnboardingGuide),
  { loading: () => null, ssr: false }
)

interface SettingsScreenProps {
  workouts: Workout[]
  workoutDays: WorkoutDay[]
  availableExercises?: { id: string; name: string }[]
  onExerciseCreated?: (exercise: { id: string; name: string }) => void
  isLoading?: boolean
  loadError?: string | null
  onRetry?: () => void
  initialWorkoutId?: string
  initialDaySlug?: string
  isDemoMode?: boolean
  onExitDemo?: () => void
  onCreateWorkout: (name: string) => Promise<Workout | null>
  onDeleteWorkout: (workoutId: string) => Promise<void>
  onUpdateDayExercises: (dayId: string, exercises: WorkoutExercise[]) => Promise<void>
}

const CONTAINER_VARIANTS = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.02 },
  },
}

const ITEM_VARIANTS = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: [0.25, 1, 0.5, 1] },
  },
}

export function SettingsScreen({
  workouts,
  workoutDays,
  availableExercises: availableExercisesProp,
  onExerciseCreated,
  isLoading = false,
  loadError = null,
  onRetry,
  initialWorkoutId,
  initialDaySlug,
  isDemoMode = false,
  onExitDemo,
  onCreateWorkout,
  onDeleteWorkout,
  onUpdateDayExercises,
}: SettingsScreenProps) {
  const [isAddWorkoutOpen, setIsAddWorkoutOpen] = useState(false)
  const [isAddExerciseOpen, setIsAddExerciseOpen] = useState(false)
  const [newWorkoutName, setNewWorkoutName] = useState("")
  const [newExerciseName, setNewExerciseName] = useState("")
  const [activeRoutineId, setActiveRoutineId] = useState<string>(initialWorkoutId || "")
  const [activeDaySlug, setActiveDaySlug] = useState<string>(initialDaySlug || "push")
  const [selectedWorkoutId, setSelectedWorkoutId] = useState<string | null>(null)
  const [selectedDayId, setSelectedDayId] = useState<string | null>(null)
  const [showOnboarding, setShowOnboarding] = useState(false)
  const [isSignOutOpen, setIsSignOutOpen] = useState(false)
  const [isEditMode, setIsEditMode] = useState(false)

  const [pendingExerciseOpen, setPendingExerciseOpen] = useState<{ workoutId: string; dayId: string } | null>(null)
  const [isDeleteAllWorkoutsOpen, setIsDeleteAllWorkoutsOpen] = useState(false)
  const [pendingDeleteWorkout, setPendingDeleteWorkout] = useState<{ id: string; name: string } | null>(null)
  const [workoutToDelete, setWorkoutToDelete] = useState<{ id: string; name: string } | null>(null)
  const [exerciseToDelete, setExerciseToDelete] = useState<{
    workoutId: string
    dayId: string
    id: string
    name: string
  } | null>(null)

  const [localExercises, setLocalExercises] = useState<{ id: string; name: string }[]>([])
  const availableExercises = availableExercisesProp ?? localExercises
  const [isCreatingExercise, setIsCreatingExercise] = useState(false)
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [highlightedIndex, setHighlightedIndex] = useState(-1)

  const { toast } = useToast()
  const { signOut, user } = useAuth()
  const { trigger: haptic } = useHaptics()
  const supabase = useMemo(() => createClientComponentClient(), [])

  const filteredExercises = useMemo(() => {
    if (!newExerciseName.trim()) return []
    const query = newExerciseName.toLowerCase().trim()
    const combinedMap = new Map<string, { id?: string; name: string }>()
    DEFAULT_EXERCISE_SUGGESTIONS.forEach((name) => {
      combinedMap.set(name.toLowerCase(), { name })
    })
    availableExercises.forEach((ex) => {
      combinedMap.set(ex.name.toLowerCase(), { id: ex.id, name: ex.name })
    })
    return Array.from(combinedMap.values()).filter((ex) =>
      ex.name.toLowerCase().includes(query)
    )
  }, [availableExercises, newExerciseName])

  useEffect(() => {
    if (initialWorkoutId && workouts.some((w) => w.id === initialWorkoutId)) {
      setActiveRoutineId(initialWorkoutId)
    } else if (workouts.length > 0 && !workouts.some((w) => w.id === activeRoutineId)) {
      setActiveRoutineId(workouts[0].id)
    } else if (workouts.length === 0 && isEditMode) {
      setIsEditMode(false)
    }
  }, [workouts, activeRoutineId, initialWorkoutId, isEditMode])

  useEffect(() => {
    if (initialDaySlug) {
      setActiveDaySlug(initialDaySlug)
    }
  }, [initialDaySlug])

  useEffect(() => {
    if (user && availableExercisesProp === undefined) {
      loadUserExercises(supabase, user.id).then(setLocalExercises)
    }
  }, [user, supabase, availableExercisesProp])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  useEffect(() => {
    if (!isAddExerciseOpen) {
      setSelectedWorkoutId(null)
      setSelectedDayId(null)
      setNewExerciseName("")
      setShowSuggestions(false)
      setHighlightedIndex(-1)
      setIsCreatingExercise(false)
    }
  }, [isAddExerciseOpen])

  useEffect(() => {
    if (pendingExerciseOpen) {
      setSelectedWorkoutId(pendingExerciseOpen.workoutId)
      setSelectedDayId(pendingExerciseOpen.dayId)
      setIsAddExerciseOpen(true)
      setPendingExerciseOpen(null)
    }
  }, [pendingExerciseOpen])

  const handleAddWorkout = async () => {
    if (!newWorkoutName.trim() || (!user && !isDemoMode)) return
    const workoutName = newWorkoutName.trim()

    try {
      const created = await onCreateWorkout(workoutName)
      setNewWorkoutName("")
      setIsAddWorkoutOpen(false)
      if (created) {
        setActiveRoutineId(created.id)
        setActiveDaySlug("push")
      }
      toast({ title: "Routine created", description: workoutName })
    } catch (error) {
      console.error("Failed to add workout with default days:", error)
      toast({ variant: "error", title: "Couldn't create routine", description: "Check your connection and try again." })
    }
  }

  const handleDeleteWorkout = (workoutId: string, workoutName: string) => {
    if (workouts.length === 1) {
      setPendingDeleteWorkout({ id: workoutId, name: workoutName })
      setIsDeleteAllWorkoutsOpen(true)
      return
    }
    setWorkoutToDelete({ id: workoutId, name: workoutName })
  }

  const confirmDeleteWorkout = async () => {
    if (!workoutToDelete || (!user && !isDemoMode)) return
    const target = workoutToDelete
    setWorkoutToDelete(null)

    try {
      await onDeleteWorkout(target.id)
      toast({ variant: "destructive", title: "Routine deleted", description: target.name })
    } catch {
      toast({ variant: "error", title: "Couldn't delete routine", description: "Check your connection and try again." })
    }
  }

  const confirmDeleteLastWorkout = async () => {
    if (!pendingDeleteWorkout || (!user && !isDemoMode)) return
    const target = pendingDeleteWorkout
    setPendingDeleteWorkout(null)

    try {
      await onDeleteWorkout(target.id)
      toast({ variant: "destructive", title: "Routine deleted", description: target.name })
    } catch {
      toast({ variant: "error", title: "Couldn't delete routine", description: "Check your connection and try again." })
    }
  }

  const handleAddExercise = async () => {
    if (!newExerciseName.trim() || !selectedWorkoutId || !selectedDayId || (!user && !isDemoMode)) return
    setIsCreatingExercise(true)

    try {
      const dayToUpdate = workoutDays.find((day) => day.id === selectedDayId)
      if (!dayToUpdate) return

      const existing = availableExercises.find(
        (e) => e.name.toLowerCase() === newExerciseName.trim().toLowerCase()
      )
      let exerciseId = existing?.id
      const finalExerciseName = existing ? existing.name : newExerciseName.trim()

      if (!exerciseId && user) {
        exerciseId = (await createExercise(supabase, user.id, finalExerciseName)) || undefined
        if (!exerciseId) {
          throw new Error("Missing exercise ID")
        }
        const createdExercise = { id: exerciseId as string, name: finalExerciseName }
        onExerciseCreated?.(createdExercise)
        if (availableExercisesProp === undefined) {
          setLocalExercises((prev) =>
            [...prev, createdExercise].sort((a, b) => a.name.localeCompare(b.name))
          )
        }
      }

      const updatedExercises = [
        ...(dayToUpdate.exercises || []),
        { id: uuidv4(), exercise_id: exerciseId, name: finalExerciseName },
      ]

      await onUpdateDayExercises(selectedDayId, updatedExercises)
      setNewExerciseName("")
      setIsAddExerciseOpen(false)
      toast({ title: "Exercise added", description: finalExerciseName })
    } catch (err) {
      console.error("Failed to add exercise:", err)
      toast({ variant: "error", title: "Couldn't add exercise", description: "Check your connection and try again." })
    } finally {
      setIsCreatingExercise(false)
    }
  }

  const moveExercise = async (dayId: string, index: number, direction: -1 | 1) => {
    const dayToUpdate = workoutDays.find((day) => day.id === dayId)
    if (!dayToUpdate || (!user && !isDemoMode)) return

    const targetIndex = index + direction
    if (targetIndex < 0 || targetIndex >= dayToUpdate.exercises.length) return

    const exercises = [...dayToUpdate.exercises]
    ;[exercises[index], exercises[targetIndex]] = [exercises[targetIndex], exercises[index]]

    try {
      await onUpdateDayExercises(dayId, exercises)
    } catch {
      toast({ variant: "error", title: "Couldn't reorder exercise", description: "Check your connection and try again." })
    }
  }

  const confirmDeleteExercise = async () => {
    if (!exerciseToDelete || (!user && !isDemoMode)) return
    const target = exerciseToDelete
    setExerciseToDelete(null)

    const dayToUpdate = workoutDays.find((day) => day.id === target.dayId)
    if (!dayToUpdate) return

    const updatedExercises = (dayToUpdate.exercises || []).filter((ex) => ex.id !== target.id)
    try {
      await onUpdateDayExercises(target.dayId, updatedExercises)
      toast({ variant: "destructive", title: "Removed exercise", description: target.name })
    } catch {
      toast({ variant: "error", title: "Couldn't remove exercise", description: "Check your connection and try again." })
    }
  }

  const activeRoutine = workouts.find((w) => w.id === activeRoutineId) || workouts[0]

  return (
    <div className="w-full max-w-[410px] mx-auto">
      <motion.div initial="hidden" animate="visible" variants={CONTAINER_VARIANTS}>
        <motion.div variants={ITEM_VARIANTS} className="flex flex-col mb-6 pt-2 sm:pt-4">
          <h1 className="page-title">
            Settings
          </h1>
        </motion.div>

        <div className="space-y-6">
          <motion.section variants={ITEM_VARIANTS} className="space-y-2.5">
            <div className="flex items-center justify-between px-0.5 min-h-[28px]">
              <h2 className="section-label">Routines</h2>
              <div className="flex items-center gap-1.5">
                {workouts.length > 0 && isEditMode && activeRoutine && (
                  <Tooltip label="Delete routine" align="right">
                    <button
                      type="button"
                      onClick={() => handleDeleteWorkout(activeRoutine.id, activeRoutine.name)}
                      className="h-7 px-2.5 text-xs font-medium text-[#e04848] hover:text-[#f05252] bg-red-950/25 hover:bg-red-950/45 border border-red-900/45 hover:border-red-800/65 rounded-lg transition-all duration-150 inline-flex items-center gap-1 cursor-pointer active:scale-[0.98]"
                      aria-label={`Delete ${activeRoutine.name} routine`}
                    >
                      <Trash2 className="h-3 w-3" aria-hidden="true" />
                      <span>Delete</span>
                    </button>
                  </Tooltip>
                )}

                {workouts.length > 0 && (
                  <Tooltip label={isEditMode ? "Finish editing" : "Reorder or delete"} align="right">
                    <button
                      type="button"
                      onClick={() => setIsEditMode((prev) => !prev)}
                      className={cn(
                        "h-7 px-2.5 rounded-lg text-xs font-medium border transition-all duration-150 cursor-pointer active:scale-95 flex items-center justify-center",
                        isEditMode
                          ? "bg-emerald-950/45 text-emerald-400 hover:bg-emerald-950/65 border-emerald-900/55"
                          : "border-transparent text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.06]"
                      )}
                    >
                      {isEditMode ? "Done" : "Edit"}
                    </button>
                  </Tooltip>
                )}

                <Tooltip label="New routine" align="right">
                  <button
                    type="button"
                    onClick={() => setIsAddWorkoutOpen(true)}
                    className="h-7 w-7 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.06] transition-all duration-150 cursor-pointer flex items-center justify-center active:scale-95"
                    aria-label="New Routine"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </Tooltip>
              </div>
            </div>

            {isLoading ? (
              <div className="h-44 rounded-2xl border border-zinc-800/70 bg-zinc-900/40 animate-pulse" aria-label="Loading routines" />
            ) : loadError ? (
              <EmptyStateCard
                icon={AlertTriangle}
                variant="error"
                title="Couldn't load routines"
                description="Check your connection and try again."
                actionLabel={onRetry ? "Retry" : undefined}
                actionIcon={onRetry ? <RefreshCw className="h-3.5 w-3.5 text-zinc-300" /> : undefined}
                onAction={onRetry}
              />
            ) : (
              <RoutinesList
                workouts={workouts}
                workoutDays={workoutDays}
                selectedWorkoutId={activeRoutineId}
                selectedDaySlug={activeDaySlug}
                isEditMode={isEditMode}
                onSelectWorkout={(workoutId) => {
                  haptic("light")
                  setActiveRoutineId(workoutId)
                }}
                onSelectDay={(daySlug) => {
                  haptic("light")
                  setActiveDaySlug(daySlug)
                }}
                onOpenAddWorkout={() => setIsAddWorkoutOpen(true)}
                onOpenAddExercise={(workoutId, dayId) => setPendingExerciseOpen({ workoutId, dayId })}
                onMoveExerciseUp={(dayId, index) => moveExercise(dayId, index, -1)}
                onMoveExerciseDown={(dayId, index) => moveExercise(dayId, index, 1)}
                onDeleteExercise={(workoutId, dayId, id, name) =>
                  setExerciseToDelete({ workoutId, dayId, id, name })
                }
              />
            )}
          </motion.section>

          <motion.section variants={ITEM_VARIANTS} className="space-y-2.5">
            <div className="flex items-center justify-between px-0.5">
              <h2 className="section-label">Account</h2>
            </div>

            <AccountSettingsCard
              isDemoMode={isDemoMode}
              onExitDemo={onExitDemo}
              onViewGuide={() => {
                haptic("light")
                setShowOnboarding(true)
              }}
              onSignOutClick={() => {
                haptic("warning")
                setIsSignOutOpen(true)
              }}
              onHaptic={haptic}
            />
          </motion.section>
        </div>

        {isDemoMode && (
          <motion.div variants={ITEM_VARIANTS}>
            <ShowcaseFooter />
          </motion.div>
        )}
      </motion.div>

      <AddWorkoutDialog
        open={isAddWorkoutOpen}
        onOpenChange={setIsAddWorkoutOpen}
        workoutName={newWorkoutName}
        onWorkoutNameChange={setNewWorkoutName}
        onAddWorkout={handleAddWorkout}
      />

      <AddExerciseDialog
        open={isAddExerciseOpen}
        onOpenChange={setIsAddExerciseOpen}
        exerciseName={newExerciseName}
        onExerciseNameChange={setNewExerciseName}
        filteredExercises={filteredExercises}
        highlightedIndex={highlightedIndex}
        setHighlightedIndex={setHighlightedIndex}
        showSuggestions={showSuggestions}
        setShowSuggestions={setShowSuggestions}
        onAddExercise={handleAddExercise}
        isCreatingExercise={isCreatingExercise}
        selectedWorkoutId={selectedWorkoutId}
        selectedDayId={selectedDayId}
      />

      <ResetConfirmationModal
        isOpen={isSignOutOpen}
        onClose={() => setIsSignOutOpen(false)}
        onConfirm={signOut}
        intent="sign_out"
        dayColor="#EA4335"
        message="Sign out of wrkout?"
      />

      <OnboardingGuide isOpen={showOnboarding} onClose={() => setShowOnboarding(false)} />

      <ResetConfirmationModal
        isOpen={isDeleteAllWorkoutsOpen}
        onClose={() => setIsDeleteAllWorkoutsOpen(false)}
        intent="delete"
        onConfirm={confirmDeleteLastWorkout}
        dayColor="#EA4335"
        message={`Delete "${pendingDeleteWorkout?.name || "this routine"}"? This is your last routine and will remove its days and exercises.`}
      />

      <DeletionConfirmationModal
        isOpen={Boolean(workoutToDelete)}
        onClose={() => setWorkoutToDelete(null)}
        onConfirm={confirmDeleteWorkout}
        itemType="workout"
        itemName={workoutToDelete?.name || ""}
      />

      <DeletionConfirmationModal
        isOpen={Boolean(exerciseToDelete)}
        onClose={() => setExerciseToDelete(null)}
        onConfirm={confirmDeleteExercise}
        itemType="exercise"
        itemName={exerciseToDelete?.name || ""}
      />

    </div>
  )
}
