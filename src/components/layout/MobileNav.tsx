import { CalendarDays, LayoutDashboard, TrendingUp, UserRound } from 'lucide-react';

type Page = 'home' | 'workout' | 'progress' | 'profile';

type MobileNavProps = {
  page: Page;
  onNavigate: (page: Page) => void;
};

export function MobileNav({ page, onNavigate }: MobileNavProps) {
  return (
    <nav className="mobile-nav" aria-label="Primary navigation">
      <button className={page === 'home' ? 'active' : ''} onClick={() => onNavigate('home')}>
        <LayoutDashboard /><span>Home</span>
      </button>
      <button className={page === 'workout' ? 'active' : ''} onClick={() => onNavigate('workout')}>
        <CalendarDays /><span>Workout</span>
      </button>
      <button className={page === 'progress' ? 'active' : ''} onClick={() => onNavigate('progress')}>
        <TrendingUp /><span>Progress</span>
      </button>
      <button className={page === 'profile' ? 'active' : ''} onClick={() => onNavigate('profile')}>
        <UserRound /><span>Profile</span>
      </button>
    </nav>
  );
}
