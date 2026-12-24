import { useEffect, useState, type FormEvent } from 'react';
import {
  CalendarCheck,
  CheckCircle2,
  Heart,
  LogOut,
  Mail,
  Pencil,
  Phone,
  ShieldCheck,
  Trash2,
  User as UserIcon,
  X,
} from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ProductImage } from '../components/ProductImage';
import { ScrollReveal } from '../components/ScrollReveal';
import { usePageMeta, useStore } from '../context/StoreContext';
import { fetchCustomerAppointments } from '../lib/services';
import { formatINR } from '../lib/storeData';
import type { Appointment, AppointmentStatus } from '../lib/types';

type AccountTab = 'profile' | 'appointments' | 'wishlist';

function statusBadgeClasses(status: AppointmentStatus): string {
  switch (status) {
    case 'confirmed':
      return 'border-emerald-200 bg-emerald-50 text-emerald-800';
    case 'completed':
      return 'border-slate-300 bg-slate-100 text-slate-700';
    default:
      return 'border-amber-200 bg-amber-50 text-amber-800';
  }
}

function statusLabel(status: AppointmentStatus): string {
  switch (status) {
    case 'confirmed':
      return 'Confirmed';
    case 'completed':
      return 'Completed';
    default:
      return 'Pending';
  }
}

