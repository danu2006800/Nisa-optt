import { useState, type FormEvent } from 'react';
import { ArrowLeft, CheckCircle2, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BrandLogo } from '../components/BrandLogo';
import { usePageMeta, useStore } from '../context/StoreContext';
import { formatFirebaseAuthError } from '../lib/services';

export function ForgotPasswordPage() {
  usePageMeta(
    'Reset Password — Nisa Optics | Trombay, Mumbai',
    'Reset your Nisa Optics customer account password via email.'
  );

  const { sendPasswordReset } = useStore();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      await sendPasswordReset(cleanEmail);
      setSent(true);
    } catch (err) {
      setError(formatFirebaseAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="min-h-[calc(100vh-4rem)] bg-[#F3F4F6] px-4 py-12 sm:py-16">
      <div className="mx-auto max-w-md overflow-hidden border border-slate-200 bg-white shadow-lg animate-page-enter">
        <div className="flex flex-col items-center bg-[#07172F] px-8 py-7 text-center">
          <BrandLogo variant="dark" className="h-12 max-w-[200px]" />
          <p className="mt-3 text-sm text-[#E9B936] font-medium tracking-wider">
            Account Recovery
          </p>
        </div>

        <div className="p-7 sm:p-8 space-y-6">
          {sent ? (
            <div className="py-4 text-center space-y-3">
              <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
              <h1 className="font-display text-2xl font-semibold text-[#07172F]">
                Reset Link Sent
              </h1>
              <p className="text-base text-slate-600 leading-relaxed">
                If an account exists for <strong className="text-[#07172F]">{email.trim()}</strong>, you will receive a password reset link shortly. Please check your inbox and spam folder.
              </p>
              <Link
                to="/login"
                className="mt-4 inline-flex min-h-[46px] items-center justify-center bg-[#07172F] px-6 py-2.5 text-base font-semibold text-white hover:bg-[#0E2547]"
              >
                Return to Sign In
              </Link>
            </div>
          ) : (
            <>
              <div className="text-center">
                <h1 className="font-display text-3xl font-semibold text-[#07172F]">
                  Forgot Password?
                </h1>
                <p className="mt-1.5 text-sm sm:text-base text-slate-600">
                  Enter your registered email address and we will send you a link to reset your password.
                </p>
              </div>

              {error && (
                <div className="border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 leading-snug">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="reset-email" className="block text-sm font-semibold text-[#07172F] mb-1.5">
                    Email Address
                  </label>
                  <input
                    id="reset-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full min-h-[46px] border border-slate-300 px-3.5 text-base text-[#07172F] focus:border-[#07172F] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="flex w-full min-h-[48px] items-center justify-center gap-2 bg-[#07172F] px-6 py-3 text-base font-semibold text-white transition-colors hover:bg-[#0E2547] disabled:opacity-60 cursor-pointer"
                >
                  <Mail className="h-4 w-4 text-[#E9B936]" />
                  <span>{submitting ? 'Sending Reset Link...' : 'Send Reset Link'}</span>
                </button>
              </form>

              <Link
                to="/login"
                className="flex items-center justify-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#07172F]"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back to Sign In</span>
              </Link>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
