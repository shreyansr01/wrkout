"use client"

import * as React from "react"
import { createPortal } from "react-dom"
import { cn } from "@/lib/utils"

interface TooltipProps {
  label: string
  children: React.ReactNode
  side?: "top" | "bottom"
  align?: "center" | "left" | "right"
  disabled?: boolean
  className?: string
}

/** Minimal portal-rendered hover tooltip so overflow-hidden cards never clip it. */
export function Tooltip({
  label,
  children,
  side = "top",
  align = "center",
  disabled = false,
  className,
}: TooltipProps) {
  const [open, setOpen] = React.useState(false)
  const [coords, setCoords] = React.useState<{ top: number; left: number; transform: string } | null>(null)
  const triggerRef = React.useRef<HTMLSpanElement | null>(null)
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  const updatePosition = React.useCallback(() => {
    const el = triggerRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const gap = 6
    const top = side === "bottom" ? rect.bottom + gap : rect.top - gap

    if (align === "left") {
      setCoords({
        top,
        left: Math.max(8, rect.left),
        transform: side === "bottom" ? "translate(0, 0)" : "translate(0, -100%)",
      })
    } else if (align === "right") {
      setCoords({
        top,
        left: Math.min(window.innerWidth - 8, rect.right),
        transform: side === "bottom" ? "translate(-100%, 0)" : "translate(-100%, -100%)",
      })
    } else {
      setCoords({
        top,
        left: rect.left + rect.width / 2,
        transform: side === "bottom" ? "translate(-50%, 0)" : "translate(-50%, -100%)",
      })
    }
  }, [side, align])

  const handleOpen = () => {
    if (disabled) return
    timerRef.current = setTimeout(() => {
      updatePosition()
      setOpen(true)
    }, 220)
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
    if (!open) return
    const closeOnScroll = () => handleClose()
    window.addEventListener("scroll", closeOnScroll, true)
    window.addEventListener("resize", closeOnScroll)
    return () => {
      window.removeEventListener("scroll", closeOnScroll, true)
      window.removeEventListener("resize", closeOnScroll)
    }
  }, [open])

  React.useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [])

  return (
    <span
      ref={triggerRef}
      className={cn("relative inline-flex items-center", className)}
      onMouseEnter={handleOpen}
      onMouseLeave={handleClose}
      onMouseDown={handleClose}
      onBlur={handleClose}
    >
      {children}
      {open &&
        !disabled &&
        coords &&
        typeof document !== "undefined" &&
        createPortal(
          <span
            role="tooltip"
            style={{
              top: coords.top,
              left: coords.left,
              transform: coords.transform,
            }}
            className="pointer-events-none fixed z-[100] whitespace-nowrap rounded-lg border border-zinc-800 bg-zinc-950/95 px-2 py-1 text-[11px] font-medium text-zinc-200 shadow-[0_8px_24px_rgba(0,0,0,0.65)] backdrop-blur-xl animate-in fade-in-0 duration-100"
          >
            {label}
          </span>,
          document.body
        )}
    </span>
  )
}
