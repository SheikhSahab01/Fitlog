import { Download, Settings, Sparkles, UserRound } from 'lucide-react';
import type { Profile } from '../../types/models';

type ProfilePageProps = {
  accountName: string;
  email: string;
  profile: Profile;
  workoutCount: number;
  totalSets: number;
  onProfileChange: (patch: Partial<Profile>) => void;
  onExport: () => void;
  onClear: () => void;
};

export function ProfilePage({
  accountName,
  email,
  profile,
  workoutCount,
  totalSets,
  onProfileChange,
  onExport,
  onClear,
}: ProfilePageProps) {
  return (
    <section className="page-panel profile-page">
      <div className="eyebrow">YOUR SPACE</div>
      <h1>Profile<span>.</span></h1>
      <p className="page-intro">Your details and FitLog preferences, all in one place.</p>

      <div className="profile-hero panel">
        <div className="profile-avatar-large">{accountName.charAt(0).toUpperCase() || 'F'}</div>
        <div>
          <h2>{accountName}</h2>
          <p>{profile.goal}</p>
          <span className="local-pill">PERSONAL ACCOUNT</span>
        </div>
      </div>

      <div className="profile-columns">
        <div className="panel profile-settings-panel">
          <div className="profile-section-title">
            <UserRound />
            <div><b>Personal details</b><span>These details come from your account.</span></div>
          </div>
          <label className="profile-field">
            Display name
            <input value={accountName} disabled />
          </label>
          <label className="profile-field">
            Email
            <input type="email" value={email} disabled />
          </label>
          <label className="profile-field">
            Fitness goal
            <select value={profile.goal} onChange={(event) => onProfileChange({ goal: event.target.value })}>
              <option>Build consistency</option>
              <option>Build strength</option>
              <option>Build muscle</option>
              <option>Improve fitness</option>
              <option>Stay active</option>
            </select>
          </label>
          <div className="profile-metrics">
            <label className="profile-field">
              Height
              <div className="profile-input-unit">
                <input type="number" inputMode="decimal" min="0" step="0.1" value={profile.height} onChange={(event) => onProfileChange({ height: event.target.value })} placeholder="0" />
                <span>cm</span>
              </div>
            </label>
            <label className="profile-field">
              Weight
              <div className="profile-input-unit">
                <input type="number" inputMode="decimal" min="0" step="0.1" value={profile.weight} onChange={(event) => onProfileChange({ weight: event.target.value })} placeholder="0" />
                <span>{profile.unit}</span>
              </div>
            </label>
          </div>

          <div className="section-divider" />
          <div className="profile-section-title">
            <Settings />
            <div><b>App preferences</b><span>Simple settings for your diary.</span></div>
          </div>
          <label className="preference-row">
            <span><b>Weight unit</b><small>Unit shown when recording sets</small></span>
            <select value={profile.unit} onChange={(event) => onProfileChange({ unit: event.target.value as Profile['unit'] })}>
              <option value="kg">Kilograms (kg)</option>
              <option value="lb">Pounds (lb)</option>
            </select>
          </label>
          <div className="preference-row">
            <span><b>Dark appearance</b><small>Use a darker FitLog interface</small></span>
            <input type="checkbox" checked={profile.darkMode} onChange={(event) => onProfileChange({ darkMode: event.target.checked })} />
          </div>
          <div className="preference-row">
            <span><b>Reduce motion</b><small>Minimize interface animations</small></span>
            <input type="checkbox" checked={profile.reducedMotion} onChange={(event) => onProfileChange({ reducedMotion: event.target.checked })} />
          </div>
        </div>

        <div className="profile-settings-panel side-settings">
          <div className="panel data-panel">
            <div className="profile-section-title">
              <Download />
              <div><b>Your data</b><span>Workout entries are saved to your account.</span></div>
            </div>
            <div className="data-summary">
              <div><b>{workoutCount}</b><span>Workout days</span></div>
              <div><b>{totalSets}</b><span>Sets saved</span></div>
            </div>
            <button className="secondary-button full-button" onClick={onExport}>
              <Download size={15} /> Export backup
            </button>
            <div className="section-divider" />
            <div className="setting-row">
              <div><b>Clear workout data</b><p>Delete all workout entries from your account.</p></div>
              <button className="danger-outline" onClick={onClear}>Clear</button>
            </div>
          </div>
          <div className="panel about-panel">
            <div className="profile-section-title">
              <Sparkles />
              <div><b>About FitLog</b><span>Version 1.4 · Your personal gym diary.</span></div>
            </div>
            <p>Made for showing up, one workout at a time.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
