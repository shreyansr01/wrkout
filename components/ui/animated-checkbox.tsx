"use client"

import * as React from "react"
import * as CheckboxPrimitive from "@radix-ui/react-checkbox"
import { Check } from "lucide-react"
import { cn } from "@/lib/utils"

const AnimatedCheckbox = React.forwardRef<
  React.ElementRef<typeof CheckboxPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root> & {
    dayColor?: string
    onClick?: () => void
  }
>(({ className, dayColor, checked, onClick, ...props }, ref) => {
  const checkboxColor = dayColor || `hsl(var(--accent))`

  return (
    <div className="relative flex items-center justify-center" onClick={onClick}>
      <CheckboxPrimitive.Root
        ref={ref}
        className={cn(
          "peer h-5 w-5 shrink-0 rounded-[6px] border transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer",
          checked
            ? "animate-checkbox-subtle shadow-sm"
            : "border-zinc-700 hover:border-zinc-500 bg-zinc-950/60 hover:bg-white/[0.06]",
          className,
        )}
        style={{
          backgroundColor: checked ? checkboxColor : undefined,
          borderColor: checked ? checkboxColor : undefined,
        }}
        checked={checked}
        {...props}
      >
        <CheckboxPrimitive.Indicator
          className={cn(
            "flex items-center justify-center transition-all duration-200",
            checked ? "scale-100 opacity-100" : "scale-0 opacity-0",
          )}
        >
          <Check className="h-3.5 w-3.5 stroke-[3.5px] text-zinc-950" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" />
        </CheckboxPrimitive.Indicator>
      </CheckboxPrimitive.Root>
      {/* Touch target overlay for better mobile accessibility */}
      <div className="absolute inset-0 -m-2 min-touch-target" />
    </div>
  )
})
AnimatedCheckbox.displayName = "AnimatedCheckbox"

export { AnimatedCheckbox }
