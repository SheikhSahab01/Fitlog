import { useState } from 'react';
import { Eye, EyeOff, X } from 'lucide-react';

export type AuthMode = 'login' | 'signup' | 'reset';
export type SignupStep = 'email' | 'password';

type AuthModalProps = {
  mode: AuthMode;
  email: string;
  password: string;
  confirmPassword: string;
  signupStep: SignupStep;
  submitting: boolean;
  error: string;
  message: string;
  onClose: () => void;
  onEmailChange: (email: string) => void;
  onPasswordChange: (password: string) => void;
  onConfirmPasswordChange: (password: string) => void;
  onModeChange: (mode: AuthMode) => void;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
  onGoogleSignIn: () => Promise<void>;
};

export function AuthModal({
  mode,
  email,
  password,
  confirmPassword,
  signupStep,
  submitting,
  error,
  message,
  onClose,
  onEmailChange,
  onPasswordChange,
  onConfirmPasswordChange,
  onModeChange,
  onSubmit,
  onGoogleSignIn,
}: AuthModalProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const isPasswordSetup = mode === 'signup' && signupStep === 'password';
  const title = mode === 'login' ? 'Welcome back' : isPasswordSetup ? 'Set your password' : mode === 'signup' ? 'Create account' : 'Reset password';
  const description = mode === 'login'
    ? 'Sign in to access your workout diary.'
    : isPasswordSetup
      ? 'Email verified. Create a secure password for your account.'
      : mode === 'signup'
      ? 'Enter your email to receive a verification link.'
      : 'Enter your email to receive a reset link.';

  return (
    <div className="landing-modal-backdrop" onMouseDown={(event) => { if (!isPasswordSetup && event.target === event.currentTarget) onClose(); }}>
      <section className="landing-auth-modal" role="dialog" aria-modal="true" aria-labelledby="landing-auth-title">
        {!isPasswordSetup && <button className="landing-modal-close" type="button" aria-label="Close login" onClick={onClose}><X /></button>}
        <span className="landing-modal-eyebrow">YOUR PERSONAL GYM DIARY</span>
        <h2 id="landing-auth-title">{title}</h2>
        <p>{description}</p>
        {mode !== 'reset' && signupStep !== 'password' && (
          <>
            <button className="google-sign-in" type="button" disabled={submitting} onClick={() => void onGoogleSignIn()}>
              <span className="google-mark" aria-hidden="true">G</span>
              Continue with Google
            </button>
            <div className="auth-divider"><span>or</span></div>
          </>
        )}
        <form className="auth-form" onSubmit={onSubmit}>
          {signupStep !== 'password' && (
            <label>
              Email
              <input type="email" autoComplete="email" value={email} onChange={(event) => onEmailChange(event.target.value)} required />
            </label>
          )}
          {mode !== 'reset' && (mode !== 'signup' || signupStep === 'password') && (
            <label>
              Password
              <div className="password-field">
                <input type={showPassword ? 'text' : 'password'} autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} value={password} onChange={(event) => onPasswordChange(event.target.value)} minLength={6} required />
                <button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword} onClick={() => setShowPassword((visible) => !visible)}>
                  {showPassword ? <EyeOff /> : <Eye />}
                </button>
              </div>
            </label>
          )}
          {isPasswordSetup && (
            <label>
              Re-enter password
              <div className="password-field">
                <input type={showConfirmPassword ? 'text' : 'password'} autoComplete="new-password" value={confirmPassword} onChange={(event) => onConfirmPasswordChange(event.target.value)} minLength={6} required />
                <button type="button" aria-label={showConfirmPassword ? 'Hide re-entered password' : 'Show re-entered password'} aria-pressed={showConfirmPassword} onClick={() => setShowConfirmPassword((visible) => !visible)}>
                  {showConfirmPassword ? <EyeOff /> : <Eye />}
                </button>
              </div>
            </label>
          )}
          {error && <div className="auth-message auth-error" role="alert">{error}</div>}
          {message && <div className="auth-message auth-success" role="status">{message}</div>}
          <button className="auth-submit" type="submit" disabled={submitting}>
            {submitting ? 'Please wait...' : mode === 'login' ? 'Sign in' : isPasswordSetup ? 'Save password' : mode === 'signup' ? 'Send verification link' : 'Send reset email'}
          </button>
        </form>
        <div className="auth-links">
          {isPasswordSetup ? null : mode === 'login' ? (
            <>
              <button type="button" onClick={() => onModeChange('signup')}>Create account</button>
              <button type="button" onClick={() => onModeChange('reset')}>Forgot password?</button>
            </>
          ) : (
            <button type="button" onClick={() => onModeChange('login')}>Back to sign in</button>
          )}
        </div>
      </section>
    </div>
  );
}
