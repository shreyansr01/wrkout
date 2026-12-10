"use client"

import { useState, useEffect, useCallback, useMemo } from "react"
import { Tabs, TabsContent } from "@/components/ui/tabs"
import { WorkoutScreen } from "@/components/screens/workout-screen"
import { ProgressScreen } from "@/components/screens/progress-screen"
import { SettingsScreen } from "@/components/screens/settings-screen"
import { useToast } from "@/hooks/use-toast"
import { Toaster } from "@/components/ui/toaster"
import { TabNavigation } from "./TabNavigation"
import {
  loadUserWorkouts,
  loadWorkoutLogs,
  loadUserWorkoutDays,
  saveWorkoutLog,
  deleteWorkoutLogById,
  createWorkoutWithDefaults,
  deleteWorkout,
  updateWorkoutDayExercises,
} from "@/lib/supabase-data"
import { initAudioSystem } from "@/lib/audio-utils"
import type { WorkoutLog, WorkoutExercise, AppData } from "@/lib/types"
import { useAuth } from '@/lib/auth'
import { OnboardingGuide } from "@/components/onboarding/onboarding-guide"
import { ErrorBoundary } from "@/components/error-boundary"
import { v4 as uuidv4 } from 'uuid'
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs'

export function WorkoutTracker() {
  const [activeTab, setActiveTab] = useState("workout")
  const [appData, setAppData] = useState<AppData>({
    workouts: [],
    workoutDays: [],
    lastSyncTime: null,
  })
  const [workoutLogs, setWorkoutLogs] = useState<WorkoutLog[]>([])
  const [showOnboarding, setShowOnboarding] = useState(false)
  const { toast } = useToast()
  const { user } = useAuth()
  const supabase = useMemo(() => createClientComponentClient(), [])

  // Initialize audio system on mount
  useEffect(() => {
    initAudioSystem()
  }, [])

  // Load user data for logged-in users
  useEffect(() => {
    let isMounted = true
    const initializeApp = async () => {
      if (!user) return
      try {
        const [workouts, workoutDaysData, logs] = await Promise.all([
          loadUserWorkouts(supabase, user.id),
          loadUserWorkoutDays(supabase, user.id),
          loadWorkoutLogs(supabase, user.id, 100),
        ])

        if (isMounted) {
          setAppData({ workouts, workoutDays: workoutDaysData })
          setWorkoutLogs(logs)

          const onboardingCompleted = localStorage.getItem(`onboarding-completed-${user.id}`)
          if (!onboardingCompleted) {
            setTimeout(() => {
              if (isMounted) setShowOnboarding(true)
            }, 1000)
          }
        }
      } catch (err) {
        console.error('Error initializing app data:', err)
      }
    }
    initializeApp()
    return () => {
      isMounted = false
    }
  }, [user, supabase])

  const addWorkoutLog = useCallback(async (log: WorkoutLog) => {
    if (!user?.id) return
    const now = new Date().toISOString()
    const logToSave: WorkoutLog = {
      ...log,
      id: log.id || uuidv4(),
      user_id: user.id,
      workout_day_id: log.workout_day_id ?? null,
      created_at: log.created_at || now,
      updated_at: now,
    }

    // Optimistic update: replace existing log for same exercise/day/date or prepend
    setWorkoutLogs((prev) => {
      const filtered = prev.filter(
        (l) =>
          !(
            l.exercise_id === logToSave.exercise_id &&
            l.performed_at === logToSave.performed_at &&
            l.workout_day_id === logToSave.workout_day_id
          )
      )
      return [logToSave, ...filtered]
    })

    try {
      await saveWorkoutLog(supabase, logToSave, user.id)
    } catch (error) {
      console.error('Error logging workout:', error)
      toast({ title: "Failed to log workout", description: String(error), variant: "destructive" })
      setWorkoutLogs((prev) => prev.filter((l) => l.id !== logToSave.id))
    }
  }, [user?.id, supabase, toast])

  const deleteWorkoutLog = useCallback(async (logId: string) => {
    if (!user?.id) return

    const logToDelete = workoutLogs.find((l) => l.id === logId)
    setWorkoutLogs((prev) => prev.filter((l) => l.id !== logId))

    try {
      await deleteWorkoutLogById(supabase, logId, user.id)
    } catch (error) {
      console.error('Error deleting log:', error)
      toast({ title: "Failed to delete log", description: String(error), variant: "destructive" })
      if (logToDelete) {
        setWorkoutLogs((prev) =>
          [...prev, logToDelete].sort(
            (a, b) => new Date(b.performed_at).getTime() - new Date(a.performed_at).getTime()
          )
        )
      }
    }
  }, [user?.id, supabase, toast, workoutLogs])

  const handleCreateWorkout = useCallback(async (name: string) => {
    if (!user?.id || !name.trim()) return null
    const { workout, days } = await createWorkoutWithDefaults(supabase, user.id, name)
    setAppData((prev) => ({
      ...prev,
      workouts: [...prev.workouts, workout],
      workoutDays: [...prev.workoutDays, ...days],
    }))
    return workout
  }, [user?.id, supabase])

  const handleDeleteWorkout = useCallback(async (workoutId: string) => {
    if (!user?.id) return
    const previousData = appData

    // Optimistically remove workout and its days together
    setAppData((prev) => ({
      ...prev,
      workouts: prev.workouts.filter((w) => w.id !== workoutId),
      workoutDays: prev.workoutDays.filter((d) => d.workout_id !== workoutId),
    }))

    try {
      await deleteWorkout(supabase, workoutId, user.id)
    } catch (error) {
      console.error('Error deleting workout:', error)
      setAppData(previousData)
      throw error
    }
  }, [user?.id, supabase, appData])

  const handleUpdateDayExercises = useCallback(async (dayId: string, exercises: WorkoutExercise[]) => {
    if (!user?.id) return
    const previousDays = appData.workoutDays

    setAppData((prev) => ({
      ...prev,
      workoutDays: prev.workoutDays.map((day) =>
        day.id === dayId ? { ...day, exercises, updated_at: new Date().toISOString() } : day
      ),
    }))

    try {
      await updateWorkoutDayExercises(supabase, dayId, exercises)
    } catch (error) {
      console.error('Error updating exercises:', error)
      setAppData((prev) => ({ ...prev, workoutDays: previousDays }))
      throw error
    }
  }, [user?.id, supabase, appData.workoutDays])

  return (
    <div className="flex flex-col min-h-screen" style={{ WebkitOverflowScrolling: 'touch' }}>
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full flex flex-col min-h-0 flex-1">
        <div className="flex-1 container max-w-4xl mx-auto px-4 pt-6 pb-24 md:py-8 md:pb-24" style={{ WebkitOverflowScrolling: 'touch' }}>
          <TabsContent value="workout" className="mt-0 p-0" id="workout-tab">
            <ErrorBoundary>
              <WorkoutScreen
                workouts={appData.workouts}
                workoutDays={appData.workoutDays}
                onAddWorkoutLog={addWorkoutLog}
                onCreateWorkout={handleCreateWorkout}
                logs={workoutLogs}
                onDeleteWorkoutLog={deleteWorkoutLog}
                onNavigateToSettings={() => setActiveTab('settings')}
              />
            </ErrorBoundary>
          </TabsContent>

          <TabsContent value="progress" className="mt-0 p-0" id="progress-tab">
            <ErrorBoundary>
              <ProgressScreen
                logs={workoutLogs}
                workoutDays={appData.workoutDays}
              />
            </ErrorBoundary>
          </TabsContent>

          <TabsContent value="settings" className="mt-0 p-0" id="settings-tab">
            <ErrorBoundary>
              <SettingsScreen
                workouts={appData.workouts}
                workoutDays={appData.workoutDays}
                onCreateWorkout={handleCreateWorkout}
                onDeleteWorkout={handleDeleteWorkout}
                onUpdateDayExercises={handleUpdateDayExercises}
              />
            </ErrorBoundary>
          </TabsContent>
        </div>

        <footer className="fixed bottom-4 md:bottom-6 left-1/2 -translate-x-1/2 z-30 w-[92%] max-w-[410px] flex justify-center pointer-events-none bg-transparent border-none">
          <div className="w-full pointer-events-auto flex justify-center">
            <TabNavigation activeTab={activeTab} onTabChange={setActiveTab} />
          </div>
        </footer>
      </Tabs>

      <Toaster />

      <OnboardingGuide
        isOpen={showOnboarding}
        onClose={() => setShowOnboarding(false)}
      />
    </div>
  )
}
