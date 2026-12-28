import { Plus, X } from 'lucide-react';
import type { SetEntry } from '../../types/models';

type ExerciseFormModalProps = {
  editing: boolean;
  dateLabel: string;
  muscle: string;
  exercise: string;
  sets: SetEntry[];
  entryUnit: 'kg' | 'lb';
  muscleOptions: Record<string, string[]>;
  onClose: () => void;
  onMuscleChange: (muscle: string) => void;
  onExerciseChange: (exercise: string) => void;
  onSetChange: (index: number, key: keyof SetEntry, value: string) => void;
  onRemoveSet: (index: number) => void;
  onAddSet: () => void;
  onSave: () => void;
};

export function ExerciseFormModal({
  editing,
  dateLabel,
  muscle,
  exercise,
  sets,
  entryUnit,
  muscleOptions,
  onClose,
  onMuscleChange,
  onExerciseChange,
  onSetChange,
  onRemoveSet,
  onAddSet,
  onSave,
}: ExerciseFormModalProps) {
  return (
    <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="exercise-form-title">
        <div className="modal-heading">
          <div>
            <div className="eyebrow">{editing ? 'UPDATE ENTRY' : 'NEW ENTRY'}</div>
            <h2 id="exercise-form-title">{editing ? 'Edit exercise' : 'Add exercise'}</h2>
            <p>{dateLabel} · Add your sets below</p>
          </div>
          <button className="icon-button" aria-label="Close exercise form" onClick={onClose}><X /></button>
        </div>

        <div className="form-fields">
          <label>
            Body part
            <select value={muscle} onChange={(event) => onMuscleChange(event.target.value)}>
              {Object.keys(muscleOptions).map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          <label>
            Exercise
            <select value={exercise} onChange={(event) => onExerciseChange(event.target.value)}>
              {muscleOptions[muscle].map((item) => <option key={item}>{item}</option>)}
            </select>
            <small className="exercise-count">{muscleOptions[muscle].length} exercises available</small>
          </label>
        </div>

        <div className="sets-heading">
          <div><b>Sets</b><span>Enter weight and reps for each set</span></div>
          <span className="set-limit">MIN 3 · MAX 5</span>
        </div>
        <div className="set-table">
          <div className="set-row set-head"><span>SET</span><span>WEIGHT ({entryUnit.toUpperCase()})</span><span>REPS</span><span /></div>
          {sets.map((set, index) => (
            <div className="set-row" key={index}>
              <span className="set-index">{index + 1}</span>
              <input aria-label={`Set ${index + 1} weight in ${entryUnit}`} type="number" inputMode="decimal" min="0" step="0.5" placeholder="0" value={set.weight} onChange={(event) => onSetChange(index, 'weight', event.target.value)} />
              <input aria-label={`Set ${index + 1} reps`} type="number" inputMode="numeric" min="1" step="1" placeholder="0" value={set.reps} onChange={(event) => onSetChange(index, 'reps', event.target.value)} />
              <button className="remove-set" aria-label={`Remove set ${index + 1}`} disabled={sets.length <= 3} onClick={() => onRemoveSet(index)}><X size={15} /></button>
            </div>
          ))}
        </div>
        <div className="set-controls">
          <span>{sets.length} of 5 sets</span>
          <button className="text-button" disabled={sets.length >= 5} onClick={onAddSet}><Plus size={15} /> Add set</button>
        </div>
        <div className="modal-actions">
          <button className="secondary-button" onClick={onClose}>Cancel</button>
          <button className="primary-button" onClick={onSave}>{editing ? 'Save changes' : 'Save exercise'}</button>
        </div>
      </div>
    </div>
  );
}
