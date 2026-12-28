import { CalendarDays, Check, ChevronRight, Dumbbell, TrendingUp } from 'lucide-react';
import { Stat } from '../../components/common/Stat';
import type { Store } from '../../types/models';

type MuscleStat = { name: string; exercises: number; sets: number };

type ProgressPageProps = {
  workoutCount: number;
  presentCount: number;
  totalSets: number;
  muscleStats: MuscleStat[];
  store: Store;
  formatShortDate: (date: string) => string;
  formatWeekday: (date: string) => string;
  onOpenDay: (date: string) => void;
};

export function ProgressPage({
  workoutCount,
  presentCount,
  totalSets,
  muscleStats,
  store,
  formatShortDate,
  formatWeekday,
  onOpenDay,
}: ProgressPageProps) {
  const recentWorkouts = Object.entries(store)
    .filter(([, day]) => day.exercises.length > 0)
    .sort(([a], [b]) => b.localeCompare(a))
    .slice(0, 10);

  return (
    <section className="page-panel">
      <div className="eyebrow">YOUR CONSISTENCY</div>
      <h1>Progress<span>.</span></h1>
      <p className="page-intro">A simple look at the work you've put in.</p>

      <div className="stats-grid progress-stats">
        <Stat icon={<CalendarDays />} label="Workout days" value={String(workoutCount)} detail="Days with exercises" />
        <Stat icon={<Check />} label="Present days" value={String(presentCount)} detail="Attendance marked" />
        <Stat icon={<Dumbbell />} label="Total sets" value={String(totalSets)} detail="Across all exercises" />
      </div>

      <div className="panel muscle-panel">
        <div className="panel-heading">
          <div><h2>Muscle group breakdown</h2><p>Exercises and sets recorded for each area.</p></div>
          <span className="range-pill">ALL TIME</span>
        </div>
        {muscleStats.length === 0
          ? <div className="muscle-empty">Your muscle group stats will appear here after you log exercises.</div>
          : <div className="muscle-list">
              {muscleStats.map((item) => (
                <div className="muscle-row" key={item.name}>
                  <div className="muscle-name">
                    <b>{item.name}</b>
                    <span>{item.exercises} {item.exercises === 1 ? 'exercise' : 'exercises'}</span>
                  </div>
                  <div className="muscle-bar">
                    <i style={{ width: `${Math.max(8, item.exercises / Math.max(...muscleStats.map((stat) => stat.exercises)) * 100)}%` }} />
                  </div>
                  <span className="muscle-sets">{item.sets} sets</span>
                </div>
              ))}
            </div>}
      </div>

      <div className="panel history-panel">
        <h2>Recent workout days</h2>
        {recentWorkouts.length === 0
          ? <div className="empty-state">
              <div className="empty-icon"><TrendingUp /></div>
              <b>Your progress starts here</b>
              <p>Save a workout and it will appear in your history.</p>
            </div>
          : recentWorkouts.map(([date, day]) => (
              <button className="history-row" key={date} onClick={() => onOpenDay(date)}>
                <div className="history-date">
                  <b>{formatShortDate(date)}</b>
                  <span>{formatWeekday(date)}</span>
                </div>
                <span>{day.exercises.length} {day.exercises.length === 1 ? 'exercise' : 'exercises'} · {day.exercises.reduce((sum, exercise) => sum + exercise.sets.length, 0)} sets</span>
                <ChevronRight size={17} />
              </button>
            ))}
      </div>
    </section>
  );
}
