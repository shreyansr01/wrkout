"use client"

import React, { useState, useEffect, useCallback, useRef } from "react"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { useAuth } from "@/lib/auth"
import { motion, useMotionValue, useTransform } from "framer-motion"
import { ArrowLeft, ArrowRight } from "lucide-react"
import { cn } from "@/lib/utils"
import { ONBOARDING_STEPS } from "./onboarding-steps"

interface OnboardingGuideProps {
  isOpen: boolean
  onClose: () => void
}

export function OnboardingGuide({ isOpen, onClose }: OnboardingGuideProps) {
  const [currentStep, setCurrentStep] = useState(0)
  const { user } = useAuth()

  const touchStartX = useRef<number | null>(null)
  const touchEndX = useRef<number | null>(null)
  const minSwipeDistance = 45

  const dragX = useMotionValue(0)
  const dragOpacity = useTransform(dragX, [-120, 0, 120], [0.65, 1, 0.65])

  useEffect(() => {
    if (isOpen) setCurrentStep(0)
  }, [isOpen])

  const handlePrev = useCallback(() => {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1)
    }
  }, [currentStep])

  const handleComplete = useCallback(() => {
    if (user?.id) {
      localStorage.setItem(`onboarding-completed-${user.id}`, "true")
    }
    onClose()
  }, [user?.id, onClose])

  const handleNext = useCallback(() => {
    if (currentStep < ONBOARDING_STEPS.length - 1) {
      setCurrentStep((prev) => prev + 1)
    } else {
      handleComplete()
    }
  }, [currentStep, handleComplete])

  const onTouchStart = (e: React.TouchEvent) => {
    touchEndX.current = null
    touchStartX.current = e.targetTouches[0].clientX
  }

  const onTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.targetTouches[0].clientX
    if (touchStartX.current !== null && touchEndX.current !== null) {
      dragX.set(touchEndX.current - touchStartX.current)
    }
  }

  const onTouchEnd = () => {
    if (!touchStartX.current || !touchEndX.current) return

    const distance = touchStartX.current - touchEndX.current
    if (distance > minSwipeDistance) {
      handleNext()
    } else if (distance < -minSwipeDistance) {
      handlePrev()
    }

    dragX.set(0)
  }

  const currentData = ONBOARDING_STEPS[currentStep]
  const isLast = currentStep === ONBOARDING_STEPS.length - 1
  const isFirst = currentStep === 0

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent
        hideCloseButton
        centerMobile={true}
        className="w-[calc(100%-1.5rem)] max-w-[360px] overflow-hidden rounded-2xl border border-zinc-800/90 bg-zinc-950/95 p-0 shadow-[0_24px_60px_rgba(0,0,0,0.85)] backdrop-blur-2xl outline-none select-none my-auto"
      >
        <DialogTitle className="sr-only">Onboarding Guide</DialogTitle>

        <div className="absolute top-3.5 left-6 right-6 z-10 flex gap-2">
          {ONBOARDING_STEPS.map((step, index) => (
            <div key={step.id} className="h-1 flex-1 overflow-hidden rounded-full bg-zinc-800/80">
              <motion.div
                className={cn("h-full", step.barClass)}
                initial={{ width: "0%" }}
                animate={{
                  width: index <= currentStep ? "100%" : "0%",
                }}
                transition={{ duration: 0.35, ease: "easeInOut" }}
              />
            </div>
          ))}
        </div>

        <motion.div
          className="relative flex min-h-[385px] max-h-[82dvh] flex-col overflow-hidden pt-7 sm:max-h-[75vh]"
          style={{ opacity: dragOpacity }}
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={onTouchEnd}
        >
          <div className="relative flex-1 overflow-hidden">
            <motion.div
              className="flex h-full w-full touch-none"
              animate={{ x: `-${currentStep * 100}%` }}
              transition={{ type: "spring", stiffness: 300, damping: 28 }}
            >
              {ONBOARDING_STEPS.map((step) => {
                const StepIcon = step.icon
                return (
                  <div
                    key={step.id}
                    className="flex h-full w-full shrink-0 flex-col px-6 pb-2 pt-5 text-center"
                  >
                    <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-2xl border border-zinc-800/90 bg-zinc-900/80 shadow-sm">
                      <StepIcon className={cn("h-5 w-5", step.iconClass)} />
                    </div>

                    <div className="space-y-1 mb-4 select-none">
                      <h2 className="text-lg sm:text-xl font-extrabold tracking-tight text-white">
                        {step.title}
                      </h2>
                      <p className="mx-auto max-w-[290px] w-full px-2 text-xs font-medium leading-snug text-zinc-400 text-center">
                        {step.description}
                      </p>
                    </div>

                    <div className="flex-1 flex items-center justify-center py-0.5">
                      <div className="w-full">{step.content}</div>
                    </div>
                  </div>
                )
              })}
            </motion.div>
          </div>

          <div className="px-6 pb-5 pt-3">
            <div className="grid grid-cols-[72px_1fr_72px] items-center gap-2">
              {isFirst ? (
                <button
                  onClick={handleComplete}
                  className="justify-self-start flex h-8 items-center justify-center rounded-full border border-zinc-800 bg-zinc-900/80 px-3.5 text-xs font-semibold text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-zinc-200 cursor-pointer active:scale-95"
                >
                  Skip
                </button>
              ) : (
                <motion.button
                  onClick={handlePrev}
                  whileTap={{ scale: 0.94 }}
                  className="justify-self-start flex h-8 w-8 items-center justify-center rounded-full border border-zinc-800 bg-zinc-900/80 text-zinc-300 transition-colors hover:bg-zinc-800 hover:text-white cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                </motion.button>
              )}

              <div className="flex justify-center gap-2">
                {ONBOARDING_STEPS.map((_, index) => {
                  const isActive = index === currentStep
                  return (
                    <button
                      key={index}
                      onClick={() => setCurrentStep(index)}
                      className="relative h-1.5 focus:outline-none cursor-pointer"
                      style={{ width: isActive ? "18px" : "6px" }}
                      aria-label={`Go to step ${index + 1}`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="activeDot"
                          className={cn("absolute inset-0 rounded-full", currentData.barClass)}
                          transition={{ type: "spring", stiffness: 320, damping: 24 }}
                        />
                      )}
                      <span
                        className={cn(
                          "absolute inset-0 rounded-full transition-colors duration-300",
                          isActive ? "opacity-0" : "bg-zinc-800 hover:bg-zinc-700"
                        )}
                      />
                    </button>
                  )
                })}
              </div>

              <motion.button
                onClick={handleNext}
                whileTap={{ scale: 0.95 }}
                className={cn(
                  "justify-self-end flex h-8 items-center justify-center gap-1 rounded-full px-3.5 text-xs font-bold transition-all duration-200 cursor-pointer active:scale-95 shadow-sm",
                  currentData.buttonClass,
                  currentData.buttonTextClass
                )}
              >
                <span>{isLast ? "Start" : "Next"}</span>
                {!isLast && <ArrowRight className="h-3 w-3" />}
              </motion.button>
            </div>
          </div>
        </motion.div>
      </DialogContent>
    </Dialog>
  )
}
