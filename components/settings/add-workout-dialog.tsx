"use client";

import { Plus } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

export interface AddWorkoutDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  workoutName: string;
  onWorkoutNameChange: (name: string) => void;
  onAddWorkout: () => void;
}

export function AddWorkoutDialog({
  open,
  onOpenChange,
  workoutName,
  onWorkoutNameChange,
  onAddWorkout,
}: AddWorkoutDialogProps) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!workoutName.trim()) return;
    onAddWorkout();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        hideCloseButton
        centerMobile
        className="w-[90%] max-w-[340px] overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950/95 p-5 sm:p-6 shadow-[0_24px_64px_rgba(0,0,0,0.85)] backdrop-blur-2xl outline-none select-none mx-auto flex flex-col items-center"
      >
        <DialogHeader className="w-full flex flex-col items-center space-y-0 text-center">
          <div className="mx-auto mb-3.5 flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900/80 text-zinc-300 shadow-sm">
            <Plus className="h-5 w-5" strokeWidth={2} />
          </div>
          <DialogTitle className="text-[17px] font-semibold tracking-[-0.02em] text-white text-center w-full">
            New routine
          </DialogTitle>
          <DialogDescription className="text-[13px] text-zinc-400 text-center w-full mt-1 leading-relaxed">
            Give your split a name.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="w-full mt-4 space-y-4">
          <div>
            <Label htmlFor="workout-name" className="sr-only">
              Routine name
            </Label>
            <Input
              id="workout-name"
              aria-label="Routine name"
              value={workoutName}
              onChange={(e) => onWorkoutNameChange(e.target.value)}
              placeholder="PPL Split, Upper Lower..."
              className="h-10 rounded-xl border-zinc-800 bg-zinc-900/60 px-3.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-600 focus:ring-1 focus:ring-zinc-600/50 w-full transition-colors"
              autoFocus
            />
          </div>

          <div className="flex flex-row justify-between gap-2.5 w-full">
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="btn-secondary flex-1 h-10 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!workoutName.trim()}
              className="btn-primary flex-1 h-10 rounded-xl px-3 disabled:opacity-25"
            >
              Create
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
