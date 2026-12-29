import { useEffect, useState } from 'react';
import { Activity, ArrowRight, BarChart3, CalendarDays, Clock3, Cloud, Download, Dumbbell, Flame, HeartPulse, PlusSquare, ShieldCheck, Share2, Sparkles, Target, TrendingUp, UsersRound, Zap } from 'lucide-react';
import { AuthModal, type AuthMode, type SignupStep } from './AuthModal';
import './landing.css';

type LandingPageProps = {
  mode: AuthMode;
  email: string;
  password: string;
  confirmPassword: string;
  signupStep: SignupStep;
  initialAuthOpen: boolean;
  submitting: boolean;
  error: string;
  message: string;
  onEmailChange: (email: string) => void;
  onPasswordChange: (password: string) => void;
  onConfirmPasswordChange: (password: string) => void;
  onModeChange: (mode: AuthMode) => void;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
};

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
};

export function LandingPage({
  mode,
  email,
  password,
  confirmPassword,
  signupStep,
  initialAuthOpen,
  submitting,
  error,
  message,
  onEmailChange,
  onPasswordChange,
  onConfirmPasswordChange,
  onModeChange,
  onSubmit,
}: LandingPageProps) {
  const [authOpen, setAuthOpen] = useState(false);
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(null);
  const [showAndroidHelp, setShowAndroidHelp] = useState(false);
  const [isAndroid] = useState(() => /Android/i.test(navigator.userAgent));
  const [isIOS] = useState(() => /iPad|iPhone|iPod/i.test(navigator.userAgent)
    || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));
  const [isStandalone, setIsStandalone] = useState(() => window.matchMedia('(display-mode: standalone)').matches
    || Boolean((navigator as Navigator & { standalone?: boolean }).standalone));

  useEffect(() => {
    if (initialAuthOpen) {
      setAuthOpen(true);
      return;
    }
    const timer = window.setTimeout(() => setAuthOpen(true), 10000);
    return () => window.clearTimeout(timer);
  }, [initialAuthOpen]);

  useEffect(() => {
    const capturePrompt = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as InstallPromptEvent);
    };
    const installed = () => {
      setInstallPrompt(null);
      setShowAndroidHelp(false);
      setIsStandalone(true);
    };
    window.addEventListener('beforeinstallprompt', capturePrompt);
    window.addEventListener('appinstalled', installed);
    return () => {
      window.removeEventListener('beforeinstallprompt', capturePrompt);
      window.removeEventListener('appinstalled', installed);
    };
  }, []);

  const openAuth = () => {
    onModeChange('login');
    setAuthOpen(true);
  };

  const installApp = async () => {
    if (!installPrompt) {
      setShowAndroidHelp(true);
      return;
    }
    try {
      await installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      setInstallPrompt(null);
      if (choice.outcome === 'dismissed') setShowAndroidHelp(true);
    } catch {
      setInstallPrompt(null);
      setShowAndroidHelp(true);
    }
  };

  return (
    <main className="landing-page">
      <header className="landing-nav">
        <a className="landing-brand" href="#top" aria-label="FitLog home">
          <span className="landing-brand-icon"><Dumbbell /></span>
          <span><b>FitLog</b><small>YOUR GYM DIARY</small></span>
        </a>
        <nav aria-label="Landing page navigation">
          <a href="#features">Features</a>
          <a href="#how-it-works">How it works</a>
          <a href="#benefits">Benefits</a>
          <a href="#coming-soon">Coming soon</a>
        </nav>
        <button className="landing-sign-in" type="button" onClick={openAuth}>Sign in <ArrowRight /></button>
      </header>

      <section className="landing-hero" id="top">
        <div className="landing-hero-copy">
          <span className="landing-kicker"><span /> YOUR PERSONAL TRAINING SPACE</span>
          <h1>Every rep.<br /><em>Every win.</em><br />One diary.</h1>
          <p>Turn every workout into visible progress. Log your sessions, track your consistency, and keep moving stronger.</p>
          <div className="landing-hero-actions">
            <button type="button" onClick={openAuth}>Open your diary <ArrowRight /></button>
            <a href="#features">Explore features</a>
          </div>
          {!isStandalone && (isAndroid || isIOS) && (
            <div className={`landing-install-card ${isIOS ? 'landing-install-ios' : ''}`} aria-live="polite">
              {isIOS ? (
                <>
                  <span className="landing-install-icon"><Share2 /></span>
                  <div>
                    <b>Install FitLog on iPhone or iPad</b>
                    <p>Tap <Share2 /> in Safari, then choose <strong>Add to Home Screen</strong>.</p>
                  </div>
                  <PlusSquare />
                </>
              ) : (
                <>
                  <span className="landing-install-icon"><Download /></span>
                  <div>
                    <b>Install FitLog on Android</b>
                    <p>{showAndroidHelp ? 'Open your browser menu and choose Install app or Add to Home screen.' : 'Use the app directly from your home screen.'}</p>
                  </div>
                  <button type="button" onClick={() => void installApp()}>
                    {installPrompt ? 'Install app' : 'How to install'}
                  </button>
                </>
              )}
            </div>
          )}
          <div className="landing-trust">
            <span><ShieldCheck /> Secure Firebase account</span>
            <span><Cloud /> Synced to the cloud</span>
          </div>
        </div>

        <div className="landing-hero-art" aria-label="FitLog workout diary preview">
          <div className="landing-glow" />
          <div className="landing-dashboard">
            <div className="landing-dashboard-top">
              <span><Dumbbell /> FitLog</span>
              <small>Today · 24 Dec</small>
            </div>
            <div className="landing-dashboard-heading">
              <div><span>DAILY WORKOUT</span><b>Today</b></div>
              <em>Present</em>
            </div>
            <div className="landing-mini-stats">
              <div><CalendarDays /><span>Workout days</span><b>18</b></div>
              <div><Flame /><span>Attendance</span><b>12</b></div>
              <div><TrendingUp /><span>Total sets</span><b>86</b></div>
            </div>
            <div className="landing-exercise-card">
              <div><span>CHEST</span><b>Barbell Bench Press</b></div>
              <small>3 sets logged</small>
              <div className="landing-set-row"><span>SET</span><span>WEIGHT</span><span>REPS</span></div>
              <div className="landing-set-row"><b>1</b><span>60 kg</span><span>10</span></div>
              <div className="landing-set-row"><b>2</b><span>65 kg</span><span>8</span></div>
              <div className="landing-set-row"><b>3</b><span>65 kg</span><span>8</span></div>
            </div>
          </div>
          <div className="landing-float landing-float-top"><Target /><span><small>Consistency</small><b>12 day streak</b></span></div>
          <div className="landing-float landing-float-bottom"><BarChart3 /><span><small>This month</small><b>+24% stronger</b></span></div>
        </div>
      </section>

      <section className="landing-section" id="features">
        <div className="landing-section-heading">
          <span>EVERYTHING YOU NEED</span>
          <h2>A simpler way to keep<br />your training on track.</h2>
          <p>FitLog stays focused on the details that matter—so you can spend less time managing your diary and more time training.</p>
        </div>
        <div className="landing-feature-grid">
          <article><span><CalendarDays /></span><b>30-day daily timeline</b><p>Review recent workout days, mark attendance, and keep a clear view of your routine.</p></article>
          <article><span><Dumbbell /></span><b>Exercise & set tracking</b><p>Choose from a large exercise library and record weight, reps, and units for every set.</p></article>
          <article><span><Cloud /></span><b>Secure cloud diary</b><p>Your workouts and preferences stay in your private Firebase account across devices.</p></article>
          <article><span><BarChart3 /></span><b>Progress at a glance</b><p>See workout totals, attendance, exercise counts, and muscle group breakdowns.</p></article>
        </div>
      </section>

      <section className="landing-section landing-how" id="how-it-works">
        <div className="landing-section-heading">
          <span>HOW IT WORKS</span>
          <h2>From workout to progress<br />in three simple steps.</h2>
        </div>
        <div className="landing-steps">
          <article><b>01</b><span><Activity /></span><h3>Mark your day</h3><p>Choose Present, Missed, or Holiday to keep your calendar honest.</p></article>
          <article><b>02</b><span><Dumbbell /></span><h3>Add your exercises</h3><p>Pick a muscle group, choose an exercise, and enter your sets.</p></article>
          <article><b>03</b><span><TrendingUp /></span><h3>Watch progress grow</h3><p>Return to your diary and see consistency and totals build over time.</p></article>
        </div>
      </section>

      <section className="landing-section landing-coming-soon" id="coming-soon">
        <div className="landing-section-heading">
          <span>THE NEXT REP</span>
          <h2>More ways to train,<br />coming soon.</h2>
          <p>FitLog is growing with smarter planning, deeper recovery insights, and more ways to stay motivated together.</p>
        </div>
        <div className="landing-roadmap">
          <article>
            <span><Sparkles /></span>
            <div><small>COMING SOON</small><b>AI diet plans</b><p>Get practical daily meal plans shaped around your goals, routine, and food preferences.</p></div>
          </article>
          <article>
            <span><Zap /></span>
            <div><small>COMING SOON</small><b>AI protein count</b><p>Track daily protein intake and receive simple AI guidance to reach your target.</p></div>
          </article>
          <article>
            <span><UsersRound /></span>
            <div><small>COMING SOON</small><b>Community challenges</b><p>Join friendly consistency challenges and celebrate milestones with others.</p></div>
          </article>
          <article>
            <span><Clock3 /></span>
            <div><small>COMING SOON</small><b>Training reminders</b><p>Get gentle reminders that fit your routine without interrupting your day.</p></div>
          </article>
        </div>
      </section>

      <section className="landing-benefits" id="benefits">
        <div>
          <span>MADE FOR CONSISTENCY</span>
          <h2>Small steps.<br /><em>Stronger every day.</em></h2>
        </div>
        <div className="landing-benefit-list">
          <span><ShieldCheck /> Private account-based data</span>
          <span><Target /> Focused workout logging</span>
          <span><Cloud /> Cloud-saved progress</span>
          <span><CalendarDays /> Build a consistent daily routine</span>
          <span><TrendingUp /> See progress without complicated spreadsheets</span>
          <span><Dumbbell /> Keep every workout and set in one place</span>
        </div>
        <button type="button" onClick={openAuth}>Start your diary <ArrowRight /></button>
      </section>

      <footer className="landing-footer">
        <a className="landing-brand" href="#top"><span className="landing-brand-icon"><Dumbbell /></span><span><b>FitLog</b><small>YOUR GYM DIARY</small></span></a>
        <p>Made for showing up by Asif Sheikh · © 2026 FitLog. All rights reserved.</p>
        <button type="button" onClick={openAuth}>Sign in</button>
      </footer>

      {authOpen && (
        <AuthModal
          mode={mode}
          email={email}
          password={password}
          confirmPassword={confirmPassword}
          signupStep={signupStep}
          submitting={submitting}
          error={error}
          message={message}
          onClose={() => setAuthOpen(false)}
          onEmailChange={onEmailChange}
          onPasswordChange={onPasswordChange}
          onConfirmPasswordChange={onConfirmPasswordChange}
          onModeChange={onModeChange}
          onSubmit={onSubmit}
        />
      )}
    </main>
  );
}
