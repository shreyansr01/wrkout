"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

interface TooltipProps {
  label: string
  children: React.ReactNode
  side?: "top" | "bottom"
  align?: "center" | "left" | "right"
  disabled?: boolean
  className?: string
}

/** Minimal hover tooltip for icon buttons and compact controls. */
export function Tooltip({
  label,
  children,
  side = "top",
  align = "center",
  disabled = false,
  className,
}: TooltipProps) {
  const [open, setOpen] = React.useState(false)
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  const handleOpen = () => {
    if (disabled) return
    timerRef.current = setTimeout(() => setOpen(true), 220)
  }

  const handleClose = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current)
      timerRef.current = null
    }
    setOpen(false)
  }

  React.useEffect(() => {
    if (disabled) handleClose()
  }, [disabled])

  React.useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [])

  const positionClasses =
    side === "bottom" ? "top-full mt-1.5" : "bottom-full mb-1.5"

  const alignClasses =
    align === "left"
      ? "left-0"
      : align === "right"
        ? "right-0"
        : "left-1/2 -translate-x-1/2"

  return (
    <span
      className={cn("relative inline-flex items-center", className)}
      onMouseEnter={handleOpen}
      onMouseLeave={handleClose}
      onMouseDown={handleClose}
      onBlur={handleClose}
    >
      {children}
      {open && !disabled && (
        <span
          role="tooltip"
          className={cn(
            "pointer-events-none absolute z-50 whitespace-nowrap rounded-lg border border-zinc-800 bg-zinc-950/95 px-2 py-1 text-[11px] font-medium text-zinc-200 shadow-[0_8px_24px_rgba(0,0,0,0.65)] backdrop-blur-xl animate-in fade-in-0 zoom-in-95 duration-100",
            positionClasses,
            alignClasses
          )}
        >
          {label}
        </span>
      )}
    </span>
  )
}
