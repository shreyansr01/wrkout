"use client"

import { useState, useEffect, useRef } from "react"
import { ChevronDown } from "lucide-react"
import { Tooltip } from "@/components/ui/tooltip"
import type { Workout } from "@/lib/types"
import { cn } from "@/lib/utils"

interface RoutineSelectorProps {
  workouts: Workout[]
  selectedWorkoutId: string
  onSelectWorkout: (workoutId: string) => void
  align?: "left" | "right"
}

export function RoutineSelector({
  workouts,
  selectedWorkoutId,
  onSelectWorkout,
  align = "right",
}: RoutineSelectorProps) {
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  const currentWorkout = workouts.find((w) => w.id === selectedWorkoutId)

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  return (
    <div className="relative min-w-0" ref={dropdownRef}>
      <Tooltip label="Switch routine" align={align} disabled={isOpen}>
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          className={cn(
            "px-3 text-xs font-medium text-zinc-200 hover:text-white border backdrop-blur-xl transition-all duration-150 flex items-center justify-between gap-2 cursor-pointer shadow-sm select-none min-w-0",
            align === "left"
              ? "h-8 rounded-xl max-w-[160px] sm:max-w-[190px] bg-zinc-950/60 hover:bg-white/[0.06] border-zinc-800/80 hover:border-zinc-700/80"
              : "h-[34px] rounded-xl max-w-[130px] sm:max-w-[160px] bg-zinc-900/75 hover:bg-white/[0.06] border-zinc-800/80 hover:border-zinc-700/80"
          )}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
        >
          <span className="truncate font-semibold text-zinc-100 text-xs">
            {currentWorkout?.name || "Routine"}
          </span>
          <ChevronDown
            className={cn(
              "h-3.5 w-3.5 text-zinc-400 transition-transform duration-200 flex-shrink-0",
              isOpen && "rotate-180"
            )}
          />
        </button>
      </Tooltip>

      {isOpen && (
        <div
          className={cn(
            "absolute top-full w-44 mt-1.5 z-50 bg-zinc-950/95 border border-zinc-800 backdrop-blur-2xl rounded-xl p-1 shadow-[0_16px_40px_rgba(0,0,0,0.75)] animate-in fade-in-50 zoom-in-95 duration-100",
            align === "left" ? "left-0" : "right-0"
          )}
        >
          <div className="max-h-60 overflow-y-auto py-0.5 space-y-0.5" role="listbox">
            {workouts.map((workout) => {
              const isChecked = workout.id === selectedWorkoutId
              return (
                <button
                  key={workout.id}
                  type="button"
                  role="option"
                  aria-selected={isChecked}
                  onClick={() => {
                    onSelectWorkout(workout.id)
                    setIsOpen(false)
                  }}
                  className={cn(
                    "w-full flex items-center px-3 py-2 text-[13px] rounded-lg transition-colors duration-150 text-left cursor-pointer",
                    isChecked
                      ? "bg-zinc-800/90 text-white font-semibold"
                      : "text-zinc-400 hover:bg-white/[0.06] hover:text-white font-medium"
                  )}
                >
                  <span className="truncate">{workout.name}</span>
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
