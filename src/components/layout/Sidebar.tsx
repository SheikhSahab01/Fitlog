import { CalendarDays, LayoutDashboard, TrendingUp, UserRound } from 'lucide-react';
import { Logo } from '../common/Logo';

type Page = 'home' | 'workout' | 'progress' | 'profile';

type SidebarProps = {
  page: Page;
  onNavigate: (page: Page) => void;
};

export function Sidebar({ page, onNavigate }: SidebarProps) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <Logo />
        <div><strong>FitLog</strong><span>YOUR GYM DIARY</span></div>
      </div>
      <div className="nav-label">WORKSPACE</div>
      <button className={`nav-item ${page === 'home' ? 'active' : ''}`} onClick={() => onNavigate('home')}>
        <LayoutDashboard size={18} />Overview
      </button>
      <button className={`nav-item ${page === 'workout' ? 'active' : ''}`} onClick={() => onNavigate('workout')}>
        <CalendarDays size={18} />Daily Workout
      </button>
      <button className={`nav-item ${page === 'progress' ? 'active' : ''}`} onClick={() => onNavigate('progress')}>
        <TrendingUp size={18} />Progress
      </button>
      <div className="sidebar-bottom">
        <button className={`nav-item ${page === 'profile' ? 'active' : ''}`} onClick={() => onNavigate('profile')}>
          <UserRound size={18} />Profile & settings
        </button>
      </div>
    </aside>
  );
}
