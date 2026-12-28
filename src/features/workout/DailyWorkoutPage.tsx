import { ChevronRight, Dumbbell, Pencil, Plus, Trash2 } from 'lucide-react';
import type { DayEntry, ExerciseEntry, Status } from '../../types/models';
import { StatusControls } from './StatusControls';

type DailyWorkoutPageProps = {
  todayIso: string;
  selected: string;
  current: DayEntry;
  isFuture: boolean;
  parseDate: (date: string) => Date;
  formatLongDate: (date: string) => string;
  onStatusChange: (status: Status) => void;
  onOpenForm: () => void;
  onEditExercise: (exercise: ExerciseEntry) => void;
  onDeleteExercise: (id: string) => void;
};

export function DailyWorkoutPage({
  todayIso,
  selected,
  current,
  isFuture,
  parseDate,
  formatLongDate,
  onStatusChange,
  onOpenForm,
  onEditExercise,
  onDeleteExercise,
}: DailyWorkoutPageProps) {
  const selectedDate = parseDate(selected);

  return (
    <section className="page-panel daily-workout-page">
      <div className="eyebrow">DAILY TRAINING</div>
      <h1>Daily workout<span>.</span></h1>
      <p className="page-intro">Mark your status and log exercises for the selected day.</p>

      <div className="daily-workout-grid">
        <section className="panel day-panel">
          <div className="day-heading">
            <div>
              <div className="eyebrow">DAILY WORKOUT</div>
              <h2>{selected === todayIso ? 'Today' : selectedDate.toLocaleDateString('en-IN', { weekday: 'long' })}</h2>
              <p>{formatLongDate(selected)}</p>
            </div>
            <span className={`status-pill ${current.status || 'unset'}`}>
              {current.status ? current.status[0].toUpperCase() + current.status.slice(1) : 'Not marked'}
            </span>
          </div>

          <StatusControls status={current.status} exerciseCount={current.exercises.length} isFuture={isFuture} onStatusChange={onStatusChange} />

          {current.status === 'missed' && (
            <div className="reflection-card missed-reflection">
              <div className="reflection-symbol">↗</div>
              <div><b>One day doesn't define your progress.</b><p>You missed a session, not your goal. Show up again when you're ready.</p><span>“Small steps still move you forward.”</span></div>
            </div>
          )}
          {current.status === 'holiday' && (
            <div className="reflection-card holiday-reflection">
              <div className="reflection-symbol">☼</div>
              <div><b>Rest is part of getting stronger.</b><p>Recovery gives your body time to rebuild. Enjoy your day off without guilt.</p><span>“You don't have to earn your rest.”</span></div>
            </div>
          )}

          <div className="section-divider" />
          <div className="exercise-title">
            <div><h3>Exercises</h3><p>{current.exercises.length} {current.exercises.length === 1 ? 'exercise' : 'exercises'} logged</p></div>
            <button disabled={isFuture || current.status === 'missed' || current.status === 'holiday'} className="primary-button compact" onClick={onOpenForm}>
              <Plus size={16} />Add exercise
            </button>
          </div>

          {current.exercises.length === 0
            ? <div className="empty-state">
                <div className="empty-icon"><Dumbbell size={25} /></div>
                <b>{current.status === 'holiday' ? 'Enjoy your recovery day' : current.status === 'missed' ? 'Ready when you are' : 'No exercises yet'}</b>
                <p>{current.status === 'holiday' ? 'No workout needed today. Recovery is part of the plan.' : current.status === 'missed' ? 'Tomorrow is another chance to get back to it.' : 'Add your first exercise for this day to start your log.'}</p>
                {!isFuture && current.status !== 'missed' && current.status !== 'holiday' && (
                  <button className="text-button" onClick={onOpenForm}>Add an exercise <ChevronRight size={15} /></button>
                )}
              </div>
            : <div className="exercise-list">
                {current.exercises.map((exercise) => (
                  <div className="exercise-card" key={exercise.id}>
                    <div className="exercise-card-head">
                      <div className="exercise-name"><b>{exercise.exercise}</b><span>{exercise.muscle} · {exercise.sets.length} sets</span></div>
                      <div className="exercise-actions">
                        <button aria-label="Edit exercise" onClick={() => onEditExercise(exercise)}><Pencil size={15} /></button>
                        <button aria-label="Delete exercise" onClick={() => onDeleteExercise(exercise.id)}><Trash2 size={15} /></button>
                      </div>
                    </div>
                    <div className="mini-table">
                      <div className="mini-row mini-head"><span>SET</span><span>WEIGHT ({(exercise.unit || 'kg').toUpperCase()})</span><span>REPS</span></div>
                      {exercise.sets.map((set, index) => (
                        <div className="mini-row" key={index}><span>{index + 1}</span><span>{set.weight}</span><span>{set.reps}</span></div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>}
        </section>
      </div>
    </section>
  );
}
