import { CalendarDays, Check, X } from 'lucide-react';
import type { Status } from '../../types/models';

type StatusControlsProps = {
  status?: Status;
  exerciseCount: number;
  isFuture: boolean;
  onStatusChange: (status: Status) => void;
};

export function StatusControls({ status, exerciseCount, isFuture, onStatusChange }: StatusControlsProps) {
  const lockedAfterWorkout = status === 'present' && exerciseCount > 0;

  return (
    <div className="status-row">
      <button disabled={isFuture} onClick={() => onStatusChange('present')} className={`status-button present ${status === 'present' ? 'chosen' : ''}`}>
        <Check size={16} />Present
      </button>
      <button disabled={isFuture || lockedAfterWorkout} onClick={() => onStatusChange('missed')} className={`status-button missed ${status === 'missed' ? 'chosen' : ''}`}>
        <X size={16} />Missed
      </button>
      <button disabled={isFuture || lockedAfterWorkout} onClick={() => onStatusChange('holiday')} className={`status-button holiday ${status === 'holiday' ? 'chosen' : ''}`}>
        <CalendarDays size={16} />Holiday
      </button>
    </div>
  );
}
