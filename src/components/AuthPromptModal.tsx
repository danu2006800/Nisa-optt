import { useEffect } from 'react';
import { Heart, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';

export function AuthPromptModal() {
  const { authPromptOpen, authPromptMessage, closeAuthPrompt } = useStore();

  useEffect(() => {
    if (!authPromptOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeAuthPrompt();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [authPromptOpen, closeAuthPrompt]);

  if (!authPromptOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#07172F]/70 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-prompt-title"
      onClick={closeAuthPrompt}
    >
      <div
        className="relative w-full max-w-md bg-white p-7 sm:p-8 shadow-2xl animate-page-enter"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={closeAuthPrompt}
          aria-label="Close prompt"
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center text-slate-500 hover:bg-slate-100 hover:text-[#07172F] cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center bg-[#07172F] text-[#E9B936]">
          <Heart className="h-6 w-6" />
        </div>

        <h2
          id="auth-prompt-title"
          className="text-center font-display text-2xl font-semibold text-[#07172F]"
        >
          Save Your Favourites
        </h2>
        <p className="mt-2.5 text-center text-base leading-relaxed text-slate-600">
          {authPromptMessage}
        </p>

        <div className="mt-6 space-y-3">
          <Link
            to="/login"
            onClick={closeAuthPrompt}
            className="btn-gold-shine flex w-full min-h-[46px] items-center justify-center bg-[#E9B936] px-5 py-2.5 text-base font-semibold text-[#07172F] transition-colors hover:bg-[#D4A526]"
          >
            Sign In
          </Link>
          <Link
            to="/register"
            onClick={closeAuthPrompt}
            className="flex w-full min-h-[46px] items-center justify-center border border-[#07172F] px-5 py-2.5 text-base font-semibold text-[#07172F] transition-colors hover:bg-[#07172F] hover:text-white"
          >
            Create a New Account
          </Link>
        </div>
      </div>
    </div>
  );
}
