import { Activity, CalendarDays, Dumbbell, Flame, Ruler, Target, Weight } from 'lucide-react';
import { Stat } from '../../components/common/Stat';
import type { Profile, Status, Store } from '../../types/models';

type OverviewPageProps = {
  profile: Profile;
  workoutCount: number;
  presentCount: number;
  totalSets: number;
  todayIso: string;
  selected: string;
  dates: string[];
  store: Store;
  parseDate: (date: string) => Date;
  defaultStatusForDate: (date: string) => Status | undefined;
  onSelectDate: (date: string) => void;
  onStatusChange: (date: string, status: Status) => void;
};

export function OverviewPage({
  profile,
  workoutCount,
  presentCount,
  totalSets,
  todayIso,
  selected,
  dates,
  store,
  parseDate,
  defaultStatusForDate,
  onSelectDate,
  onStatusChange,
}: OverviewPageProps) {
  return (
    <>
      <section className="welcome">
        <div>
          <div className="eyebrow">YOUR PERSONAL TRAINING SPACE</div>
          <h1>Workout diary<span>.</span></h1>
          <p>Small steps. Stronger every day.</p>
        </div>
        <div className="welcome-icon"><Activity size={31} /></div>
      </section>

      <section className="stats-grid">
        <Stat icon={<CalendarDays />} label="Workout days" value={String(workoutCount)} detail="Days with saved exercises" />
        <Stat icon={<Flame />} label="Attendance" value={String(presentCount)} detail="Days marked present" />
        <Stat icon={<Dumbbell />} label="Total sets" value={String(totalSets)} detail="Sets recorded so far" />
      </section>

      <section className="profile-overview" aria-label="Profile overview">
        <div className="profile-overview-heading">
          <div><span>YOUR PROFILE</span><b>Height, weight & goal</b></div>
          <Target />
        </div>
        <div className="profile-overview-grid">
          <div><span className="profile-overview-icon"><Ruler /></span><span><small>Height</small><b>{profile.height ? `${profile.height} cm` : 'Not set'}</b></span></div>
          <div><span className="profile-overview-icon"><Weight /></span><span><small>Weight</small><b>{profile.weight ? `${profile.weight} ${profile.unit}` : 'Not set'}</b></span></div>
          <div><span className="profile-overview-icon"><Target /></span><span><small>Fitness goal</small><b>{profile.goal}</b></span></div>
        </div>
      </section>

      <section className="panel overview-calendar">
        <div className="panel-heading">
          <div><h2>Daily calendar</h2><p>Your last 30 days, one day at a time.</p></div>
          <span className="range-pill">30 DAYS</span>
        </div>
        <div className="overview-calendar-grid" aria-label="Last 30 days">
          {[...dates].reverse().map((date) => {
            const dayDate = parseDate(date);
            const day = store[date];
            const status = day?.status || defaultStatusForDate(date);
            const label = status || (date === todayIso ? 'today' : 'not marked');
            return (
              <div key={date} className={`overview-calendar-day ${date === selected ? 'selected' : ''} ${date === todayIso ? 'is-today' : ''}`}>
                <button className="overview-calendar-open" type="button" onClick={() => onSelectDate(date)}>
                  <span className="overview-calendar-weekday">{date === todayIso ? 'Today' : dayDate.toLocaleDateString('en-IN', { weekday: 'short' })}</span>
                  <b>{dayDate.toLocaleDateString('en-IN', { day: '2-digit' })}</b>
                  <small>{dayDate.toLocaleDateString('en-IN', { month: 'short' })}</small>
                  <span className={`overview-calendar-status ${status || 'unset'}`}>{label}</span>
                </button>
                <div className="overview-calendar-options" aria-label={`Set status for ${date}`}>
                  <button type="button" className={status === 'present' ? 'chosen' : ''} aria-label="Mark present" title="Present" onClick={() => onStatusChange(date, 'present')}>P</button>
                  <button type="button" className={status === 'missed' ? 'chosen' : ''} aria-label="Mark missed" title="Missed" onClick={() => onStatusChange(date, 'missed')}>M</button>
                  <button type="button" className={status === 'holiday' ? 'chosen' : ''} aria-label="Mark holiday" title="Holiday" onClick={() => onStatusChange(date, 'holiday')}>H</button>
                </div>
              </div>
            );
          })}
        </div>
        <div className="overview-calendar-legend" aria-label="Calendar status abbreviations">
          <span><b>P</b> Present</span>
          <span><b>M</b> Missed</span>
          <span><b>H</b> Holiday</span>
        </div>
      </section>
    </>
  );
}
