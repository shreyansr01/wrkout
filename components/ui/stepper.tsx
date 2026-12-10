"use client"

import { useEffect, useRef } from "react"
import { Minus, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useAudioFeedback } from "@/hooks/use-audio-feedback"
import { cn } from "@/lib/utils"

interface StepperProps {
  value: number
  onChange: (value: number) => void
  min: number
  max: number
  step?: number
  precision?: number
  zeroLabel?: string
  decreaseLabel?: string
  increaseLabel?: string
  className?: string
  dayColor?: string
  size?: "default" | "large"
}

/** Shared numeric +/- stepper for weights, reps, and sets. */
export function Stepper({
  value,
  onChange,
  min,
  max,
  step = 1,
  precision = 0,
  zeroLabel,
  decreaseLabel = "Decrease value",
  increaseLabel = "Increase value",
  className,
  dayColor,
  size = "default",
}: StepperProps) {
  const { playSound, isPlaying } = useAudioFeedback({ debounceMs: 100 })
  const lastValueRef = useRef(value)

  useEffect(() => {
    lastValueRef.current = value
  }, [value])

  const updateValue = (delta: number) => {
    const rawNext = value + delta
    const rounded = precision > 0 ? Number(rawNext.toFixed(precision)) : rawNext
    const nextValue = Math.min(max, Math.max(min, rounded))

    if (nextValue !== lastValueRef.current) {
      playSound()
      lastValueRef.current = nextValue
      onChange(nextValue)
    }
  }

  const displayValue = zeroLabel && value === 0 ? zeroLabel : value
  const isZeroLabelShown = Boolean(zeroLabel && value === 0)

  return (
    <div
      className={cn(
        "w-full flex items-center justify-between px-1.5 bg-black/40 rounded-xl border border-white/[0.08] transition-all",
        size === "large" ? "h-11" : "h-10",
        className
      )}
    >
      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={() => updateValue(-step)}
        disabled={value <= min}
        className={cn(
          "rounded-md text-zinc-400 hover:text-white hover:bg-white/[0.08] active:bg-white/[0.14] active:scale-90 transition-all duration-150 flex-shrink-0 disabled:opacity-25 disabled:pointer-events-none cursor-pointer",
          size === "large" ? "h-8 w-8" : "h-7 w-7",
          isPlaying && "bg-accent/20 text-accent"
        )}
        aria-label={decreaseLabel}
      >
        <Minus className={cn(size === "large" ? "h-4 w-4" : "h-3.5 w-3.5")} />
      </Button>

      <span
        className={cn(
          "font-bold tracking-tight transition-all select-none text-center px-1 truncate",
          size === "large"
            ? isZeroLabelShown
              ? "text-lg sm:text-xl tracking-normal"
              : "text-xl sm:text-2xl"
            : isZeroLabelShown
              ? "text-sm sm:text-base tracking-normal"
              : "text-base sm:text-lg"
        )}
        style={{ color: dayColor }}
      >
        {displayValue}
      </span>

      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={() => updateValue(step)}
        disabled={value >= max}
        className={cn(
          "rounded-md text-zinc-400 hover:text-white hover:bg-white/[0.08] active:bg-white/[0.14] active:scale-90 transition-all duration-150 flex-shrink-0 disabled:opacity-25 disabled:pointer-events-none cursor-pointer",
          size === "large" ? "h-8 w-8" : "h-7 w-7",
          isPlaying && "bg-accent/20 text-accent"
        )}
        aria-label={increaseLabel}
      >
        <Plus className={cn(size === "large" ? "h-4 w-4" : "h-3.5 w-3.5")} />
      </Button>
    </div>
  )
}
