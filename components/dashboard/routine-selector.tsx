"use client"

import { useState, useEffect, useRef } from "react"
import { ChevronDown } from "lucide-react"
import type { Workout } from "@/lib/types"
import { cn } from "@/lib/utils"

interface RoutineSelectorProps {
  workouts: Workout[]
  selectedWorkoutId: string
  onSelectWorkout: (workoutId: string) => void
}

export function RoutineSelector({
  workouts,
  selectedWorkoutId,
  onSelectWorkout,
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
    <div className="relative flex-shrink-0" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="h-[34px] px-2.5 rounded-xl text-xs font-medium text-zinc-300 hover:text-white bg-zinc-900/70 hover:bg-zinc-800/70 border border-zinc-800/70 backdrop-blur-xl transition-all flex items-center justify-between gap-1.5 cursor-pointer max-w-[125px] sm:max-w-[150px] shadow-sm select-none"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        <span className="truncate font-semibold text-zinc-200 text-[11px] sm:text-xs">
          {currentWorkout?.name || "Routine"}
        </span>
        <ChevronDown
          className={cn(
            "h-3.5 w-3.5 text-zinc-400 transition-transform duration-200 flex-shrink-0",
            isOpen && "rotate-180"
          )}
        />
      </button>

      {isOpen && (
        <div className="absolute top-full right-0 w-44 mt-1.5 z-50 bg-zinc-900 border border-zinc-700/90 rounded-xl p-1 shadow-2xl animate-in fade-in-50 zoom-in-95 duration-100">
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
                    "w-full flex items-center px-3 py-2 text-xs rounded-lg transition-colors text-left",
                    isChecked
                      ? "bg-zinc-800 text-white font-semibold"
                      : "text-zinc-400 hover:bg-zinc-800/60 hover:text-white font-medium"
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
