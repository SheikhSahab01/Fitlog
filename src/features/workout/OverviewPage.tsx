import { useState } from 'react';
import { Activity, CalendarDays, Dumbbell, Flame, Plus, Ruler, Target, Weight, X } from 'lucide-react';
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
  onProfileChange: (patch: Partial<Profile>) => void;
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
  onProfileChange,
  onSelectDate,
  onStatusChange,
}: OverviewPageProps) {
  const [metricsOpen, setMetricsOpen] = useState(false);
  const [height, setHeight] = useState(profile.height);
  const [weight, setWeight] = useState(profile.weight);
  const [metricsError, setMetricsError] = useState('');
  const heightValue = Number(profile.height);
  const weightValue = Number(profile.weight);
  const weightInKg = profile.unit === 'lb' ? weightValue * 0.45359237 : weightValue;
  const bmi = heightValue > 0 && weightValue > 0
    ? weightInKg / ((heightValue / 100) ** 2)
    : null;
  const bmiCategory = bmi === null ? '' : bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Fit' : bmi < 30 ? 'Overweight' : 'Obese';
  const bmiCategoryClass = bmi === null ? '' : bmi < 18.5 ? 'underweight' : bmi < 25 ? 'fit' : bmi < 30 ? 'overweight' : 'obese';

  const openMetrics = () => {
    setHeight(profile.height);
    setWeight(profile.weight);
    setMetricsError('');
    setMetricsOpen(true);
  };

  const saveMetrics = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const heightNumber = Number(height);
    const weightNumber = Number(weight);
    if (!height.trim() || !weight.trim() || heightNumber <= 0 || weightNumber <= 0 || !Number.isFinite(heightNumber) || !Number.isFinite(weightNumber)) {
      setMetricsError('Enter a valid height and weight greater than zero.');
      return;
    }
    onProfileChange({ height: height.trim(), weight: weight.trim() });
    setMetricsOpen(false);
  };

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
          <div className="profile-overview-actions">
            {bmi === null ? (
              <button type="button" className="profile-metrics-button" onClick={openMetrics}>
                <Plus size={14} /> Add height & weight
              </button>
            ) : (
              <div className="profile-bmi profile-bmi-corner" aria-label="Body mass index">
                <span>BMI :</span>
                <b>{bmi.toFixed(1)}</b>
                <small className={`profile-bmi-status ${bmiCategoryClass}`}>{bmiCategory}</small>
              </div>
            )}
          </div>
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

      {metricsOpen && (
        <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setMetricsOpen(false); }}>
          <form className="modal profile-metrics-modal" role="dialog" aria-modal="true" aria-labelledby="profile-metrics-title" onSubmit={saveMetrics}>
            <div className="modal-heading">
              <div>
                <div className="eyebrow">YOUR PROFILE</div>
                <h2 id="profile-metrics-title">{profile.height && profile.weight ? 'Update measurements' : 'Add height & weight'}</h2>
                <p>Enter your measurements to calculate BMI.</p>
              </div>
              <button type="button" className="icon-button" aria-label="Close measurements form" onClick={() => setMetricsOpen(false)}><X /></button>
            </div>
            <div className="form-fields profile-metrics-form">
              <label>
                Height
                <div className="profile-input-unit">
                  <input type="number" inputMode="decimal" min="0" step="0.1" value={height} onChange={(event) => setHeight(event.target.value)} placeholder="0" required />
                  <span>cm</span>
                </div>
              </label>
              <label>
                Weight
                <div className="profile-input-unit">
                  <input type="number" inputMode="decimal" min="0" step="0.1" value={weight} onChange={(event) => setWeight(event.target.value)} placeholder="0" required />
                  <span>{profile.unit}</span>
                </div>
              </label>
            </div>
            {metricsError && <div className="auth-message auth-error" role="alert">{metricsError}</div>}
            <div className="modal-actions">
              <button type="button" className="secondary-button" onClick={() => setMetricsOpen(false)}>Cancel</button>
              <button type="submit" className="primary-button">Save measurements</button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
