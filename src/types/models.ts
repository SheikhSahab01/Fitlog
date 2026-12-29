export type Status = 'present' | 'missed' | 'holiday';
export type SetEntry = { weight: string; reps: string };
export type ExerciseEntry = {
  id: string;
  muscle: string;
  exercise: string;
  sets: SetEntry[];
  unit?: 'kg' | 'lb';
};
export type DayEntry = {
  status?: Status;
  exercises: ExerciseEntry[];
  note?: string;
};
export type Store = Record<string, DayEntry>;
export type Profile = {
  name: string;
  goal: string;
  height: string;
  weight: string;
  unit: 'kg' | 'lb';
  darkMode: boolean;
  reducedMotion: boolean;
};
