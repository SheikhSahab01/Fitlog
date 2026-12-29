import { Trash2 } from 'lucide-react';

type DeleteExerciseDialogProps = {
  onCancel: () => void;
  onConfirm: () => void;
};

export function DeleteExerciseDialog({ onCancel, onConfirm }: DeleteExerciseDialogProps) {
  return (
    <div className="modal-backdrop">
      <div className="confirm-modal" role="dialog" aria-modal="true" aria-labelledby="delete-exercise-title">
        <div className="confirm-icon"><Trash2 /></div>
        <h2 id="delete-exercise-title">Delete exercise?</h2>
        <p>This exercise and its set details will be removed from this day.</p>
        <div className="modal-actions">
          <button className="secondary-button" onClick={onCancel}>Cancel</button>
          <button className="danger-button" onClick={onConfirm}>Delete</button>
        </div>
      </div>
    </div>
  );
}
