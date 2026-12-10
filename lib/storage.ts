// Keys for localStorage
const WORKOUT_SECTION_KEY = 'lastWorkoutSection';
const SELECTED_WORKOUT_KEY = 'selectedWorkout';

export function saveLastWorkoutSection(section: string): void {
  if (typeof window !== 'undefined') {
    localStorage.setItem(WORKOUT_SECTION_KEY, section);
  }
}

export function loadLastWorkoutSection(): string | null {
  if (typeof window !== 'undefined') {
    return localStorage.getItem(WORKOUT_SECTION_KEY);
  }
  return null;
}

export function saveSelectedWorkout(workoutId: string): void {
  if (typeof window !== 'undefined') {
    localStorage.setItem(SELECTED_WORKOUT_KEY, workoutId);
  }
}

export function loadSelectedWorkout(): string | null {
  if (typeof window !== 'undefined') {
    return localStorage.getItem(SELECTED_WORKOUT_KEY);
  }
  return null;
}