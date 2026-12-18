"use client";

import { memo } from "react";
import { Button } from "@/components/ui/button";
import { Tooltip } from "@/components/ui/tooltip";
import { ArrowUp, ArrowDown, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { WorkoutExercise } from "@/lib/types";

export interface ExerciseItemProps {
  exercise: WorkoutExercise;
  index: number;
  totalExercises: number;
  dayId: string;
  workoutId: string;
  onMoveUp: (dayId: string, index: number) => void;
  onMoveDown: (dayId: string, index: number) => void;
  onDelete: (workoutId: string, dayId: string, exerciseId: string, exerciseName: string) => void;
  isEditMode: boolean;
}

export const ExerciseItem = memo(function ExerciseItem({
  exercise,
  index,
  totalExercises,
  dayId,
  workoutId,
  onMoveUp,
  onMoveDown,
  onDelete,
  isEditMode,
}: ExerciseItemProps) {
  return (
    <li
      className={cn(
        "flex items-center justify-between gap-2 py-2.5 px-3.5 transition-colors duration-150",
        !isEditMode && "hover:bg-white/[0.025]"
      )}
    >
      <div className="flex items-center gap-2.5 min-w-0 flex-1">
        {isEditMode ? (
          <div className="flex items-center gap-0.5 flex-shrink-0">
            <Tooltip label="Move up" align="left" disabled={index === 0}>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => onMoveUp(dayId, index)}
                disabled={index === 0}
                className="h-7 w-7 p-0 rounded-lg transition-all duration-150 text-zinc-400 hover:text-white hover:bg-white/[0.08] active:scale-95 disabled:opacity-20"
                aria-label={`Move ${exercise.name} up`}
              >
                <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            </Tooltip>
            <Tooltip label="Move down" align="left" disabled={index === totalExercises - 1}>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => onMoveDown(dayId, index)}
                disabled={index === totalExercises - 1}
                className="h-7 w-7 p-0 rounded-lg transition-all duration-150 text-zinc-400 hover:text-white hover:bg-white/[0.08] active:scale-95 disabled:opacity-20"
                aria-label={`Move ${exercise.name} down`}
              >
                <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            </Tooltip>
          </div>
        ) : (
          <div className="h-1.5 w-1.5 rounded-full bg-zinc-600 flex-shrink-0 ml-0.5" />
        )}
        <span className="text-[13.5px] font-medium text-zinc-200 tracking-[-0.01em] leading-snug truncate" title={exercise.name}>
          {exercise.name}
        </span>
      </div>
      {isEditMode && (
        <Tooltip label="Remove" align="right">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onDelete(workoutId, dayId, exercise.id, exercise.name)}
            className="h-7 w-7 p-0 rounded-lg flex-shrink-0 transition-all duration-150 text-zinc-400 hover:bg-red-950/40 hover:text-[#e04848] border border-transparent hover:border-red-900/45 active:scale-95"
            aria-label={`Delete ${exercise.name} exercise`}
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
        </Tooltip>
      )}
    </li>
  );
});

ExerciseItem.displayName = "ExerciseItem";
