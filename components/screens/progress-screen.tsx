"use client"

import { useEffect, useMemo, useState } from "react"
import type { WorkoutLog, WorkoutDay } from "@/lib/types"
import { formatDate, getLocalDateYYYYMMDD } from "@/lib/utils"
import { buildExerciseVolumeTrendMap, createExerciseTrendKey, type VolumeTrend } from "@/lib/progress-data-utils"
import { motion } from "framer-motion"
import { AlertTriangle, ArrowDownRight, ArrowUpRight, Dumbbell, RefreshCw, TrendingUp } from "lucide-react"
import { EmptyStateCard } from "@/components/ui/empty-state-card"
import { Tooltip } from "@/components/ui/tooltip"

function getOffsetDateYYYYMMDD(offsetDays: number): string {
  const date = new Date()
  date.setDate(date.getDate() + offsetDays)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

function renderTrendBadge(trend: VolumeTrend) {
  switch (trend) {
    case "up":
      return (
        <Tooltip label="Up from last session" align="right">
          <span
            className="inline-flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full border border-emerald-900/55 bg-emerald-950/45 text-emerald-400 select-none cursor-default"
            aria-label="Up from last session"
          >
            <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2.2} />
          </span>
        </Tooltip>
      )
    case "down":
      return (
        <Tooltip label="Down from last session" align="right">
          <span
            className="inline-flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full border border-red-900/50 bg-red-950/40 text-[#e04848] select-none cursor-default"
            aria-label="Down from last session"
          >
            <ArrowDownRight className="h-3.5 w-3.5" strokeWidth={2.2} />
          </span>
        </Tooltip>
      )
    case "same":
    case "new":
    default:
      return null
  }
}

interface ProgressScreenProps {
  logs: WorkoutLog[]
  workoutDays?: WorkoutDay[]
  isLoading?: boolean
  loadError?: string | null
  onRetry?: () => void
  onNavigateToTrain?: () => void
}

