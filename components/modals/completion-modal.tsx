"use client"

import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from "@/components/ui/dialog"
import { useEffect, useState } from "react"
import { useHaptics } from "@/hooks/use-haptics"
import { Flame } from "lucide-react"

interface CompletionModalProps {
    isOpen: boolean
    onClose: () => void
    dayTitle?: string
    exerciseCount?: number
    dayColor?: string
}

export function CompletionModal({
    isOpen,
    onClose,
    dayTitle,
    exerciseCount,
    dayColor = "#f59e0b",
}: CompletionModalProps) {
    const [isMounted, setIsMounted] = useState(false)
    const { trigger: haptic } = useHaptics()

    useEffect(() => {
        setIsMounted(true)
        if (isOpen) {
            const timer = setTimeout(() => haptic("success"), 250)
            return () => clearTimeout(timer)
        }
    }, [isOpen, haptic])

    if (!isMounted) return null

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DialogContent
                className="w-[90%] max-w-[340px] overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950/95 p-5 sm:p-6 shadow-[0_24px_64px_rgba(0,0,0,0.85)] backdrop-blur-2xl outline-none select-none mx-auto flex flex-col items-center relative"
                hideCloseButton={true}
                centerMobile={true}
            >
                <DialogHeader className="w-full flex flex-col items-center space-y-0 text-center">
                    <div
                        className="mx-auto mb-3.5 flex h-10 w-10 items-center justify-center rounded-xl border shadow-sm"
                        style={{
                            backgroundColor: `color-mix(in srgb, ${dayColor} 14%, #18181b)`,
                            borderColor: `color-mix(in srgb, ${dayColor} 32%, #27272a)`,
                            color: dayColor,
                        }}
                    >
                        <Flame className="h-5 w-5" strokeWidth={2} />
                    </div>

                    <DialogTitle className="text-[17px] font-semibold tracking-[-0.02em] text-white text-center w-full">
                        {dayTitle ? `${dayTitle} complete` : "Session complete"}
                    </DialogTitle>
                    <DialogDescription className="text-[13px] text-zinc-400 text-center w-full mt-1.5 leading-relaxed">
                        {exerciseCount && exerciseCount > 0
                            ? `All ${exerciseCount} ${exerciseCount === 1 ? "exercise" : "exercises"} logged.`
                            : "Nice work today."}
                    </DialogDescription>
                </DialogHeader>

                <div className="mt-6 w-full">
                    <button
                        type="button"
                        onClick={() => {
                            haptic("light")
                            onClose()
                        }}
                        className="btn-primary w-full h-10 rounded-xl"
                    >
                        Done
                    </button>
                </div>
            </DialogContent>
        </Dialog>
    )
}
