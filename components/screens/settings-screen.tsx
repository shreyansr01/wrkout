"use client"

import { useState, useEffect, useMemo } from "react"
import dynamic from 'next/dynamic'
import { Plus } from "lucide-react"
import { motion } from "framer-motion"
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
  onCreateWorkout,
  onDeleteWorkout,
  onUpdateDayExercises,
}: SettingsScreenProps) {
  const [isAddWorkoutOpen, setIsAddWorkoutOpen] = useState(false)
  const [isAddExerciseOpen, setIsAddExerciseOpen] = useState(false)
  const [newWorkoutName, setNewWorkoutName] = useState("")
  const [newExerciseName, setNewExerciseName] = useState("")
  const [selectedWorkoutId, setSelectedWorkoutId] = useState<string | null>(null)
  const [selectedDayId, setSelectedDayId] = useState<string | null>(null)
  const [expandedWorkouts, setExpandedWorkouts] = useState<Record<string, boolean>>({})
  const [expandedDays, setExpandedDays] = useState<Record<string, boolean>>({})
  const [showOnboarding, setShowOnboarding] = useState(false)
  const [isSignOutOpen, setIsSignOutOpen] = useState(false)
  const [isEditMode, setIsEditMode] = useState(false)

  const [pendingExerciseOpen, setPendingExerciseOpen] = useState<{ workoutId: string; dayId: string } | null>(null)
  const [isDeleteAllWorkoutsOpen, setIsDeleteAllWorkoutsOpen] = useState(false)
  const [pendingDeleteWorkoutId, setPendingDeleteWorkoutId] = useState<string | null>(null)
  const [workoutToDelete, setWorkoutToDelete] = useState<{ id: string; name: string } | null>(null)
  const [exerciseToDelete, setExerciseToDelete] = useState<{
    workoutId: string
    dayId: string
    id: string
    name: string
  } | null>(null)

  const [availableExercises, setAvailableExercises] = useState<{ id: string; name: string }[]>([])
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
    if (user) {
      loadUserExercises(supabase, user.id).then(setAvailableExercises)
    }
  }, [user, supabase])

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

  const clearNestedExpandedDays = (workoutId: string) => {
    setExpandedDays((prevDays) => {
      const nextDays = { ...prevDays }
      let changed = false
      Object.keys(nextDays).forEach((key) => {
        if (key.startsWith(`${workoutId}-`)) {
          delete nextDays[key]
          changed = true
        }
      })
      return changed ? nextDays : prevDays
    })
  }

  const toggleWorkoutExpanded = (workoutId: string) => {
    haptic("light")
    setExpandedWorkouts((prev) => {
      const nextExpanded = !prev[workoutId]
      if (!nextExpanded) {
        setTimeout(() => clearNestedExpandedDays(workoutId), 300)
      } else {
        clearNestedExpandedDays(workoutId)
      }
      return { ...prev, [workoutId]: nextExpanded }
    })
  }

  const toggleDayExpanded = (dayKey: string) => {
    haptic("light")
    setExpandedDays((prev) => ({ ...prev, [dayKey]: !prev[dayKey] }))
  }

  const handleAddWorkout = async () => {
    if (!newWorkoutName.trim() || !user) return
    const workoutName = newWorkoutName.trim()

    try {
      const created = await onCreateWorkout(workoutName)
      setNewWorkoutName("")
      setIsAddWorkoutOpen(false)
      if (created) {
        setExpandedWorkouts((prev) => ({ ...prev, [created.id]: true }))
      }
      toast({ title: "Routine created", description: workoutName })
    } catch (error) {
      console.error("Failed to add workout with default days:", error)
      toast({ variant: "destructive", title: "Error", description: "Failed to create workout." })
    }
  }

  const handleDeleteWorkout = (workoutId: string, workoutName: string) => {
    if (workouts.length === 1) {
      setPendingDeleteWorkoutId(workoutId)
      setIsDeleteAllWorkoutsOpen(true)
      return
    }
    setWorkoutToDelete({ id: workoutId, name: workoutName })
  }

  const confirmDeleteWorkout = async () => {
    if (!workoutToDelete || !user) return
    const target = workoutToDelete
    setWorkoutToDelete(null)

    try {
      await onDeleteWorkout(target.id)
      toast({ variant: "destructive", title: "Routine deleted", description: target.name })
    } catch {
      toast({ variant: "destructive", title: "Error", description: "Failed to delete routine." })
    }
  }

  const confirmDeleteLastWorkout = async () => {
    if (!pendingDeleteWorkoutId || !user) return
    const targetId = pendingDeleteWorkoutId
    setPendingDeleteWorkoutId(null)

    try {
      await onDeleteWorkout(targetId)
      toast({ variant: "destructive", title: "Routine deleted", description: "Last routine removed." })
    } catch {
      toast({ variant: "destructive", title: "Error", description: "Failed to delete routine." })
    }
  }

  const handleAddExercise = async () => {
    if (!newExerciseName.trim() || !selectedWorkoutId || !selectedDayId || !user) return
    setIsCreatingExercise(true)

    try {
      const dayToUpdate = workoutDays.find((day) => day.id === selectedDayId)
      if (!dayToUpdate) return

      const existing = availableExercises.find(
        (e) => e.name.toLowerCase() === newExerciseName.trim().toLowerCase()
      )
      let exerciseId = existing?.id
      const finalExerciseName = existing ? existing.name : newExerciseName.trim()

      if (!exerciseId) {
        exerciseId = (await createExercise(supabase, user.id, finalExerciseName)) || undefined
        if (exerciseId) {
          setAvailableExercises((prev) =>
            [...prev, { id: exerciseId as string, name: finalExerciseName }].sort((a, b) =>
              a.name.localeCompare(b.name)
            )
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
      toast({ variant: "destructive", title: "Error", description: "Failed to save exercise." })
    } finally {
      setIsCreatingExercise(false)
    }
  }

  const moveExercise = async (dayId: string, index: number, direction: -1 | 1) => {
    const dayToUpdate = workoutDays.find((day) => day.id === dayId)
    if (!dayToUpdate || !user) return

    const targetIndex = index + direction
    if (targetIndex < 0 || targetIndex >= dayToUpdate.exercises.length) return

    const exercises = [...dayToUpdate.exercises]
    ;[exercises[index], exercises[targetIndex]] = [exercises[targetIndex], exercises[index]]

    try {
      await onUpdateDayExercises(dayId, exercises)
      toast({
        title: "Exercise reordered",
        description: direction === -1 ? "Moved up." : "Moved down.",
      })
    } catch {
      toast({ variant: "destructive", title: "Error", description: "Failed to reorder exercise." })
    }
  }

  const confirmDeleteExercise = async () => {
    if (!exerciseToDelete || !user) return
    const target = exerciseToDelete
    setExerciseToDelete(null)

    const dayToUpdate = workoutDays.find((day) => day.id === target.dayId)
    if (!dayToUpdate) return

    const updatedExercises = (dayToUpdate.exercises || []).filter((ex) => ex.id !== target.id)
    try {
      await onUpdateDayExercises(target.dayId, updatedExercises)
      toast({ variant: "destructive", title: "Exercise deleted", description: target.name })
    } catch {
      toast({ variant: "destructive", title: "Error", description: "Failed to delete exercise." })
    }
  }

  return (
    <div className="w-full max-w-[410px] mx-auto pb-24 px-3 sm:px-4">
      <motion.div initial="hidden" animate="visible" variants={CONTAINER_VARIANTS}>
        <motion.div variants={ITEM_VARIANTS} className="flex flex-col mb-6 pt-2 sm:pt-4">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight">
            Settings
          </h1>
        </motion.div>

        <div className="space-y-6">
          <motion.section variants={ITEM_VARIANTS} className="space-y-3">
            <div className="flex items-center justify-between px-0.5">
              <h2 className="text-base font-extrabold text-zinc-100 tracking-tight">Routines</h2>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setIsEditMode((prev) => !prev)}
                  className={cn(
                    "px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer",
                    isEditMode
                      ? "bg-emerald-950/60 text-emerald-400 hover:bg-emerald-900/50"
                      : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50"
                  )}
                >
                  {isEditMode ? "Done" : "Edit"}
                </button>
                <button
                  type="button"
                  onClick={() => setIsAddWorkoutOpen(true)}
                  className="p-1 rounded-lg text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50 transition-colors cursor-pointer flex items-center justify-center"
                  aria-label="New Routine"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>

            <RoutinesList
              workouts={workouts}
              workoutDays={workoutDays}
              expandedWorkouts={expandedWorkouts}
              expandedDays={expandedDays}
              isEditMode={isEditMode}
              onToggleWorkout={toggleWorkoutExpanded}
              onToggleDay={toggleDayExpanded}
              onDeleteWorkout={handleDeleteWorkout}
              onOpenAddWorkout={() => setIsAddWorkoutOpen(true)}
              onOpenAddExercise={(workoutId, dayId) => setPendingExerciseOpen({ workoutId, dayId })}
              onMoveExerciseUp={(dayId, index) => moveExercise(dayId, index, -1)}
              onMoveExerciseDown={(dayId, index) => moveExercise(dayId, index, 1)}
              onDeleteExercise={(workoutId, dayId, id, name) =>
                setExerciseToDelete({ workoutId, dayId, id, name })
              }
            />
          </motion.section>

          <motion.section variants={ITEM_VARIANTS} className="space-y-3">
            <div className="flex items-center justify-between px-0.5">
              <h2 className="text-base font-extrabold text-zinc-100 tracking-tight">Account</h2>
            </div>

            <AccountSettingsCard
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

        <motion.div variants={ITEM_VARIANTS}>
          <ShowcaseFooter />
        </motion.div>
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
        dayColor="#EA4335"
        message="Are you sure you want to sign out?"
      />

      <OnboardingGuide isOpen={showOnboarding} onClose={() => setShowOnboarding(false)} />

      <ResetConfirmationModal
        isOpen={isDeleteAllWorkoutsOpen}
        onClose={() => setIsDeleteAllWorkoutsOpen(false)}
        intent="delete"
        onConfirm={confirmDeleteLastWorkout}
        dayColor="#EA4335"
        message="Are you sure you want to delete your last routine? All associated days and exercises will be removed."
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

      <div className="my-6" />
    </div>
  )
}
