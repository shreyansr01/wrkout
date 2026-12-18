"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { AlertTriangle } from "lucide-react"

interface DeletionConfirmationModalProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  itemType: string
  itemName: string
}

export function DeletionConfirmationModal({ 
  isOpen, 
  onClose, 
  onConfirm, 
  itemType,
  itemName
}: DeletionConfirmationModalProps) {
  const getHeading = () => {
    switch (itemType) {
      case 'workout':
        return 'Delete routine'
      case 'day':
        return 'Delete day'
      case 'exercise':
        return 'Remove exercise'
      default:
        return 'Delete item'
    }
  }

  const getMessage = () => {
    switch (itemType) {
      case 'workout':
        return (
          <>
            Delete <span className="font-semibold text-zinc-100">&quot;{itemName}&quot;</span>? This removes its days and exercises.
          </>
        )
      case 'day':
        return (
          <>
            Delete <span className="font-semibold text-zinc-100">&quot;{itemName}&quot;</span>? Its exercises will be removed.
          </>
        )
      case 'exercise':
        return (
          <>
            Remove <span className="font-semibold text-zinc-100">&quot;{itemName}&quot;</span> from this day?
          </>
        )
      default:
        return (
          <>
            Delete <span className="font-semibold text-zinc-100">&quot;{itemName}&quot;</span>?
          </>
        )
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent
        hideCloseButton
        centerMobile={true}
        className="w-[90%] max-w-[340px] overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950/95 p-5 sm:p-6 shadow-[0_24px_64px_rgba(0,0,0,0.85)] backdrop-blur-2xl outline-none select-none mx-auto flex flex-col items-center relative"
      >
        <DialogHeader className="w-full flex flex-col items-center space-y-0 text-center">
          {/* Ambient Crimson Icon Box */}
          <div className="mx-auto mb-3.5 flex h-10 w-10 items-center justify-center rounded-xl border border-red-900/50 bg-red-950/40 shadow-sm">
            <AlertTriangle className="h-5 w-5 text-[#e04848]" strokeWidth={2} aria-hidden="true" />
          </div>
          <DialogTitle className="text-[17px] font-semibold tracking-[-0.02em] text-white text-center w-full">
            {getHeading()}
          </DialogTitle>
          <DialogDescription className="text-[13px] text-zinc-400 text-center w-full mt-1.5 leading-relaxed px-1">
            {getMessage()}
          </DialogDescription>
        </DialogHeader>

        {/* Buttons Row */}
        <div className="flex flex-row justify-between gap-2.5 mt-6 w-full">
          <button
            type="button"
            onClick={onClose}
            className="btn-secondary flex-1 h-10 rounded-xl"
            aria-label="Cancel deletion"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm()
              onClose()
            }}
            className="flex-1 h-10 rounded-xl bg-[#c92a2a] hover:bg-[#dc2626] active:bg-[#b91c1c] px-3 text-xs font-semibold text-white transition-all duration-150 active:scale-[0.98] shadow-sm border-none cursor-pointer"
            aria-label={`Confirm ${itemType} deletion`}
          >
            Delete
          </button>
        </div>
      </DialogContent>
    </Dialog>
  )
}