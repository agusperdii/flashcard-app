import { useState } from 'react';
import { Eye, EyeOff, Loader2, Lock, Mail, User } from 'lucide-react';
import { authClient } from '../lib/auth.js';

function getErrorMessage(error, fallback) {
  if (!error) return fallback;
  if (typeof error === 'string') return error;
  if (typeof error.message === 'string' && error.message.trim()) {
    return error.message.trim();
  }
  if (typeof error.statusText === 'string' && error.statusText.trim()) {
    return error.statusText.trim();
  }
  return fallback;
}

export default function AuthScreen({ onAuthSuccess }) {
  const [mode, setMode] = useState('signin'); // 'signin' | 'signup' | 'verify'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [infoMessage, setInfoMessage] = useState('');

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setErrorMessage('');
    setInfoMessage('');
  };

  const handleSignIn = async (event) => {
    event.preventDefault();
    setErrorMessage('');
    setInfoMessage('');

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setErrorMessage('Please enter both your email and password.');
      return;
    }

    setIsSubmitting(true);
    try {
      const { data, error } = await authClient.signIn.email({
        email: trimmedEmail,
        password,
      });

      if (error) {
        const msg = getErrorMessage(error, 'Invalid email or password.');
        if (msg.toLowerCase().includes('verif')) {
          setMode('verify');
          setInfoMessage('Please verify your email with the code sent to your inbox.');
        } else {
          setErrorMessage(msg);
        }
        return;
      }

      if (data?.user) {
        await onAuthSuccess?.();
      } else {
        await onAuthSuccess?.();
      }
    } catch (err) {
      setErrorMessage(getErrorMessage(err, 'Unable to sign in. Please try again.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSignUp = async (event) => {
    event.preventDefault();
    setErrorMessage('');
    setInfoMessage('');

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    if (!trimmedName || !trimmedEmail || !password) {
      setErrorMessage('Please fill in your name, email, and password.');
      return;
    }
    if (password.length < 8) {
      setErrorMessage('Password must be at least 8 characters.');
      return;
    }

    setIsSubmitting(true);
    try {
      const { data, error } = await authClient.signUp.email({
        name: trimmedName,
        email: trimmedEmail,
        password,
      });

      if (error) {
        setErrorMessage(getErrorMessage(error, 'Unable to create account.'));
        return;
      }

      // Check whether session was established immediately or email verification is required
      const sessionResult = await authClient.getSession();
      if (sessionResult?.data?.user) {
        await onAuthSuccess?.();
        return;
      }

      if (data?.user && data.user.emailVerified === false) {
        setMode('verify');
        setInfoMessage('Account created. Enter the verification code sent to your email.');
        return;
      }

      await onAuthSuccess?.();
    } catch (err) {
      setErrorMessage(getErrorMessage(err, 'Unable to create account. Please try again.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyOtp = async (event) => {
    event.preventDefault();
    setErrorMessage('');
    setInfoMessage('');

    const trimmedEmail = email.trim();
    const trimmedOtp = otp.trim();
    if (!trimmedEmail || !trimmedOtp) {
      setErrorMessage('Please enter your verification code.');
      return;
    }

    setIsSubmitting(true);
    try {
      const { error } = await authClient.emailOtp.verifyEmail({
        email: trimmedEmail,
        otp: trimmedOtp,
      });

      if (error) {
        setErrorMessage(getErrorMessage(error, 'Invalid or expired verification code.'));
        return;
      }

      if (password) {
        await authClient.signIn.email({ email: trimmedEmail, password });
      }
      await onAuthSuccess?.();
    } catch (err) {
      setErrorMessage(getErrorMessage(err, 'Verification failed. Please try again.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendOtp = async () => {
    setErrorMessage('');
    setInfoMessage('');
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setErrorMessage('Enter your email address first.');
      return;
    }

    setIsResending(true);
    try {
      const { error } = await authClient.emailOtp.sendVerificationOtp({
        email: trimmedEmail,
        type: 'email-verification',
      });
      if (error) {
        setErrorMessage(getErrorMessage(error, 'Could not resend verification code.'));
      } else {
        setInfoMessage('A new verification code has been sent to your email.');
      }
    } catch (err) {
      setErrorMessage(getErrorMessage(err, 'Could not resend verification code.'));
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-slate-50 text-slate-900 flex flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <h1 className="font-sans font-bold text-2xl tracking-tight text-slate-900">
            FlashcardApp
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {mode === 'signin' && 'Sign in to access your flashcard decks'}
            {mode === 'signup' && 'Create an account to start studying'}
            {mode === 'verify' && 'Verify your email address'}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 sm:p-7">
          {mode !== 'verify' && (
            <div
              role="tablist"
              aria-label="Authentication mode"
              className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg mb-6"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'signin'}
                onClick={() => switchMode('signin')}
                className={`py-2 text-sm font-medium rounded-md transition-all ${
                  mode === 'signin'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'signup'}
                onClick={() => switchMode('signup')}
                className={`py-2 text-sm font-medium rounded-md transition-all ${
                  mode === 'signup'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Sign Up
              </button>
            </div>
          )}

          {errorMessage && (
            <div
              role="alert"
              className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
            >
              {errorMessage}
            </div>
          )}

          {infoMessage && (
            <div
              role="status"
              className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-800"
            >
              {infoMessage}
            </div>
          )}

          {mode === 'verify' ? (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div>
                <label
                  htmlFor="auth-otp"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  Verification Code
                </label>
                <input
                  id="auth-otp"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="Enter code from your email"
                  disabled={isSubmitting}
                  required
                  className="w-full h-11 px-3.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:border-slate-400 disabled:opacity-60"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-11 inline-flex items-center justify-center gap-2 rounded-lg bg-slate-800 text-white text-sm font-medium hover:bg-slate-900 transition-all active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{isSubmitting ? 'Verifying...' : 'Verify Email'}</span>
              </button>

              <div className="flex items-center justify-between pt-2 text-sm">
                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={isResending || isSubmitting}
                  className="text-slate-700 hover:text-slate-900 font-medium underline underline-offset-2 disabled:opacity-60"
                >
                  {isResending ? 'Sending...' : 'Resend code'}
                </button>
                <button
                  type="button"
                  onClick={() => switchMode('signin')}
                  className="text-slate-500 hover:text-slate-800"
                >
                  Back to Sign In
                </button>
              </div>
            </form>
          ) : (
            <form
              onSubmit={mode === 'signin' ? handleSignIn : handleSignUp}
              className="space-y-4"
            >
              {mode === 'signup' && (
                <div>
                  <label
                    htmlFor="auth-name"
                    className="block text-sm font-medium text-slate-700 mb-1.5"
                  >
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="auth-name"
                      type="text"
                      autoComplete="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      disabled={isSubmitting}
                      required
                      className="w-full h-11 pl-10 pr-3.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:border-slate-400 disabled:opacity-60"
                    />
                  </div>
                </div>
              )}

              <div>
                <label
                  htmlFor="auth-email"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="auth-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    disabled={isSubmitting}
                    required
                    className="w-full h-11 pl-10 pr-3.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:border-slate-400 disabled:opacity-60"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="auth-password"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={
                      mode === 'signin' ? 'Enter your password' : 'At least 8 characters'
                    }
                    minLength={mode === 'signup' ? 8 : undefined}
                    disabled={isSubmitting}
                    required
                    className="w-full h-11 pl-10 pr-11 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:border-slate-400 disabled:opacity-60"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-slate-600 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-11 inline-flex items-center justify-center gap-2 rounded-lg bg-slate-800 text-white text-sm font-medium hover:bg-slate-900 transition-all active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed mt-2"
              >
                {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>
                  {isSubmitting
                    ? mode === 'signin'
                      ? 'Signing in...'
                      : 'Creating account...'
                    : mode === 'signin'
                      ? 'Sign In'
                      : 'Create Account'}
                </span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
