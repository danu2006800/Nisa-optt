import { useState, type FormEvent } from 'react';
import { Eye, EyeOff, Lock } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { BrandLogo } from '../components/BrandLogo';
import { GoogleSignInButton } from '../components/GoogleSignInButton';
import { usePageMeta, useStore } from '../context/StoreContext';
import { formatFirebaseAuthError } from '../lib/services';

export function LoginPage() {
  usePageMeta(
    'Sign In — Nisa Optics | Trombay, Mumbai',
    'Sign in to your Nisa Optics customer account to manage your wishlist, profile, and eye testing appointments.'
  );

  const { signInWithEmail, signInCustomerWithGoogle } = useStore();
  const navigate = useNavigate();
  const location = useLocation();
  const fromPath =
    (location.state as { from?: string } | null)?.from &&
    !(location.state as { from?: string } | null)?.from?.startsWith('/admin')
      ? (location.state as { from?: string }).from!
      : '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setSubmitting(true);
    try {
      await signInWithEmail(trimmedEmail, password, rememberMe);
      navigate(fromPath, { replace: true });
    } catch (err) {
      setError(formatFirebaseAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    setGoogleLoading(true);
    try {
      await signInCustomerWithGoogle();
      navigate(fromPath, { replace: true });
    } catch (err) {
      setError(formatFirebaseAuthError(err));
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <section className="min-h-[calc(100vh-4rem)] bg-[#F3F4F6] px-4 py-12 sm:py-16">
      <div className="mx-auto max-w-md overflow-hidden border border-slate-200 bg-white shadow-lg animate-page-enter">
        <div className="flex flex-col items-center bg-[#07172F] px-8 py-7 text-center">
          <BrandLogo variant="dark" className="h-12 max-w-[200px]" />
          <p className="mt-3 text-sm text-[#E9B936] font-medium tracking-wider">
            Customer Account
          </p>
        </div>

        <div className="p-7 sm:p-8 space-y-6">
          <div className="text-center">
            <h1 className="font-display text-3xl font-semibold text-[#07172F]">
              Welcome Back
            </h1>
            <p className="mt-1.5 text-sm sm:text-base text-slate-600">
              Sign in to view your saved frames and appointments.
            </p>
          </div>

          {error && (
            <div className="border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 leading-snug">
              {error}
            </div>
          )}

          <GoogleSignInButton
            onClick={handleGoogleSignIn}
            disabled={googleLoading || submitting}
            label={googleLoading ? 'Connecting to Google...' : 'Continue with Google'}
          />

          <div className="relative flex items-center py-1">
            <div className="flex-grow border-t border-slate-200" />
            <span className="mx-3 text-xs font-medium uppercase tracking-wider text-slate-400">
              or with email
            </span>
            <div className="flex-grow border-t border-slate-200" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="login-email" className="block text-sm font-semibold text-[#07172F] mb-1.5">
                Email Address
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full min-h-[46px] border border-slate-300 px-3.5 text-base text-[#07172F] focus:border-[#07172F] focus:outline-none"
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label htmlFor="login-password" className="text-sm font-semibold text-[#07172F]">
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-sm font-medium text-[#07172F] hover:text-[#B88910] underline underline-offset-2"
                >
                  Forgot Password?
                </Link>
              </div>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full min-h-[46px] border border-slate-300 pl-3.5 pr-11 text-base text-[#07172F] focus:border-[#07172F] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center text-slate-500 hover:text-[#07172F] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <label className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-700 pt-1">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-4 w-4 accent-[#07172F]"
              />
              <span>Keep me signed in on this device</span>
            </label>

            <button
              type="submit"
              disabled={submitting || googleLoading}
              className="btn-gold-shine flex w-full min-h-[48px] items-center justify-center gap-2 bg-[#07172F] px-6 py-3 text-base font-semibold text-white transition-colors hover:bg-[#0E2547] disabled:opacity-60 cursor-pointer"
            >
              <Lock className="h-4 w-4 text-[#E9B936]" />
              <span>{submitting ? 'Signing In...' : 'Sign In'}</span>
            </button>
          </form>

          <p className="border-t border-slate-200 pt-5 text-center text-sm sm:text-base text-slate-600">
            New to Nisa Optics?{' '}
            <Link
              to="/register"
              className="font-semibold text-[#07172F] hover:text-[#B88910] underline underline-offset-2"
            >
              Create an Account
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