function formatDate(raw: string): string {
  if (!raw) return '—';
  const parsed = new Date(`${raw}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return raw;
  return parsed.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function AccountPage() {
  usePageMeta(
    'My Account — Nisa Optics | Trombay, Mumbai',
    'Manage your Nisa Optics customer profile, eye-test appointment history, and saved eyewear wishlist.'
  );

  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    user,
    customerProfile,
    profileLoaded,
    wishlistItems,
    removeFromWishlist,
    updateCustomerProfileDetails,
    logout,
  } = useStore();

  const tabParam = searchParams.get('tab');
  const initialTab: AccountTab =
    tabParam === 'appointments' || tabParam === 'wishlist' ? tabParam : 'profile';
  const [activeTab, setActiveTab] = useState<AccountTab>(initialTab);

  // Edit profile state
  const [editing, setEditing] = useState(false);
  const [fullNameInput, setFullNameInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [profileSuccess, setProfileSuccess] = useState<string | null>(null);

  // Appointments state
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [appointmentsLoading, setAppointmentsLoading] = useState(false);
  const [appointmentsError, setAppointmentsError] = useState<string | null>(null);

  // Wishlist remove state
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    if (tabParam === 'appointments' || tabParam === 'wishlist' || tabParam === 'profile') {
      setActiveTab(tabParam);
    }
  }, [tabParam]);

  useEffect(() => {
    setFullNameInput(customerProfile?.fullName || user?.displayName || '');
    setPhoneInput(customerProfile?.phone || '');
  }, [customerProfile, user]);

  useEffect(() => {
    if (!user?.uid) return;
    let cancelled = false;
    setAppointmentsLoading(true);
    setAppointmentsError(null);
    fetchCustomerAppointments(user.uid)
      .then((list) => {
        if (!cancelled) setAppointments(list);
      })
      .catch(() => {
        if (!cancelled) {
          setAppointmentsError('Could not load your appointment history right now. Please try again.');
        }
      })
      .finally(() => {
        if (!cancelled) setAppointmentsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [user?.uid]);

  const switchTab = (next: AccountTab) => {
    setActiveTab(next);
    setSearchParams(next === 'profile' ? {} : { tab: next }, { replace: true });
  };

  const displayName =
    customerProfile?.fullName || user?.displayName || user?.email?.split('@')[0] || 'Customer';
  const displayEmail = customerProfile?.email || user?.email || '—';
  const displayPhone = customerProfile?.phone || 'Not added yet';

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setProfileError(null);
    setProfileSuccess(null);

    const trimmedName = fullNameInput.trim();
    const trimmedPhone = phoneInput.trim();
    if (trimmedName.length < 2) {
      setProfileError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (trimmedPhone && (trimmedPhone.length < 7 || trimmedPhone.length > 20)) {
      setProfileError('Please enter a valid mobile number (7–20 digits/characters).');
      return;
    }

    setSavingProfile(true);
    try {
      await updateCustomerProfileDetails({ fullName: trimmedName, phone: trimmedPhone });
      setEditing(false);
      setProfileSuccess('Your profile has been updated successfully.');
    } catch (err) {
      setProfileError(
        err instanceof Error ? err.message : 'Could not update your profile. Please try again.'
      );
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await logout();
      navigate('/');
    } finally {
      setSigningOut(false);
    }
  };

  const handleRemoveWish = async (productId: string) => {
    setRemovingId(productId);
    try {
      await removeFromWishlist(productId);
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <div className="bg-[#F3F4F6] min-h-[75vh]">
      <section className="bg-[#07172F] text-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-14 lg:px-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="animate-fade-up text-sm font-medium tracking-[0.14em] text-[#E9B936] mb-2">
                Customer Portal
              </p>
              <h1 className="animate-fade-up-delay-1 font-display text-4xl font-semibold sm:text-5xl text-white">
                Welcome, {displayName.split(' ')[0]}
              </h1>
              <p className="animate-fade-up-delay-2 mt-2 text-base text-slate-300">
                Manage your personal details, view your eye-test appointments, and access saved frames.
              </p>
            </div>
            <button
              type="button"
              onClick={handleSignOut}
              disabled={signingOut}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 self-start border border-white/25 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:border-[#E9B936] hover:text-[#E9B936] disabled:opacity-60 cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              <span>{signingOut ? 'Signing Out…' : 'Sign Out'}</span>
            </button>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Quick summary metrics */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <button
            type="button"
            onClick={() => switchTab('profile')}
            className={`flex items-center gap-4 border p-5 text-left transition-all cursor-pointer ${
              activeTab === 'profile'
                ? 'border-[#07172F] bg-white shadow-md'
                : 'border-slate-200 bg-white hover:border-[#E9B936]'
            }`}
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center bg-[#07172F] text-[#E9B936]">
              <UserIcon className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Profile
              </p>
              <p className="truncate font-display text-lg font-semibold text-[#07172F]">
                {displayName}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => switchTab('appointments')}
            className={`flex items-center gap-4 border p-5 text-left transition-all cursor-pointer ${
              activeTab === 'appointments'
                ? 'border-[#07172F] bg-white shadow-md'
                : 'border-slate-200 bg-white hover:border-[#E9B936]'
            }`}
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center bg-[#07172F] text-[#E9B936]">
              <CalendarCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                My Appointments
              </p>
              <p className="font-display text-lg font-semibold text-[#07172F] tabular-nums">
                {appointmentsLoading ? '…' : `${appointments.length} booked`}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => switchTab('wishlist')}
            className={`flex items-center gap-4 border p-5 text-left transition-all cursor-pointer ${
              activeTab === 'wishlist'
                ? 'border-[#07172F] bg-white shadow-md'
                : 'border-slate-200 bg-white hover:border-[#E9B936]'
            }`}
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center bg-[#07172F] text-[#E9B936]">
              <Heart className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                My Wishlist
              </p>
              <p className="font-display text-lg font-semibold text-[#07172F] tabular-nums">
                {wishlistItems.length} saved
              </p>
            </div>
          </button>
        </div>

        {/* Profile Tab */}
        {activeTab === 'profile' && (
          <ScrollReveal>
            <div className="border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="font-display text-2xl font-semibold text-[#07172F]">
                    Profile Information
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">
                    Your details help us speed up eye-test bookings and frame enquiries.
                  </p>
                </div>
                {!editing && (
                  <button
                    type="button"
                    onClick={() => {
                      setProfileError(null);
                      setProfileSuccess(null);
                      setEditing(true);
                    }}
                    className="inline-flex min-h-[42px] items-center justify-center gap-2 self-start border border-[#07172F] px-4 py-2 text-sm font-semibold text-[#07172F] transition-colors hover:bg-[#07172F] hover:text-white cursor-pointer"
                  >
                    <Pencil className="h-4 w-4" />
                    <span>Edit Profile</span>
                  </button>
                )}
              </div>

              {profileSuccess && (
                <div className="mt-5 flex items-center gap-2 border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>{profileSuccess}</span>
                </div>
              )}

              {profileError && (
                <div className="mt-5 border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
                  {profileError}
                </div>
              )}

              {!profileLoaded ? (
                <div className="py-12 text-center text-sm text-slate-500">
                  Loading your profile…
                </div>
              ) : editing ? (
                <form onSubmit={handleSaveProfile} className="mt-6 max-w-xl space-y-5">
                  <div>
                    <label
                      htmlFor="acct-name"
                      className="mb-1.5 block text-sm font-semibold text-[#07172F]"
                    >
                      Full Name *
                    </label>
                    <input
                      id="acct-name"
                      type="text"
                      required
                      minLength={2}
                      maxLength={100}
                      value={fullNameInput}
                      onChange={(e) => setFullNameInput(e.target.value)}
                      className="w-full min-h-[46px] border border-slate-300 bg-white px-3.5 text-base text-[#07172F] focus:border-[#07172F] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="acct-email"
                      className="mb-1.5 block text-sm font-semibold text-[#07172F]"
                    >
                      Email Address
                    </label>
                    <input
                      id="acct-email"
                      type="email"
                      disabled
                      value={displayEmail}
                      className="w-full min-h-[46px] border border-slate-200 bg-[#F3F4F6] px-3.5 text-base text-slate-500"
                    />
                    <p className="mt-1 text-xs text-slate-500">
                      Your sign-in email cannot be changed here.
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor="acct-phone"
                      className="mb-1.5 block text-sm font-semibold text-[#07172F]"
                    >
                      Mobile Number
                    </label>
                    <input
                      id="acct-phone"
                      type="tel"
                      maxLength={20}
                      value={phoneInput}
                      onChange={(e) => setPhoneInput(e.target.value)}
                      placeholder="e.g. +91 98XXXXXX10"
                      className="w-full min-h-[46px] border border-slate-300 bg-white px-3.5 text-base text-[#07172F] focus:border-[#07172F] focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <button
                      type="submit"
                      disabled={savingProfile}
                      className="btn-gold-shine min-h-[46px] bg-[#E9B936] px-6 py-2.5 text-sm font-semibold text-[#07172F] transition-colors hover:bg-[#D4A526] disabled:opacity-60 cursor-pointer"
                    >
                      {savingProfile ? 'Saving Changes…' : 'Save Changes'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(false);
                        setProfileError(null);
                        setFullNameInput(customerProfile?.fullName || user?.displayName || '');
                        setPhoneInput(customerProfile?.phone || '');
                      }}
                      className="inline-flex min-h-[46px] items-center gap-1.5 border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                      <span>Cancel</span>
                    </button>
                  </div>
                </form>
              ) : (
                <dl className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="border border-slate-100 bg-[#F3F4F6]/70 p-4">
                    <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      <UserIcon className="h-3.5 w-3.5 text-[#E9B936]" />
                      <span>Full Name</span>
                    </dt>
                    <dd className="mt-2 text-base font-semibold text-[#07172F] break-words">
                      {displayName}
                    </dd>
                  </div>

                  <div className="border border-slate-100 bg-[#F3F4F6]/70 p-4">
                    <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      <Mail className="h-3.5 w-3.5 text-[#E9B936]" />
                      <span>Email Address</span>
                    </dt>
                    <dd className="mt-2 text-base font-semibold text-[#07172F] break-all">
                      {displayEmail}
                    </dd>
                  </div>

                  <div className="border border-slate-100 bg-[#F3F4F6]/70 p-4">
                    <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      <Phone className="h-3.5 w-3.5 text-[#E9B936]" />
                      <span>Mobile Number</span>
                    </dt>
                    <dd className="mt-2 text-base font-semibold text-[#07172F] tabular-nums">
                      {displayPhone}
                    </dd>
                  </div>

                  <div className="border border-slate-100 bg-[#F3F4F6]/70 p-4">
                    <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      <ShieldCheck className="h-3.5 w-3.5 text-[#E9B936]" />
                      <span>Account Type</span>
                    </dt>
                    <dd className="mt-2 inline-flex items-center border border-[#07172F]/20 bg-white px-2.5 py-0.5 text-sm font-semibold text-[#07172F]">
                      Customer
                    </dd>
                  </div>
                </dl>
              )}
            </div>
          </ScrollReveal>
        )}

        {/* Appointments Tab */}
        {activeTab === 'appointments' && (
          <ScrollReveal>
            <div className="border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="font-display text-2xl font-semibold text-[#07172F]">
                    My Appointments
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">
                    Track the status of your eye-testing requests booked while signed in.
                  </p>
                </div>
                <Link
                  to="/eye-testing"
                  className="btn-gold-shine inline-flex min-h-[44px] items-center justify-center self-start bg-[#E9B936] px-5 py-2.5 text-sm font-semibold text-[#07172F] transition-colors hover:bg-[#D4A526]"
                >
                  Book New Eye Test
                </Link>
              </div>

              {appointmentsError && (
                <div className="mt-5 border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
                  {appointmentsError}
                </div>
              )}

              {appointmentsLoading ? (
                <div className="py-14 text-center text-sm text-slate-500">
                  Loading your appointments…
                </div>
              ) : appointments.length === 0 ? (
                <div className="py-14 text-center">
                  <CalendarCheck className="mx-auto mb-3 h-10 w-10 text-[#07172F]/35" />
                  <h3 className="font-display text-xl font-semibold text-[#07172F]">
                    No appointments yet
                  </h3>
                  <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
                    When you book an eye test while signed in, it will appear here with live confirmation updates.
                  </p>
                  <Link
                    to="/eye-testing"
                    className="mt-6 inline-flex min-h-[44px] items-center justify-center bg-[#07172F] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0E2547]"
                  >
                    Schedule an Eye Test
                  </Link>
                </div>
              ) : (
                <div className="mt-6 space-y-4">
                  {appointments.map((appt) => (
                    <article
                      key={appt.id}
                      className="flex flex-col gap-4 border border-slate-200 bg-[#F3F4F6]/50 p-5 sm:flex-row sm:items-start sm:justify-between"
                    >
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <h3 className="font-display text-xl font-semibold text-[#07172F]">
                            {formatDate(appt.preferredDate)}
                          </h3>
                          <span
                            className={`inline-flex items-center border px-2.5 py-0.5 text-xs font-semibold ${statusBadgeClasses(
                              appt.status
                            )}`}
                          >
                            {statusLabel(appt.status)}
                          </span>
                        </div>
                        <p className="text-sm font-medium text-slate-700">{appt.preferredTime}</p>
                        <p className="text-sm text-slate-600 tabular-nums">
                          Contact: {appt.phone}
                        </p>
                        {appt.message && (
                          <p className="pt-1 text-sm text-slate-600 whitespace-pre-line">
                            Note: {appt.message}
                          </p>
                        )}
                      </div>
                      <p className="font-mono text-xs text-slate-500 shrink-0">Ref: {appt.id}</p>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </ScrollReveal>
        )}

        {/* Wishlist Tab */}
        {activeTab === 'wishlist' && (
          <ScrollReveal>
            <div className="border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="font-display text-2xl font-semibold text-[#07172F]">
                    My Wishlist
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">
                    Your favourite spectacles and sunglasses saved across sessions.
                  </p>
                </div>
                <Link
                  to="/wishlist"
                  className="inline-flex min-h-[42px] items-center justify-center self-start border border-[#07172F] px-5 py-2 text-sm font-semibold text-[#07172F] transition-colors hover:bg-[#07172F] hover:text-white"
                >
                  Open Full Wishlist Page
                </Link>
              </div>

              {wishlistItems.length === 0 ? (
                <div className="py-14 text-center">
                  <Heart className="mx-auto mb-3 h-10 w-10 text-[#07172F]/35" />
                  <h3 className="font-display text-xl font-semibold text-[#07172F]">
                    No saved frames yet
                  </h3>
                  <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
                    Explore our collection and tap the heart icon on any frame you like to keep it here.
                  </p>
                  <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                    <Link
                      to="/spectacles"
                      className="btn-gold-shine inline-flex min-h-[44px] items-center justify-center bg-[#E9B936] px-6 py-2.5 text-sm font-semibold text-[#07172F] hover:bg-[#D4A526]"
                    >
                      Browse Spectacles
                    </Link>
                    <Link
                      to="/sunglasses"
                      className="inline-flex min-h-[44px] items-center justify-center border border-[#07172F] px-6 py-2.5 text-sm font-semibold text-[#07172F] hover:bg-[#07172F] hover:text-white"
                    >
                      Browse Sunglasses
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {wishlistItems.map((item) => (
                    <article
                      key={item.productId}
                      className="flex flex-col overflow-hidden border border-slate-200 bg-white"
                    >
                      <div className="relative">
                        <ProductImage
                          src={item.imageUrl}
                          alt={item.name}
                          aspectClass="aspect-[4/3]"
                        />
                        <button
                          type="button"
                          disabled={removingId === item.productId}
                          onClick={() => handleRemoveWish(item.productId)}
                          aria-label={`Remove ${item.name} from wishlist`}
                          className="absolute right-2.5 top-2.5 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-rose-600 shadow hover:bg-rose-600 hover:text-white disabled:opacity-60 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <div className="p-4">
                        <p className="text-xs text-slate-500 capitalize">
                          {item.category} · {item.subcategory}
                        </p>
                        <h3 className="mt-1 font-display text-lg font-semibold text-[#07172F] line-clamp-1">
                          {item.name}
                        </h3>
                        <p className="mt-1 text-base font-semibold text-[#07172F] tabular-nums">
                          {formatINR(item.price)}
                        </p>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </ScrollReveal>
        )}
      </section>
    </div>
  );
}
