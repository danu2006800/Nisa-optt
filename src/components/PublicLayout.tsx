import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  CalendarCheck,
  ChevronDown,
  ExternalLink,
  Facebook,
  Heart,
  Instagram,
  Lock,
  LogIn,
  LogOut,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  User as UserIcon,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppUrl } from '../lib/storeData';
import { AuthPromptModal } from './AuthPromptModal';
import { BrandLogo } from './BrandLogo';
import { WhatsAppFab } from './WhatsAppFab';

const NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'Spectacles', to: '/spectacles' },
  { label: 'Sunglasses', to: '/sunglasses' },
  { label: 'Eye Testing', to: '/eye-testing' },
  { label: 'About Us', to: '/about' },
  { label: 'Contact Us', to: '/contact' },
];

export function PublicLayout({ children }: { children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const accountMenuRef = useRef<HTMLDivElement>(null);
  const { storeSettings, user, authReady, customerProfile, wishlistItems, logout } = useStore();
  const location = useLocation();
  const navigate = useNavigate();

  const headerWhatsappUrl = buildWhatsAppUrl(
    storeSettings.whatsappNumber,
    'Hello Nisa Optics, I have an enquiry regarding eyewear.'
  );

  const displayName =
    customerProfile?.fullName || user?.displayName || user?.email?.split('@')[0] || 'Account';
  const firstName = displayName.split(' ')[0];

  useEffect(() => {
    setAccountMenuOpen(false);
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!accountMenuOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (accountMenuRef.current && !accountMenuRef.current.contains(event.target as Node)) {
        setAccountMenuOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setAccountMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [accountMenuOpen]);

  const handleLogout = async () => {
    setAccountMenuOpen(false);
    setMobileOpen(false);
    await logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#07172F]">
      <header className="sticky top-0 z-40 h-16 border-b border-white/10 bg-[#07172F] text-white">
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:gap-5 xl:gap-8 lg:px-8">
          {/* Zone 1: Official Brand Logo */}
          <Link
            to="/"
            onClick={() => setMobileOpen(false)}
            aria-label="Nisa Optics Home"
            className="flex items-center whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E9B936]"
          >
            <BrandLogo variant="dark" className="h-11 sm:h-12" />
          </Link>

          {/* Zone 2: Clean single-line navigation links */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-4 xl:gap-6 text-sm font-medium text-slate-200"
          >
            {NAV_ITEMS.map((item) => {
              const active =
                item.to === '/'
                  ? location.pathname === '/'
                  : location.pathname.startsWith(item.to);
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={`relative py-1 whitespace-nowrap shrink-0 transition-colors ${
                    active ? 'text-[#E9B936] font-semibold' : 'hover:text-white'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-[21px] h-[2px] bg-[#E9B936]"
                    />
                  )}
                </NavLink>
              );
            })}
          </nav>

          {/* Zone 3: Customer auth / profile menu + WhatsApp + mobile menu button */}
          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            {authReady && user ? (
              <div ref={accountMenuRef} className="relative hidden lg:block">
                <button
                  type="button"
                  onClick={() => setAccountMenuOpen((prev) => !prev)}
                  aria-expanded={accountMenuOpen}
                  aria-haspopup="menu"
                  className="inline-flex min-h-[42px] items-center gap-2 border border-white/25 bg-white/5 px-3 py-2 text-sm font-medium text-white transition-colors hover:border-[#E9B936] hover:text-[#E9B936] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <UserIcon className="h-4 w-4 text-[#E9B936] shrink-0" />
                  <span className="max-w-[110px] truncate">{firstName}</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 shrink-0 transition-transform duration-200 ${
                      accountMenuOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {accountMenuOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 mt-2 w-56 border border-slate-200 bg-white py-1.5 text-[#07172F] shadow-xl"
                  >
                    <div className="border-b border-slate-100 px-4 py-2.5">
                      <p className="truncate text-sm font-semibold text-[#07172F]">
                        {displayName}
                      </p>
                      <p className="truncate text-xs text-slate-500">{user.email}</p>
                    </div>
                    <Link
                      to="/account"
                      role="menuitem"
                      onClick={() => setAccountMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-[#07172F] hover:bg-[#F3F4F6]"
                    >
                      <UserIcon className="h-4 w-4 text-[#07172F]/70" />
                      <span>My Account</span>
                    </Link>
                    <Link
                      to="/wishlist"
                      role="menuitem"
                      onClick={() => setAccountMenuOpen(false)}
                      className="flex items-center justify-between px-4 py-2.5 text-sm font-medium text-[#07172F] hover:bg-[#F3F4F6]"
                    >
                      <span className="flex items-center gap-2.5">
                        <Heart className="h-4 w-4 text-[#07172F]/70" />
                        <span>My Wishlist</span>
                      </span>
                      {wishlistItems.length > 0 && (
                        <span className="rounded-full bg-[#E9B936]/25 px-2 py-0.5 text-xs font-semibold text-[#07172F] tabular-nums">
                          {wishlistItems.length}
                        </span>
                      )}
                    </Link>
                    <Link
                      to="/account?tab=appointments"
                      role="menuitem"
                      onClick={() => setAccountMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-[#07172F] hover:bg-[#F3F4F6]"
                    >
                      <CalendarCheck className="h-4 w-4 text-[#07172F]/70" />
                      <span>My Appointments</span>
                    </Link>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2.5 border-t border-slate-100 px-4 py-2.5 text-left text-sm font-medium text-rose-700 hover:bg-rose-50 cursor-pointer"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/login"
                className="hidden lg:inline-flex min-h-[42px] items-center gap-1.5 border border-white/25 px-3.5 py-2 text-sm font-medium text-white transition-colors hover:border-[#E9B936] hover:text-[#E9B936] whitespace-nowrap shrink-0"
              >
                <LogIn className="h-4 w-4 text-[#E9B936] shrink-0" />
                <span>Sign In</span>
              </Link>
            )}

            {headerWhatsappUrl ? (
              <a
                href={headerWhatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp enquiry"
                className="btn-gold-shine inline-flex min-h-[42px] items-center gap-2 bg-[#E9B936] px-3.5 py-2 text-sm font-semibold text-[#07172F] transition-all duration-200 hover:bg-[#D4A526] hover:-translate-y-0.5 whitespace-nowrap shrink-0"
              >
                <MessageCircle className="h-4 w-4 text-[#07172F] shrink-0" />
                <span className="hidden sm:inline">WhatsApp</span>
              </a>
            ) : (
              <Link
                to="/contact"
                aria-label="Contact enquiry"
                className="btn-gold-shine inline-flex min-h-[42px] items-center gap-2 bg-[#E9B936] px-3.5 py-2 text-sm font-semibold text-[#07172F] transition-all duration-200 hover:bg-[#D4A526] hover:-translate-y-0.5 whitespace-nowrap shrink-0"
              >
                <MessageCircle className="h-4 w-4 text-[#07172F] shrink-0" />
                <span className="hidden sm:inline">Enquire</span>
              </Link>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label="Toggle navigation menu"
              className="flex h-10 w-10 items-center justify-center border border-white/20 text-white lg:hidden cursor-pointer hover:bg-white/10"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile navigation drawer */}
        {mobileOpen && (
          <nav
            aria-label="Mobile navigation"
            className="border-b border-white/10 bg-[#07172F] px-4 pb-5 pt-2 shadow-lg lg:hidden"
          >
            <div className="flex flex-col divide-y divide-white/10">
              {NAV_ITEMS.map((item) => {
                const active =
                  item.to === '/'
                    ? location.pathname === '/'
                    : location.pathname.startsWith(item.to);
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className={`py-3 text-sm font-medium ${
                      active ? 'text-[#E9B936] font-semibold' : 'text-slate-200'
                    }`}
                  >
                    {item.label}
                  </NavLink>
                );
              })}

              {authReady && user ? (
                <>
                  <Link
                    to="/account"
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex items-center gap-2 py-3 text-sm font-semibold text-[#E9B936]"
                  >
                    <UserIcon className="h-4 w-4" />
                    <span>My Account ({firstName})</span>
                  </Link>
                  <Link
                    to="/wishlist"
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex items-center justify-between py-3 text-sm font-medium text-slate-200 hover:text-[#E9B936]"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Heart className="h-4 w-4 text-[#E9B936]" />
                      <span>My Wishlist</span>
                    </span>
                    {wishlistItems.length > 0 && (
                      <span className="rounded-full bg-[#E9B936] px-2 py-0.5 text-xs font-semibold text-[#07172F] tabular-nums">
                        {wishlistItems.length}
                      </span>
                    )}
                  </Link>
                  <Link
                    to="/account?tab=appointments"
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex items-center gap-2 py-3 text-sm font-medium text-slate-200 hover:text-[#E9B936]"
                  >
                    <CalendarCheck className="h-4 w-4 text-[#E9B936]" />
                    <span>My Appointments</span>
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="inline-flex items-center gap-2 py-3 text-left text-sm font-medium text-rose-300 hover:text-rose-200 cursor-pointer"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Sign Out</span>
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex items-center gap-2 py-3 text-sm font-semibold text-[#E9B936]"
                  >
                    <LogIn className="h-4 w-4" />
                    <span>Sign In</span>
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex items-center gap-2 py-3 text-sm font-medium text-slate-200 hover:text-[#E9B936]"
                  >
                    <UserIcon className="h-4 w-4 text-[#E9B936]" />
                    <span>Create Account</span>
                  </Link>
                </>
              )}

              <Link
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center gap-2 py-3 text-sm font-medium text-slate-300 hover:text-[#E9B936]"
              >
                <Lock className="h-3.5 w-3.5 text-[#E9B936]" />
                <span>Admin Login</span>
              </Link>
            </div>
          </nav>
        )}
      </header>

      <main key={location.pathname} className="flex-1 animate-page-enter">
        {children}
      </main>

      <footer className="bg-[#07172F] text-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-4">
              <BrandLogo variant="dark" className="h-12 sm:h-14 max-w-[210px]" />
              <p className="text-sm sm:text-base leading-relaxed text-slate-300 max-w-xs">
                Clarity, comfort, and style across everyday spectacles, sunglasses, and in-store eye examination services.
              </p>
            </div>

            <div>
              <h3 className="text-sm font-semibold tracking-wider text-[#E9B936] mb-4">
                Navigation
              </h3>
              <ul className="space-y-2.5 text-sm text-slate-300">
                {NAV_ITEMS.map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className="transition-colors hover:text-[#E9B936]"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold tracking-wider text-[#E9B936] mb-4">
                Store Location
              </h3>
              <div className="space-y-3 text-sm text-slate-300">
                <p className="flex items-start gap-2.5 leading-relaxed">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#E9B936]" />
                  <span>{storeSettings.address}</span>
                </p>
                {storeSettings.phone && (
                  <p className="flex items-center gap-2.5">
                    <Phone className="h-4 w-4 shrink-0 text-[#E9B936]" />
                    <a
                      href={`tel:${storeSettings.phone}`}
                      className="hover:text-white transition-colors tabular-nums"
                    >
                      {storeSettings.phone}
                    </a>
                  </p>
                )}
                {storeSettings.openingHours && (
                  <p className="text-sm text-slate-400 leading-relaxed whitespace-pre-line">
                    {storeSettings.openingHours}
                  </p>
                )}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold tracking-wider text-[#E9B936] mb-4">
                Connect
              </h3>
              <div className="flex flex-col space-y-2.5 text-sm text-slate-300">
                {storeSettings.instagramUrl && (
                  <a
                    href={storeSettings.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 hover:text-[#E9B936] transition-colors"
                  >
                    <Instagram className="h-4 w-4" />
                    <span>Instagram</span>
                  </a>
                )}
                {storeSettings.facebookUrl && (
                  <a
                    href={storeSettings.facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 hover:text-[#E9B936] transition-colors"
                  >
                    <Facebook className="h-4 w-4" />
                    <span>Facebook</span>
                  </a>
                )}
                {storeSettings.googleMapsUrl && (
                  <a
                    href={storeSettings.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 hover:text-[#E9B936] transition-colors"
                  >
                    <ExternalLink className="h-4 w-4" />
                    <span>Get Directions</span>
                  </a>
                )}
              </div>
            </div>
          </div>

          <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-sm text-slate-300 sm:flex-row sm:items-center">
            <p>© {new Date().getFullYear()} {storeSettings.businessName}. All rights reserved.</p>
            <div className="flex flex-wrap items-center gap-4">
              <p>Trombay, Mumbai – 400088, Maharashtra</p>
              <span aria-hidden="true" className="text-white/20">|</span>
              <Link
                to="/admin"
                className="inline-flex items-center gap-1.5 font-medium text-slate-200 hover:text-[#E9B936] transition-colors"
              >
                <Lock className="h-3.5 w-3.5 text-[#E9B936]" />
                <span>Store Admin</span>
              </Link>
            </div>
          </div>
        </div>
      </footer>

      <WhatsAppFab />
      <AuthPromptModal />
    </div>
  );
}
