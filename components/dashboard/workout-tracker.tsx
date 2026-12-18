"use client"

import { useState, useEffect, useCallback, useMemo, useRef } from "react"
import Link from "next/link"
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
  loadUserExercises,
  saveWorkoutLog,
  deleteWorkoutLogById,
  createWorkoutWithDefaults,
  deleteWorkout,
  updateWorkoutDayExercises,
} from "@/lib/supabase-data"
import type { WorkoutLog, WorkoutExercise, AppData } from "@/lib/types"
import { useAuth } from '@/lib/auth'
import { OnboardingGuide } from "@/components/onboarding/onboarding-guide"
import { ErrorBoundary } from "@/components/error-boundary"
import { createDemoData } from "@/lib/demo-data"
import { v4 as uuidv4 } from 'uuid'
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs'

interface WorkoutTrackerProps {
  isDemoMode?: boolean
  onExitDemo?: () => void
}

export function WorkoutTracker({ isDemoMode = false, onExitDemo }: WorkoutTrackerProps) {
  const [activeTab, setActiveTab] = useState("workout")
  const [settingsTarget, setSettingsTarget] = useState<{ workoutId?: string; daySlug?: string } | null>(null)
  const [appData, setAppData] = useState<AppData>({
    workouts: [],
    workoutDays: [],
    lastSyncTime: null,
  })
  const [workoutLogs, setWorkoutLogs] = useState<WorkoutLog[]>([])
  const [userExercises, setUserExercises] = useState<{ id: string; name: string }[]>([])
  const [isDataLoading, setIsDataLoading] = useState(!isDemoMode)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [retryToken, setRetryToken] = useState(0)
  const [showOnboarding, setShowOnboarding] = useState(false)
  const loadedSessionRef = useRef<{ userId: string; retryToken: number } | null>(null)
  const { toast } = useToast()
  const { user } = useAuth()
  const userId = user?.id
  const supabase = useMemo(() => createClientComponentClient(), [])

  // Load user data once per signed-in user (prevents reloads when app regains window focus)
  useEffect(() => {
    if (isDemoMode && !userId) {
      const demo = createDemoData()
      setAppData({ workouts: demo.workouts, workoutDays: demo.workoutDays })
      setWorkoutLogs(demo.logs)
      setUserExercises([])
      setIsDataLoading(false)
      setLoadError(null)
      loadedSessionRef.current = null
      return
    }

    if (!userId) {
      loadedSessionRef.current = null
      return
    }

    // Skip if already loaded for this user and retry token
    if (
      loadedSessionRef.current &&
      loadedSessionRef.current.userId === userId &&
      loadedSessionRef.current.retryToken === retryToken
    ) {
      return
    }

    let isMounted = true
    const initializeApp = async () => {
      setIsDataLoading(true)
      setLoadError(null)
      try {
        let [workouts, logs, exercises] = await Promise.all([
          loadUserWorkouts(supabase, userId),
          loadWorkoutLogs(supabase, userId, 100),
          loadUserExercises(supabase, userId),
        ])

        let workoutDaysData = workouts.length > 0
          ? await loadUserWorkoutDays(supabase, userId, workouts.map((w) => w.id))
          : []

        // Provision a starter PPL routine once for brand-new accounts with no workouts/logs
        const seededKey = `default-routine-seeded-${userId}`
        if (workouts.length === 0 && logs.length === 0 && !localStorage.getItem(seededKey)) {
          try {
            const { workout, days } = await createWorkoutWithDefaults(supabase, userId, 'PPL Split')
            workouts = [workout]
            workoutDaysData = days
            exercises = await loadUserExercises(supabase, userId)
            localStorage.setItem(seededKey, 'true')
          } catch (seedErr) {
            console.error('Error seeding starter routine:', seedErr)
          }
        } else if (workouts.length > 0 && !localStorage.getItem(seededKey)) {
          localStorage.setItem(seededKey, 'true')
        }

        if (isMounted) {
          loadedSessionRef.current = { userId, retryToken }
          setAppData({ workouts, workoutDays: workoutDaysData })
          setWorkoutLogs(logs)
          setUserExercises(exercises)

          const onboardingCompleted = localStorage.getItem(`onboarding-completed-${userId}`)
          if (!onboardingCompleted) {
            setTimeout(() => {
              if (isMounted) setShowOnboarding(true)
            }, 800)
          }
        }
      } catch (err) {
        console.error('Error initializing app data:', err)
        if (isMounted) {
          setLoadError('Failed to load workouts.')
        }
      } finally {
        if (isMounted) {
          setIsDataLoading(false)
        }
      }
    }
    initializeApp()
    return () => {
      isMounted = false
    }
  }, [userId, supabase, isDemoMode, retryToken])

  const addWorkoutLog = useCallback(async (log: WorkoutLog) => {
    const effectiveUserId = user?.id || (isDemoMode ? 'demo-user' : null)
    if (!effectiveUserId) return
    const now = new Date().toISOString()
    const logToSave: WorkoutLog = {
      ...log,
      id: log.id || uuidv4(),
      user_id: effectiveUserId,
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

    if (isDemoMode && !user?.id) return

    try {
      await saveWorkoutLog(supabase, logToSave, effectiveUserId)
    } catch (error) {
      console.error('Error logging workout:', error)
      toast({ variant: "error", title: "Couldn't save set", description: "Check your connection and try again." })
      setWorkoutLogs((prev) => prev.filter((l) => l.id !== logToSave.id))
    }
  }, [user?.id, isDemoMode, supabase, toast])

  const deleteWorkoutLog = useCallback(async (logId: string): Promise<boolean> => {
    const effectiveUserId = user?.id || (isDemoMode ? 'demo-user' : null)
    if (!effectiveUserId) return false

    const logToDelete = workoutLogs.find((l) => l.id === logId)
    setWorkoutLogs((prev) => prev.filter((l) => l.id !== logId))

    if (isDemoMode && !user?.id) return true

    try {
      await deleteWorkoutLogById(supabase, logId, effectiveUserId)
      return true
    } catch (error) {
      console.error('Error deleting log:', error)
      toast({ variant: "error", title: "Couldn't remove log", description: "Check your connection and try again." })
      if (logToDelete) {
        setWorkoutLogs((prev) =>
          [...prev, logToDelete].sort(
            (a, b) => new Date(b.performed_at).getTime() - new Date(a.performed_at).getTime()
          )
        )
      }
      return false
    }
  }, [user?.id, isDemoMode, supabase, toast, workoutLogs])

  const handleCreateWorkout = useCallback(async (name: string) => {
    if (!name.trim()) return null
    if (isDemoMode && !user?.id) {
      const now = new Date().toISOString()
      const workoutId = `demo-workout-${uuidv4()}`
      const days = [
        { id: `${workoutId}-push`, workout_id: workoutId, day_id: 'push', name: 'Push Day', exercises: [], created_at: now, updated_at: now },
        { id: `${workoutId}-pull`, workout_id: workoutId, day_id: 'pull', name: 'Pull Day', exercises: [], created_at: now, updated_at: now },
        { id: `${workoutId}-leg`, workout_id: workoutId, day_id: 'leg', name: 'Legs Day', exercises: [], created_at: now, updated_at: now },
        { id: `${workoutId}-flex`, workout_id: workoutId, day_id: 'flex', name: 'Flex Day', exercises: [], created_at: now, updated_at: now },
      ]
      const workout = {
        id: workoutId,
        user_id: 'demo-user',
        name: name.trim(),
        days,
        created_at: now,
        updated_at: now,
      }
      setAppData((prev) => ({
        ...prev,
        workouts: [...prev.workouts, workout],
        workoutDays: [...prev.workoutDays, ...days],
      }))
      return workout
    }

    if (!user?.id) return null
    const { workout, days } = await createWorkoutWithDefaults(supabase, user.id, name)
    setAppData((prev) => ({
      ...prev,
      workouts: [...prev.workouts, workout],
      workoutDays: [...prev.workoutDays, ...days],
    }))
    return workout
  }, [user?.id, isDemoMode, supabase])

  const handleDeleteWorkout = useCallback(async (workoutId: string) => {
    if (!user?.id && !isDemoMode) return
    const previousData = appData

    // Optimistically remove workout and its days together
    setAppData((prev) => ({
      ...prev,
      workouts: prev.workouts.filter((w) => w.id !== workoutId),
      workoutDays: prev.workoutDays.filter((d) => d.workout_id !== workoutId),
    }))

    if (isDemoMode && !user?.id) return

    try {
      await deleteWorkout(supabase, workoutId, user!.id)
    } catch (error) {
      console.error('Error deleting workout:', error)
      setAppData(previousData)
      throw error
    }
  }, [user, isDemoMode, supabase, appData])

  const handleUpdateDayExercises = useCallback(async (dayId: string, exercises: WorkoutExercise[]) => {
    if (!user?.id && !isDemoMode) return
    const previousDays = appData.workoutDays

    setAppData((prev) => ({
      ...prev,
      workoutDays: prev.workoutDays.map((day) =>
        day.id === dayId ? { ...day, exercises, updated_at: new Date().toISOString() } : day
      ),
    }))

    if (isDemoMode && !user?.id) return

    try {
      await updateWorkoutDayExercises(supabase, dayId, exercises)
    } catch (error) {
      console.error('Error updating exercises:', error)
      setAppData((prev) => ({ ...prev, workoutDays: previousDays }))
      throw error
    }
  }, [user?.id, isDemoMode, supabase, appData.workoutDays])

  return (
    <div className="flex flex-col min-h-screen" style={{ WebkitOverflowScrolling: 'touch' }}>
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full flex flex-col min-h-0 flex-1">
        <div className="flex-1 w-full max-w-[410px] mx-auto px-4 pt-5 pb-28 md:pt-8 md:pb-28" style={{ WebkitOverflowScrolling: 'touch' }}>
          {isDemoMode && (
            <div className="mb-3 flex items-center justify-between gap-2 rounded-xl border border-zinc-800/80 bg-zinc-900/70 px-3 py-2 text-[11px] text-zinc-300 backdrop-blur-md">
              <span className="truncate font-medium">
                Demo mode <span className="text-zinc-500">(not saved)</span>
              </span>
              <Link
                href="/auth/signin"
                className="flex-shrink-0 font-semibold text-white hover:underline underline-offset-4"
              >
                Sign in
              </Link>
            </div>
          )}

          <TabsContent value="workout" className="mt-0 p-0" id="workout-tab">
            <ErrorBoundary>
              <WorkoutScreen
                workouts={appData.workouts}
                workoutDays={appData.workoutDays}
                isLoading={isDataLoading}
                loadError={loadError}
                onRetry={() => setRetryToken((t) => t + 1)}
                onAddWorkoutLog={addWorkoutLog}
                onCreateWorkout={handleCreateWorkout}
                logs={workoutLogs}
                onDeleteWorkoutLog={deleteWorkoutLog}
                onNavigateToSettings={(workoutId, daySlug) => {
                  setSettingsTarget({ workoutId, daySlug })
                  setActiveTab('settings')
                }}
              />
            </ErrorBoundary>
          </TabsContent>

          <TabsContent value="progress" className="mt-0 p-0" id="progress-tab">
            <ErrorBoundary>
              <ProgressScreen
                logs={workoutLogs}
                workoutDays={appData.workoutDays}
                isLoading={isDataLoading}
                loadError={loadError}
                onRetry={() => setRetryToken((t) => t + 1)}
                onNavigateToTrain={() => setActiveTab('workout')}
              />
            </ErrorBoundary>
          </TabsContent>

          <TabsContent value="settings" className="mt-0 p-0" id="settings-tab">
            <ErrorBoundary>
              <SettingsScreen
                workouts={appData.workouts}
                workoutDays={appData.workoutDays}
                availableExercises={userExercises}
                onExerciseCreated={(exercise) => {
                  setUserExercises((prev) =>
                    prev.some((e) => e.id === exercise.id)
                      ? prev
                      : [...prev, exercise].sort((a, b) => a.name.localeCompare(b.name))
                  )
                }}
                isLoading={isDataLoading}
                loadError={loadError}
                onRetry={() => setRetryToken((t) => t + 1)}
                initialWorkoutId={settingsTarget?.workoutId}
                initialDaySlug={settingsTarget?.daySlug}
                isDemoMode={isDemoMode}
                onExitDemo={onExitDemo}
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
