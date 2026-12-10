"use client";

import { ChevronDown, Dumbbell, Plus, Trash2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ExerciseItem } from "./exercise-item";
import type { Workout, WorkoutDay } from "@/lib/types";
import { cn, formatDayTitle, sortWorkoutDays } from "@/lib/utils";

export interface RoutinesListProps {
  workouts: Workout[];
  workoutDays: WorkoutDay[];
  expandedWorkouts: Record<string, boolean>;
  expandedDays: Record<string, boolean>;
  isEditMode: boolean;
  onToggleWorkout: (workoutId: string) => void;
  onToggleDay: (dayKey: string) => void;
  onDeleteWorkout: (workoutId: string, workoutName: string) => void;
  onOpenAddWorkout: () => void;
  onOpenAddExercise: (workoutId: string, dayId: string) => void;
  onMoveExerciseUp: (dayId: string, index: number) => void;
  onMoveExerciseDown: (dayId: string, index: number) => void;
  onDeleteExercise: (workoutId: string, dayId: string, exerciseId: string, exerciseName: string) => void;
}

export function RoutinesList({
  workouts,
  workoutDays,
  expandedWorkouts,
  expandedDays,
  isEditMode,
  onToggleWorkout,
  onToggleDay,
  onDeleteWorkout,
  onOpenAddWorkout,
  onOpenAddExercise,
  onMoveExerciseUp,
  onMoveExerciseDown,
  onDeleteExercise,
}: RoutinesListProps) {
  if (workouts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-8 px-4 text-center rounded-2xl border border-zinc-800/80 bg-zinc-900/40 backdrop-blur-md select-none">
        <div className="w-12 h-12 rounded-2xl border border-zinc-800/90 bg-zinc-900/80 flex items-center justify-center mb-3.5 shadow-sm text-zinc-400">
          <Dumbbell className="h-5 w-5 text-zinc-400" strokeWidth={1.8} />
        </div>
        <h3 className="text-base font-bold text-zinc-100 mb-1 tracking-tight">No routines yet</h3>
        <p className="text-xs text-zinc-400 mb-4 max-w-xs mx-auto leading-relaxed font-medium">
          Create your first routine to start tracking.
        </p>
        <Button
          size="sm"
          onClick={onOpenAddWorkout}
          className="h-8 px-3.5 text-xs font-semibold rounded-xl bg-zinc-800/90 hover:bg-zinc-700 text-zinc-100 border border-zinc-700/70 shadow-sm transition-all flex items-center gap-1.5 active:scale-95 cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5 text-zinc-400" />
          <span>Create Routine</span>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {workouts.map((workout) => {
        const daysForWorkout = sortWorkoutDays(
          workoutDays.filter((day) => day.workout_id === workout.id)
        );
        const isExpanded = expandedWorkouts[workout.id];

        return (
          <motion.div
            key={workout.id}
            layout
            className="group relative bg-zinc-900/90 hover:bg-zinc-900/95 border border-zinc-800 rounded-2xl transition-all duration-200 overflow-hidden shadow-sm"
          >
            <div
              className="flex items-center justify-between py-3 px-3.5 cursor-pointer select-none"
              onClick={() => onToggleWorkout(workout.id)}
            >
              <span className="font-bold text-zinc-100 text-sm tracking-tight">
                {workout.name}
              </span>

              <div className="flex items-center gap-2">
                {isEditMode && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteWorkout(workout.id, workout.name);
                    }}
                    className="h-7 w-7 text-zinc-400 hover:text-red-400 hover:bg-red-950/40 border border-transparent hover:border-red-900/40 rounded-lg transition-all"
                    aria-label={`Delete ${workout.name} routine`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                )}
                <ChevronDown
                  className={cn(
                    "h-4 w-4 text-zinc-400 transition-transform duration-200",
                    isExpanded && "rotate-180"
                  )}
                />
              </div>
            </div>

            <AnimatePresence>
              {isExpanded && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3, ease: "easeInOut" }}
                  className="border-t border-zinc-800/80"
                >
                  <div className="p-3 sm:p-3.5">
                    {daysForWorkout.length > 0 ? (
                      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
                        {daysForWorkout.map((day) => {
                          const dayKey = `${workout.id}-${day.id}`;
                          const isDayExpanded = expandedDays[dayKey];

                          return (
                            <div
                              key={dayKey}
                              className="relative rounded-xl border border-zinc-700/60 bg-zinc-800/70 hover:bg-zinc-800/90 transition-colors overflow-hidden"
                            >
                              <div
                                className="flex items-center justify-between py-2.5 px-3.5 cursor-pointer hover:bg-zinc-700/30 transition-colors"
                                onClick={() => onToggleDay(dayKey)}
                              >
                                <p className="text-sm font-semibold text-zinc-100 truncate leading-tight pr-2">
                                  {formatDayTitle(day.day_id, day.name)}
                                </p>
                                <ChevronDown
                                  className={cn(
                                    "h-3.5 w-3.5 text-zinc-500 transition-transform duration-200 flex-shrink-0",
                                    isDayExpanded && "rotate-180"
                                  )}
                                />
                              </div>

                              <AnimatePresence>
                                {isDayExpanded && (
                                  <motion.div
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: "auto", opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    transition={{ duration: 0.2 }}
                                    className="border-t border-zinc-700/50"
                                  >
                                    <div className="p-1">
                                      {day.exercises.length > 0 ? (
                                        <ul className="divide-y divide-zinc-700/30">
                                          {day.exercises.map((exercise, index) => (
                                            <ExerciseItem
                                              key={exercise.id}
                                              exercise={exercise}
                                              index={index}
                                              totalExercises={day.exercises.length}
                                              dayId={day.id}
                                              workoutId={workout.id}
                                              onMoveUp={onMoveExerciseUp}
                                              onMoveDown={onMoveExerciseDown}
                                              onDelete={onDeleteExercise}
                                              isEditMode={isEditMode}
                                            />
                                          ))}
                                        </ul>
                                      ) : (
                                        <div className="py-2.5 text-center text-xs text-zinc-500 font-medium">
                                          No exercises added yet
                                        </div>
                                      )}

                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          onOpenAddExercise(workout.id, day.id);
                                        }}
                                        className="w-full flex items-center gap-2 py-2 px-2.5 mt-0.5 rounded-lg text-xs font-medium text-zinc-400 hover:text-zinc-100 hover:bg-zinc-700/25 transition-all cursor-pointer group/add"
                                      >
                                        <Plus className="h-3.5 w-3.5 text-zinc-500 group-hover/add:text-zinc-300 transition-colors" />
                                        <span>Add exercise</span>
                                      </button>
                                    </div>
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="text-center py-6 rounded-xl border border-zinc-800/70 bg-zinc-900/30 select-none">
                        <p className="text-xs text-zinc-400 font-medium">No days in this routine</p>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        );
      })}
    </div>
  );
}