export function ProgressScreen({
  logs,
  isLoading = false,
  loadError = null,
  onRetry,
  onNavigateToTrain,
}: ProgressScreenProps) {
  const [today, setToday] = useState(getLocalDateYYYYMMDD)

  // Keep local date current if the tab stays open past midnight
  useEffect(() => {
    const syncDate = () => {
      const current = getLocalDateYYYYMMDD()
      if (current !== today) setToday(current)
    }

    const interval = setInterval(syncDate, 60000)
    window.addEventListener("visibilitychange", syncDate)
    window.addEventListener("focus", syncDate)

    return () => {
      clearInterval(interval)
      window.removeEventListener("visibilitychange", syncDate)
      window.removeEventListener("focus", syncDate)
    }
  }, [today])

  // Find today's logs; if none yet, fall back to the most recent logged session
  const lastSessionDate = useMemo(() => {
    if (!logs || logs.length === 0) return null
    let latest: string | null = null
    for (const log of logs) {
      if (log.performed_at <= today && (latest === null || log.performed_at > latest)) {
        latest = log.performed_at
      }
    }
    return latest
  }, [logs, today])

  const activeSessionDate = useMemo(() => {
    if (!logs || logs.length === 0) return today
    const hasTodayLogs = logs.some((log) => log.performed_at === today)
    return hasTodayLogs ? today : (lastSessionDate ?? today)
  }, [logs, today, lastSessionDate])

  const sessionSubtitle = useMemo(() => {
    const formatted = formatDate(`${activeSessionDate}T12:00:00`)
    if (activeSessionDate === today) return `Today (${formatted})`
    if (activeSessionDate === getOffsetDateYYYYMMDD(-1)) return `Yesterday (${formatted})`
    return `Last session (${formatted})`
  }, [activeSessionDate, today])

  const sessionLogs = useMemo(() => {
    if (!logs || logs.length === 0) return []
    return logs
      .filter((log) => log.performed_at === activeSessionDate)
      .sort((a, b) => a.created_at.localeCompare(b.created_at))
  }, [logs, activeSessionDate])

  const volumeTrendMap = useMemo(
    () => buildExerciseVolumeTrendMap(logs, activeSessionDate),
    [logs, activeSessionDate]
  )

  // Group logs by exercise
  const groupedLogs = useMemo(() => {
    const groups: Map<string, WorkoutLog[]> = new Map()
    for (const log of sessionLogs) {
      const key = createExerciseTrendKey(log.exercise_id)
      const list = groups.get(key)
      if (list) {
        list.push(log)
      } else {
        groups.set(key, [log])
      }
    }
    return Array.from(groups.entries())
  }, [sessionLogs])

  // Compute summary stats across all logs in the active session (only weighted sets count toward kg volume)
  const sessionSummary = useMemo(() => {
    if (groupedLogs.length === 0) return null
    let totalSets = 0
    let totalWeightedVolume = 0

    for (const [, exerciseLogs] of groupedLogs) {
      for (const log of exerciseLogs) {
        const sets = Math.max(0, log.sets ?? 0)
        const weight = Math.max(0, log.weight ?? 0)
        const reps = Math.max(0, log.avg_reps ?? 0)
        totalSets += sets
        if (weight > 0 && reps > 0 && sets > 0) {
          totalWeightedVolume += weight * reps * sets
        }
      }
    }

    return {
      exerciseCount: groupedLogs.length,
      totalSets,
      totalVolume: Math.round(totalWeightedVolume),
    }
  }, [groupedLogs])

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.06 },
    },
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 12 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.3, ease: [0.25, 1, 0.5, 1] } },
  }

  return (
    <div className="w-full max-w-[410px] mx-auto animate-in fade-in duration-300" style={{ WebkitOverflowScrolling: "touch" }}>
      {/* Header */}
      <div className="flex flex-col mb-5 pt-2 sm:pt-4">
        <h1 className="page-title">Progress</h1>
        <p className="text-xs text-zinc-400 font-medium mt-1.5 tracking-[0.01em]">
          {sessionSubtitle}
        </p>
      </div>

      {isLoading ? (
        <div className="space-y-3" aria-label="Loading progress">
          <div className="h-10 rounded-xl border border-zinc-800/70 bg-zinc-900/50 animate-pulse" />
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-[96px] rounded-2xl border border-zinc-800/70 bg-zinc-900/40 animate-pulse" />
          ))}
        </div>
      ) : loadError ? (
        <EmptyStateCard
          icon={AlertTriangle}
          variant="error"
          title="Couldn't load progress"
          description="Check your connection and try again."
          actionLabel={onRetry ? "Retry" : undefined}
          actionIcon={onRetry ? <RefreshCw className="h-3.5 w-3.5 text-zinc-300" /> : undefined}
          onAction={onRetry}
        />
      ) : (
        <>
          {/* Session Summary Strip */}
          {sessionSummary && (
            <div className="surface-card flex items-center gap-2.5 sm:gap-3 px-3 sm:px-4 py-2.5 rounded-xl mb-4 text-[11.5px] sm:text-xs select-none whitespace-nowrap overflow-x-auto hide-scrollbar">
              <div className="flex items-center gap-1.5 flex-shrink-0">
                <span className="font-semibold text-zinc-100 tracking-tight tabular-nums">
                  {sessionSummary.exerciseCount}
                </span>
                <span className="text-zinc-400 font-normal">
                  {sessionSummary.exerciseCount === 1 ? "Exercise" : "Exercises"}
                </span>
              </div>

              <span className="h-3.5 w-px bg-zinc-800 flex-shrink-0" aria-hidden="true" />

              <div className="flex items-center gap-1.5 flex-shrink-0">
                <span className="font-semibold text-zinc-100 tracking-tight tabular-nums">
                  {sessionSummary.totalSets}
                </span>
                <span className="text-zinc-400 font-normal">
                  {sessionSummary.totalSets === 1 ? "Set" : "Sets"}
                </span>
              </div>

              {sessionSummary.totalVolume > 0 && (
                <>
                  <span className="h-3.5 w-px bg-zinc-800 flex-shrink-0" aria-hidden="true" />
                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    <span className="font-semibold text-zinc-100 tracking-tight tabular-nums">
                      {sessionSummary.totalVolume.toLocaleString()}
                    </span>
                    <span className="text-zinc-400 font-normal">
                      <span className="sm:hidden">kg Vol</span>
                      <span className="hidden sm:inline">kg Volume</span>
                    </span>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Detailed Session Breakdown */}
          <motion.div
            className="space-y-2.5"
            initial="hidden"
            animate="visible"
            variants={containerVariants}
          >
            {groupedLogs.length > 0 ? (
              groupedLogs.map(([groupKey, exerciseLogs]) => {
                const latestLog = exerciseLogs[exerciseLogs.length - 1]
                const exerciseName = latestLog.exercise_name
                const sets = exerciseLogs.reduce((sum, l) => sum + Math.max(0, l.sets ?? 0), 0)
                const weight = Math.max(0, latestLog.weight ?? 0)
                const reps = Math.max(0, latestLog.avg_reps ?? 0)
                const trend = volumeTrendMap.get(groupKey)?.trend ?? "new"
                const badge = renderTrendBadge(trend)

                return (
                  <motion.div key={groupKey} variants={itemVariants}>
                    <div className="surface-card relative overflow-visible hover:border-zinc-700/80 transition-colors duration-150">
                      {/* Exercise Header */}
                      <div className="flex items-center justify-between gap-3 px-4 py-2.5 min-h-[42px]">
                        <h3
                          className="text-[14px] font-semibold text-zinc-100 leading-snug tracking-[-0.01em] truncate flex-1 min-w-0"
                          title={exerciseName}
                        >
                          {exerciseName}
                        </h3>

                        {badge ? (
                          <div className="flex-shrink-0">{badge}</div>
                        ) : (
                          <div className="w-6 h-6 flex-shrink-0 opacity-0 pointer-events-none" aria-hidden="true" />
                        )}
                      </div>

                      {/* 3-Column Stats Row */}
                      <div className="grid grid-cols-3 py-2.5 px-3 sm:px-4 border-t border-zinc-800/75 bg-zinc-950/35 rounded-b-2xl">
                        <div className="flex flex-col items-center justify-center">
                          <span className="text-[11px] font-medium tracking-[0.02em] leading-tight text-zinc-400">Weight</span>
                          {weight === 0 ? (
                            <span className="text-[15px] font-bold text-white tracking-tight leading-tight tabular-nums mt-1">
                              BW
                            </span>
                          ) : (
                            <div className="flex items-baseline gap-1 mt-1 leading-tight">
                              <span className="text-[15px] font-bold text-white tracking-tight tabular-nums">
                                {weight}
                              </span>
                              <span className="text-xs font-medium text-zinc-400">kg</span>
                            </div>
                          )}
                        </div>

                        <div className="flex flex-col items-center justify-center">
                          <span className="text-[11px] font-medium tracking-[0.02em] leading-tight text-zinc-400">Reps</span>
                          <span className="text-[15px] font-bold text-white tracking-tight leading-tight tabular-nums mt-1">
                            {reps > 0 ? reps : "-"}
                          </span>
                        </div>

                        <div className="flex flex-col items-center justify-center">
                          <span className="text-[11px] font-medium tracking-[0.02em] leading-tight text-zinc-400">Sets</span>
                          <span className="text-[15px] font-bold text-white tracking-tight leading-tight tabular-nums mt-1">
                            {sets > 0 ? sets : "-"}
                          </span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )
              })
            ) : (
              <EmptyStateCard
                icon={TrendingUp}
                title="Nothing logged yet"
                description="Log a set on Train to track volume and trends."
                actionLabel={onNavigateToTrain ? "Go to Train" : undefined}
                actionIcon={onNavigateToTrain ? <Dumbbell className="h-3.5 w-3.5 text-zinc-400" /> : undefined}
                onAction={onNavigateToTrain}
              />
            )}
          </motion.div>
        </>
      )}
    </div>
  )
}
