import { useMemo, useState, type FormEvent } from 'react';
import { CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { BrandLogo } from '../components/BrandLogo';
import { GoogleSignInButton } from '../components/GoogleSignInButton';
import { usePageMeta, useStore } from '../context/StoreContext';
import { formatFirebaseAuthError } from '../lib/services';

function getPasswordStrength(pw: string): { score: number; label: string; color: string } {
  let score = 0;
  if (pw.length >= 8) score += 1;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score += 1;
  if (/\d/.test(pw)) score += 1;
  if (/[^A-Za-z0-9]/.test(pw)) score += 1;

  if (!pw) return { score: 0, label: '', color: 'bg-slate-200' };
  if (score <= 1) return { score: 1, label: 'Weak', color: 'bg-rose-500' };
  if (score === 2) return { score: 2, label: 'Fair', color: 'bg-amber-500' };
  if (score === 3) return { score: 3, label: 'Good', color: 'bg-emerald-500' };
  return { score: 4, label: 'Strong', color: 'bg-emerald-600' };
}

export function RegisterPage() {
  usePageMeta(
    'Create Account — Nisa Optics | Trombay, Mumbai',
    'Create a Nisa Optics customer account to save favourite eyewear and track eye testing appointments.'
  );

  const { registerCustomer, signInCustomerWithGoogle } = useStore();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const strength = useMemo(() => getPasswordStrength(password), [password]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanName = fullName.trim();
    const cleanEmail = email.trim();
    const cleanPhone = phone.trim();
    const phoneDigits = cleanPhone.replace(/\D/g, '');

    if (cleanName.length < 2 || cleanName.length > 100) {
      setError('Please enter your full name (2–100 characters).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (phoneDigits.length < 10 || cleanPhone.length > 20) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
      setError('Password must contain at least one letter and one number.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Password and Confirm Password do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await registerCustomer({
        fullName: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        password,
      });
      setSuccess(true);
      window.setTimeout(() => {
        navigate('/', { replace: true });
      }, 1300);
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
      navigate('/', { replace: true });
    } catch (err) {
      setError(formatFirebaseAuthError(err));
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <section className="min-h-[calc(100vh-4rem)] bg-[#F3F4F6] px-4 py-12 sm:py-16">
      <div className="mx-auto max-w-lg overflow-hidden border border-slate-200 bg-white shadow-lg animate-page-enter">
        <div className="flex flex-col items-center bg-[#07172F] px-8 py-7 text-center">
          <BrandLogo variant="dark" className="h-12 max-w-[200px]" />
          <p className="mt-3 text-sm text-[#E9B936] font-medium tracking-wider">
            Create Customer Account
          </p>
        </div>

        <div className="p-7 sm:p-8 space-y-6">
          {success ? (
            <div className="py-8 text-center space-y-3">
              <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
              <h1 className="font-display text-3xl font-semibold text-[#07172F]">
                Account Created
              </h1>
              <p className="text-base text-slate-600">
                Welcome to Nisa Optics, {fullName.trim()}! Redirecting you to the homepage...
              </p>
            </div>
          ) : (
            <>
              <div className="text-center">
                <h1 className="font-display text-3xl font-semibold text-[#07172F]">
                  Join Nisa Optics
                </h1>
                <p className="mt-1.5 text-sm sm:text-base text-slate-600">
                  Save favourite frames and track your eye test appointments.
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
                  or register with email
                </span>
                <div className="flex-grow border-t border-slate-200" />
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="reg-name" className="block text-sm font-semibold text-[#07172F] mb-1.5">
                    Full Name *
                  </label>
                  <input
                    id="reg-name"
                    type="text"
                    required
                    minLength={2}
                    maxLength={100}
                    autoComplete="name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Ayesha Khan"
                    className="w-full min-h-[46px] border border-slate-300 px-3.5 text-base text-[#07172F] focus:border-[#07172F] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="reg-email" className="block text-sm font-semibold text-[#07172F] mb-1.5">
                      Email Address *
                    </label>
                    <input
                      id="reg-email"
                      type="email"
                      required
                      maxLength={120}
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full min-h-[46px] border border-slate-300 px-3.5 text-base text-[#07172F] focus:border-[#07172F] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="reg-phone" className="block text-sm font-semibold text-[#07172F] mb-1.5">
                      Mobile Number *
                    </label>
                    <input
                      id="reg-phone"
                      type="tel"
                      required
                      maxLength={20}
                      autoComplete="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98XXXXXX10"
                      className="w-full min-h-[46px] border border-slate-300 px-3.5 text-base text-[#07172F] focus:border-[#07172F] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="reg-password" className="block text-sm font-semibold text-[#07172F] mb-1.5">
                    Password *
                  </label>
                  <div className="relative">
                    <input
                      id="reg-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={8}
                      autoComplete="new-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Min 8 characters with letters & numbers"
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
                  {password && (
                    <div className="mt-2 space-y-1">
                      <div className="grid grid-cols-4 gap-1.5">
                        {[1, 2, 3, 4].map((level) => (
                          <div
                            key={level}
                            className={`h-1.5 transition-colors ${
                              strength.score >= level ? strength.color : 'bg-slate-200'
                            }`}
                          />
                        ))}
                      </div>
                      <p className="text-xs font-medium text-slate-600">
                        Password strength: <span className="font-semibold text-[#07172F]">{strength.label}</span>
                      </p>
                    </div>
                  )}
                </div>

                <div>
                  <label htmlFor="reg-confirm" className="block text-sm font-semibold text-[#07172F] mb-1.5">
                    Confirm Password *
                  </label>
                  <input
                    id="reg-confirm"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your password"
                    className="w-full min-h-[46px] border border-slate-300 px-3.5 text-base text-[#07172F] focus:border-[#07172F] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting || googleLoading}
                  className="btn-gold-shine flex w-full min-h-[48px] items-center justify-center bg-[#07172F] px-6 py-3 text-base font-semibold text-white transition-colors hover:bg-[#0E2547] disabled:opacity-60 cursor-pointer"
                >
                  {submitting ? 'Creating Account...' : 'Create Account'}
                </button>
              </form>

              <p className="border-t border-slate-200 pt-5 text-center text-sm sm:text-base text-slate-600">
                Already have an account?{' '}
                <Link
                  to="/login"
                  className="font-semibold text-[#07172F] hover:text-[#B88910] underline underline-offset-2"
                >
                  Sign In
                </Link>
              </p>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
