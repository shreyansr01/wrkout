"use client";

import { Dumbbell, Plus } from "lucide-react";
import { EmptyStateCard } from "@/components/ui/empty-state-card";
import { WorkoutFilterBar } from "@/components/dashboard/workout-filter-bar";
import { ExerciseItem } from "./exercise-item";
import type { Workout, WorkoutDay } from "@/lib/types";
import { cn, getDisplayWorkoutDays, normalizeDaySlug } from "@/lib/utils";

export interface RoutinesListProps {
  workouts: Workout[];
  workoutDays: WorkoutDay[];
  selectedWorkoutId: string;
  selectedDaySlug: string;
  isEditMode: boolean;
  onSelectWorkout: (workoutId: string) => void;
  onSelectDay: (daySlug: string) => void;
  onOpenAddWorkout: () => void;
  onOpenAddExercise: (workoutId: string, dayId: string) => void;
  onMoveExerciseUp: (dayId: string, index: number) => void;
  onMoveExerciseDown: (dayId: string, index: number) => void;
  onDeleteExercise: (workoutId: string, dayId: string, exerciseId: string, exerciseName: string) => void;
}

export function RoutinesList({
  workouts,
  workoutDays,
  selectedWorkoutId,
  selectedDaySlug,
  isEditMode,
  onSelectWorkout,
  onSelectDay,
  onOpenAddWorkout,
  onOpenAddExercise,
  onMoveExerciseUp,
  onMoveExerciseDown,
  onDeleteExercise,
}: RoutinesListProps) {
  if (workouts.length === 0) {
    return (
      <EmptyStateCard
        icon={Dumbbell}
        title="No routines yet"
        description="Add a split to start logging."
        actionLabel="Create routine"
        actionIcon={<Plus className="h-3.5 w-3.5 text-zinc-400" />}
        onAction={onOpenAddWorkout}
      />
    );
  }

  const activeWorkout = workouts.find((w) => w.id === selectedWorkoutId) || workouts[0];
  const daysForWorkout = getDisplayWorkoutDays(workoutDays, activeWorkout.id);
  const activeDay =
    daysForWorkout.find((d) => normalizeDaySlug(d.day_id) === normalizeDaySlug(selectedDaySlug)) ||
    daysForWorkout[0];
  const canEditExercises = Boolean(activeDay?.id);

  return (
    <div className="space-y-3">
      <WorkoutFilterBar
        days={daysForWorkout}
        selectedDaySlug={activeDay?.day_id.toLowerCase() || selectedDaySlug}
        onSelectDay={onSelectDay}
        workouts={workouts}
        selectedWorkoutId={activeWorkout.id}
        onSelectWorkout={onSelectWorkout}
        showCounts
      />

      <div className="surface-card overflow-hidden">
        {!activeDay ? (
          <div className="py-6 px-4 text-center text-xs text-zinc-400 font-medium select-none">
            No split days yet
          </div>
        ) : (
          <>
            {activeDay.exercises.length > 0 ? (
              <ul className="divide-y divide-zinc-800/60">
                {activeDay.exercises.map((exercise, index) => (
                  <ExerciseItem
                    key={exercise.id}
                    exercise={exercise}
                    index={index}
                    totalExercises={activeDay.exercises.length}
                    dayId={activeDay.id}
                    workoutId={activeWorkout.id}
                    onMoveUp={onMoveExerciseUp}
                    onMoveDown={onMoveExerciseDown}
                    onDelete={onDeleteExercise}
                    isEditMode={isEditMode}
                  />
                ))}
              </ul>
            ) : (
              <div className="py-6 px-4 text-center select-none">
                <p className="text-xs font-medium text-zinc-400">
                  No exercises yet
                </p>
              </div>
            )}

            {canEditExercises && (
              <div className={cn("px-3 pb-3", activeDay.exercises.length > 0 ? "pt-2" : "pt-0")}>
                <button
                  type="button"
                  onClick={() => onOpenAddExercise(activeWorkout.id, activeDay.id)}
                  className="btn-secondary w-full h-9 px-3 rounded-xl gap-1.5"
                >
                  <Plus className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
                  <span>Add exercise</span>
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
