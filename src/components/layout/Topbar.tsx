import { LogOut } from 'lucide-react';
import { Logo } from '../common/Logo';

type Page = 'home' | 'workout' | 'progress' | 'profile';

type TopbarProps = {
  page: Page;
  accountName: string;
  today: Date;
  onOpenProfile: () => void;
  onLogout: () => Promise<void>;
};

export function Topbar({ page, accountName, today, onOpenProfile, onLogout }: TopbarProps) {
  const pageLabel = page === 'home' ? 'Overview' : page === 'workout' ? 'Daily Workout' : page === 'progress' ? 'Progress' : 'Profile';

  return (
    <header className="topbar">
      <div className="mobile-brand"><Logo /><b>FitLog</b></div>
      <div className="breadcrumb">Workspace <span>/</span> {pageLabel}</div>
      <div className="top-actions">
        <span className="today-chip">
          <span className="live-dot" />
          {today.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}
        </span>
        <button className="avatar small profile-shortcut" aria-label="Open profile" onClick={onOpenProfile}>
          {accountName.charAt(0).toUpperCase() || 'F'}
        </button>
        <button className="logout-button" type="button" aria-label="Sign out" title="Sign out" onClick={() => void onLogout()}>
          <LogOut size={16} />
        </button>
      </div>
    </header>
  );
}
