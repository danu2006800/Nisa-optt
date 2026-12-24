import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useStore } from '../context/StoreContext';

export function ProtectedCustomerRoute({ children }: { children: ReactNode }) {
  const { user, authReady } = useStore();
  const location = useLocation();

  if (!authReady) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#F3F4F6] px-4">
        <div className="flex flex-col items-center gap-3">
          <div
            aria-hidden="true"
            className="h-9 w-9 animate-spin rounded-full border-2 border-[#07172F]/20 border-t-[#E9B936]"
          />
          <p className="text-sm font-medium text-[#07172F]">Checking your account…</p>
        </div>
      </div>
    );
  }

  if (!user) {
    const target = `${location.pathname}${location.search}`;
    return <Navigate to="/login" state={{ from: target }} replace />;
  }

  return <>{children}</>;
}
