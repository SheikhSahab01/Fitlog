import { lazy, Suspense, useEffect, useState } from 'react';
import {
  isSignInWithEmailLink,
  onAuthStateChanged,
  sendSignInLinkToEmail,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithEmailLink,
  signOut,
  updatePassword,
  type User,
} from 'firebase/auth';
import { Dumbbell } from 'lucide-react';
import { auth, firebaseConfigError } from './firebase';
import { LandingPage } from './features/landing/LandingPage';
import type { AuthMode, SignupStep } from './features/landing/AuthModal';

const App = lazy(() => import('./App'));
const EMAIL_LINK_KEY = 'fitlog-email-link';
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const LoadingScreen = () => (
  <div className="boot-screen" aria-label="Loading FitLog" role="status">
    <div className="boot-logo"><Dumbbell size={30} /></div>
    <b>FitLog</b>
    <span>YOUR GYM DIARY</span>
    <div className="boot-progress"><i /></div>
  </div>
);

const authErrorMessage = (error: unknown) => {
  const code = typeof error === 'object' && error && 'code' in error ? String(error.code) : '';
  switch (code) {
    case 'auth/email-already-in-use':
      return 'An account already exists with this email.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Email or password is incorrect.';
    case 'auth/invalid-email':
      return 'Enter a valid email address.';
    case 'auth/weak-password':
      return 'Use at least 6 characters for your password.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait and try again.';
    case 'auth/network-request-failed':
      return 'Network error. Check your connection and try again.';
    case 'auth/expired-action-code':
    case 'auth/invalid-action-code':
      return 'This verification link has expired or is invalid. Request a new one.';
    case 'auth/requires-recent-login':
      return 'Please verify your email again before setting a password.';
    default:
      return 'Unable to complete authentication. Please try again.';
  }
};

function AuthGate() {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [mode, setMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [signupStep, setSignupStep] = useState<SignupStep>('email');
  const [pendingPasswordSetup, setPendingPasswordSetup] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!auth) {
      setAuthLoading(false);
      return;
    }
    const firebaseAuth = auth;
    let active = true;
    const unsubscribe = onAuthStateChanged(firebaseAuth, (nextUser) => {
      if (!active) return;
      setUser(nextUser);
      if (nextUser && !nextUser.providerData.some((provider) => provider.providerId === 'password')) {
        setPendingPasswordSetup(true);
        setMode('signup');
        setSignupStep('password');
      }
      setAuthLoading(false);
    });

    const completeEmailLink = async () => {
      if (!isSignInWithEmailLink(firebaseAuth, window.location.href)) return;
      const savedEmail = window.localStorage.getItem(EMAIL_LINK_KEY);
      if (!savedEmail) {
        setError('Open this verification link in the browser where you requested it.');
        setMode('signup');
        setSignupStep('email');
        setAuthLoading(false);
        return;
      }
      setAuthLoading(true);
      try {
        await signInWithEmailLink(firebaseAuth, savedEmail, window.location.href);
        window.localStorage.removeItem(EMAIL_LINK_KEY);
        window.history.replaceState({}, document.title, window.location.pathname);
        setEmail(savedEmail);
        setMode('signup');
        setSignupStep('password');
        setPendingPasswordSetup(true);
        setMessage('Email verified. Create your password.');
      } catch (caught) {
        setError(authErrorMessage(caught));
        setMode('signup');
        setSignupStep('email');
      } finally {
        setAuthLoading(false);
      }
    };

    void completeEmailLink();
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!auth) return;
    setSubmitting(true);
    setError('');
    setMessage('');
    try {
      const normalizedEmail = email.trim();
      if (!EMAIL_PATTERN.test(normalizedEmail)) {
        setError('Enter a valid email address.');
        return;
      }
      if (mode === 'signup' && signupStep === 'email') {
        await sendSignInLinkToEmail(auth, normalizedEmail, {
          url: `${window.location.origin}/`,
          handleCodeInApp: true,
        });
        window.localStorage.setItem(EMAIL_LINK_KEY, normalizedEmail);
        setEmail(normalizedEmail);
        setMessage('Verification link sent. Check your email and open the link.');
      } else if (mode === 'signup' && signupStep === 'password') {
        if (password.length < 6) {
          setError('Use at least 6 characters for your password.');
          return;
        }
        if (password !== confirmPassword) {
          setError('Passwords do not match.');
          return;
        }
        if (!user) {
          setError('Email verification is no longer active. Request a new link.');
          return;
        }
        await updatePassword(user, password);
        setPendingPasswordSetup(false);
        setPassword('');
        setConfirmPassword('');
        setMessage('');
      } else if (mode === 'reset') {
        await sendPasswordResetEmail(auth, normalizedEmail);
        setMessage('Password reset email sent. Check your inbox.');
      } else {
        await signInWithEmailAndPassword(auth, normalizedEmail, password);
      }
    } catch (caught) {
      setError(authErrorMessage(caught));
    } finally {
      setSubmitting(false);
    }
  };

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setSignupStep('email');
    setPassword('');
    setConfirmPassword('');
    setError('');
    setMessage('');
  };

  const logout = async () => {
    if (!auth) return;
    await signOut(auth);
  };

  if (authLoading) {
    return <LoadingScreen />;
  }

  if (firebaseConfigError || !auth) {
    return (
      <main className="auth-page">
        <section className="auth-card auth-config-error" role="alert">
          <h1>Authentication setup required</h1>
          <p>{firebaseConfigError}</p>
        </section>
      </main>
    );
  }

  if (user && !pendingPasswordSetup) {
    return (
      <Suspense fallback={<LoadingScreen />}>
        <App key={user.uid} uid={user.uid} email={user.email || ''} onLogout={logout} />
      </Suspense>
    );
  }

  return (
    <LandingPage
      mode={mode}
      email={email}
      password={password}
      confirmPassword={confirmPassword}
      signupStep={signupStep}
      initialAuthOpen={pendingPasswordSetup}
      submitting={submitting}
      error={error}
      message={message}
      onEmailChange={setEmail}
      onPasswordChange={setPassword}
      onConfirmPasswordChange={setConfirmPassword}
      onModeChange={switchMode}
      onSubmit={submit}
    />
  );
}

export default AuthGate;
