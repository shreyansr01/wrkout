"use client"

import type React from "react"
import type { LucideProps } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface EmptyStateCardProps {
  icon: React.ComponentType<LucideProps>
  title: string
  description: string
  actionLabel?: string
  actionIcon?: React.ReactNode
  onAction?: () => void
  secondaryActionLabel?: string
  onSecondaryAction?: () => void
  accentColor?: string
  variant?: "default" | "error"
  className?: string
}

/** Shared dark-glass empty and fallback state card across all screens. */
export function EmptyStateCard({
  icon: Icon,
  title,
  description,
  actionLabel,
  actionIcon,
  onAction,
  secondaryActionLabel,
  onSecondaryAction,
  accentColor,
  variant = "default",
  className,
}: EmptyStateCardProps) {
  const isError = variant === "error"

  const iconBoxStyle = accentColor
    ? {
        backgroundColor: `color-mix(in srgb, ${accentColor} 14%, #18181b)`,
        borderColor: `color-mix(in srgb, ${accentColor} 28%, #27272a)`,
        color: accentColor,
      }
    : undefined

  return (
    <div
      className={cn(
        "surface-empty flex flex-col items-center justify-center p-8 text-center min-h-[280px] select-none",
        className
      )}
    >
      <div
        className={cn(
          "w-12 h-12 rounded-2xl flex items-center justify-center mb-4 border shadow-sm transition-colors",
          !accentColor &&
            (isError
              ? "border-red-900/50 bg-red-950/40 text-[#e04848]"
              : "border-zinc-800 bg-zinc-900/80 text-zinc-400")
        )}
        style={iconBoxStyle}
      >
        <Icon className="h-5 w-5" strokeWidth={1.8} />
      </div>

      <h3 className="text-[15px] font-semibold text-zinc-100 mb-1.5 tracking-[-0.015em] leading-snug">
        {title}
      </h3>

      <p className="text-zinc-400 text-xs max-w-[260px] mb-5 leading-relaxed font-normal">
        {description}
      </p>

      {(onAction || onSecondaryAction) && (
        <div className="flex items-center justify-center gap-2.5">
          {onSecondaryAction && secondaryActionLabel && (
            <Button
              type="button"
              onClick={onSecondaryAction}
              className="btn-secondary h-9 px-3.5 rounded-xl"
            >
              {secondaryActionLabel}
            </Button>
          )}
          {onAction && actionLabel && (
            <Button
              type="button"
              onClick={onAction}
              className="btn-secondary h-9 px-4 rounded-xl gap-1.5"
            >
              {actionIcon}
              <span>{actionLabel}</span>
            </Button>
          )}
        </div>
      )}
    </div>
  )
}
