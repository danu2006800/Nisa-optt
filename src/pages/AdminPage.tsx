import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarCheck,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Plus,
  Settings,
  ShieldAlert,
  X,
} from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { AdminAppointmentsTab } from '../components/admin/AdminAppointmentsTab';
import { AdminProductModal } from '../components/admin/AdminProductModal';
import { AdminProductsTab } from '../components/admin/AdminProductsTab';
import { AdminSettingsTab } from '../components/admin/AdminSettingsTab';
import { usePageMeta, useStore } from '../context/StoreContext';
import {
  deleteAppointment,
  deleteEnquiry,
  deleteProduct,
  fetchAllAdminProducts,
  fetchAllAppointments,
  fetchAllEnquiries,
  loadSampleProductsToFirestore,
  toggleProductAvailability,
  updateAppointmentStatus,
  updateEnquiryStatus,
} from '../lib/services';
import { formatFirestoreDate, formatINR } from '../lib/storeData';
import type {
  Appointment,
  AppointmentStatus,
  ContactEnquiry,
  EnquiryStatus,
  Product,
} from '../lib/types';

type AdminTab = 'overview' | 'products' | 'appointments' | 'settings';

export function AdminPage() {
  usePageMeta(
    'Admin Dashboard — Nisa Optics',
    'Authorized administrator portal for managing Nisa Optics eyewear catalogue, appointment enquiries, and store settings.'
  );

  const { user, authReady, isAdmin, adminCheckDone, storeSettings, signInWithGoogle, logout } =
    useStore();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [products, setProducts] = useState<Product[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [enquiries, setEnquiries] = useState<ContactEnquiry[]>([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [notice, setNotice] = useState<{ text: string; isError?: boolean } | null>(null);

  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  const notify = useCallback((text: string, isError = false) => {
    setNotice({ text, isError });
    window.setTimeout(() => {
      setNotice((curr) => (curr?.text === text ? null : curr));
    }, 5000);
  }, []);

  const loadAllData = useCallback(async () => {
    if (!isAdmin) return;
    setDataLoading(true);
    try {
      const [prods, appts, enqs] = await Promise.all([
        fetchAllAdminProducts(),
        fetchAllAppointments(),
        fetchAllEnquiries(),
      ]);
      setProducts(prods);
      setAppointments(appts);
      setEnquiries(enqs);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to fetch dashboard data.', true);
    } finally {
      setDataLoading(false);
    }
  }, [isAdmin, notify]);

  useEffect(() => {
    if (isAdmin) {
      void loadAllData();
    }
  }, [isAdmin, loadAllData]);

  const handleGoogleLogin = async () => {
    setAuthError(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Sign-in could not be completed. Please try again.'
      );
    }
  };

  if (!authReady || (user && !adminCheckDone)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F3F4F6]">
        <p className="text-sm text-slate-600">Verifying administrator session...</p>
      </div>
    );
  }

  // Login Gate
  if (!user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#07172F] px-4 py-12">
        <div className="w-full max-w-md overflow-hidden bg-white shadow-2xl">
          <div className="flex items-center justify-center bg-[#07172F] px-8 py-6 border-b border-white/10">
            <BrandLogo variant="dark" className="h-14 max-w-[220px]" />
          </div>
          <div className="p-8">
          <h1 className="font-display text-2xl font-semibold text-center text-[#07172F]">
            Admin Sign In
          </h1>
          <p className="mt-2 text-center text-sm text-slate-600">
            Authorized store administrators only. Public registration is disabled.
          </p>

          {authError && (
            <div className="mt-4 border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800">
              {authError}
            </div>
          )}

          <button
            type="button"
            onClick={handleGoogleLogin}
            className="mt-6 flex w-full min-h-[46px] items-center justify-center gap-2.5 bg-[#07172F] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#0E2547] cursor-pointer"
          >
            <span>Sign in with Google</span>
          </button>

          <Link
            to="/"
            className="mt-6 flex items-center justify-center gap-1.5 text-xs font-medium text-slate-500 hover:text-[#07172F]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Nisa Optics website</span>
          </Link>
          </div>
        </div>
      </div>
    );
  }

  // Unauthorized Signed-In User Gate
  if (!isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F3F4F6] px-4 py-12">
        <div className="w-full max-w-lg border border-slate-200 bg-white p-8 text-center">
          <ShieldAlert className="mx-auto mb-3 h-10 w-10 text-rose-700" />
          <h1 className="font-display text-2xl font-semibold text-[#07172F]">
            Access Restricted
          </h1>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            Your account (<span className="font-medium text-[#07172F]">{user.email}</span>) is not listed as an authorized Nisa Optics administrator.
          </p>
          <p className="mt-3 bg-[#F3F4F6] px-3 py-2 font-mono text-[11px] text-slate-600 break-all">
            UID: {user.uid}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={logout}
              className="min-h-[42px] bg-[#07172F] px-5 py-2 text-xs font-semibold text-white hover:bg-[#0E2547] cursor-pointer"
            >
              Sign Out
            </button>
            <Link
              to="/"
              className="inline-flex min-h-[42px] items-center border border-slate-300 px-5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Return Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const totalSpectacles = products.filter((p) => p.category === 'spectacles').length;
  const totalSunglasses = products.filter((p) => p.category === 'sunglasses').length;
  const pendingAppointments = appointments.filter((a) => a.status === 'pending').length;

  const navItems: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'products', label: 'Products', icon: Package },
    { id: 'appointments', label: 'Appointments', icon: CalendarCheck },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen flex bg-[#F3F4F6] text-[#07172F]">
      {/* Sidebar (desktop) */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col bg-[#07172F] text-white">
        <div className="flex h-16 items-center border-b border-white/10 px-6">
          <Link to="/" className="whitespace-nowrap">
            <BrandLogo variant="dark" />
          </Link>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex w-full min-h-[42px] items-center gap-3 px-3.5 text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-white/10 text-[#E9B936]'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-4 space-y-3 text-xs">
          <p className="truncate text-slate-400">{user.email}</p>
          <div className="flex flex-col gap-2">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-slate-300 hover:text-[#E9B936]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>View Live Website</span>
            </Link>
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-2 text-slate-300 hover:text-white cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#07172F]/60 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        >
          <aside
            className="flex h-full w-64 flex-col bg-[#07172F] text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
              <BrandLogo variant="dark" />
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="text-slate-300 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-1 px-3 py-4">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setSidebarOpen(false);
                    }}
                    className={`flex w-full min-h-[42px] items-center gap-3 px-3.5 text-sm font-medium ${
                      activeTab === item.id
                        ? 'bg-white/10 text-[#E9B936]'
                        : 'text-slate-300'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="border-t border-white/10 p-4 space-y-2 text-xs">
              <Link to="/" className="block text-slate-300">View Live Website</Link>
              <button type="button" onClick={logout} className="block text-slate-300">Sign Out</button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin menu"
              className="flex h-9 w-9 items-center justify-center border border-slate-200 lg:hidden cursor-pointer"
            >
              <Menu className="h-4 w-4" />
            </button>
            <p className="text-xs font-medium text-slate-500">
              Admin <span className="mx-1.5">/</span>{' '}
              <span className="font-semibold text-[#07172F] capitalize">{activeTab}</span>
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setEditingProduct(null);
              setProductModalOpen(true);
            }}
            className="inline-flex min-h-[38px] items-center gap-1.5 bg-[#07172F] px-4 text-xs font-semibold text-white hover:bg-[#0E2547] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5 text-[#E9B936]" />
            <span>Add Product</span>
          </button>
        </header>

        <main className="flex-1 px-4 py-8 sm:px-6 lg:px-8 max-w-6xl w-full mx-auto">
          {notice && (
            <div
              className={`mb-6 border px-4 py-3 text-xs font-medium ${
                notice.isError
                  ? 'border-rose-200 bg-rose-50 text-rose-800'
                  : 'border-emerald-200 bg-emerald-50 text-emerald-900'
              }`}
            >
              {notice.text}
            </div>
          )}

          {activeTab === 'overview' && (
            <div className="space-y-8">
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#07172F]">
                  Store Overview
                </h1>
                <p className="mt-1 text-sm text-slate-600">
                  Manage live inventory, eye test enquiries, and contact settings for {storeSettings.businessName}.
                </p>
              </div>

              {/* KPI Strip */}
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                {[
                  { label: 'Total Products', value: products.length },
                  { label: 'Spectacles', value: totalSpectacles },
                  { label: 'Sunglasses', value: totalSunglasses },
                  {
                    label: 'Appointment Enquiries',
                    value: appointments.length,
                    sub: `${pendingAppointments} pending`,
                  },
                ].map((stat) => (
                  <div key={stat.label} className="border border-slate-200 bg-white p-5">
                    <p className="text-xs font-medium text-slate-500">{stat.label}</p>
                    <p className="mt-2 font-display text-3xl font-semibold text-[#07172F] tabular-nums">
                      {dataLoading ? '—' : stat.value}
                    </p>
                    {stat.sub && (
                      <p className="mt-1 text-[11px] text-amber-700 font-medium tabular-nums">
                        {stat.sub}
                      </p>
                    )}
                  </div>
                ))}
              </div>

              {/* Recently Added Products */}
              <div className="border border-slate-200 bg-white">
                <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
                  <h2 className="font-display text-lg font-semibold text-[#07172F]">
                    Recently Added Products
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('products')}
                    className="text-xs font-semibold text-[#07172F] hover:text-[#B88910] cursor-pointer"
                  >
                    Manage All
                  </button>
                </div>

                {products.length === 0 ? (
                  <div className="px-5 py-12 text-center text-sm text-slate-500">
                    No products published yet. Click <strong>Add Product</strong> above or open the Products tab to load sample preview items.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[560px] border-collapse text-left text-sm">
                      <tbody className="divide-y divide-slate-100">
                        {products.slice(0, 5).map((p) => (
                          <tr key={p.id} className="hover:bg-slate-50/70">
                            <td className="px-5 py-3 font-medium text-[#07172F]">{p.name}</td>
                            <td className="px-5 py-3 text-xs text-slate-600 capitalize">
                              {p.category} · {p.subcategory}
                            </td>
                            <td className="px-5 py-3 text-right font-semibold tabular-nums">
                              {formatINR(p.price)}
                            </td>
                            <td className="px-5 py-3 text-right text-xs text-slate-500">
                              {formatFirestoreDate(p.createdAt)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'products' && (
            <AdminProductsTab
              products={products}
              loading={dataLoading}
              onAdd={() => {
                setEditingProduct(null);
                setProductModalOpen(true);
              }}
              onEdit={(product) => {
                setEditingProduct(product);
                setProductModalOpen(true);
              }}
              onToggleAvailability={async (product) => {
                try {
                  await toggleProductAvailability(product.id, !product.available);
                  await loadAllData();
                  notify(
                    `"${product.name}" marked ${!product.available ? 'available' : 'unavailable'}.`
                  );
                } catch (err) {
                  notify(err instanceof Error ? err.message : 'Update failed.', true);
                }
              }}
              onDelete={async (product) => {
                try {
                  await deleteProduct(product.id, product.storagePath);
                  await loadAllData();
                  notify(`Deleted "${product.name}".`);
                } catch (err) {
                  notify(err instanceof Error ? err.message : 'Delete failed.', true);
                }
              }}
              onLoadSamples={async () => {
                try {
                  const count = await loadSampleProductsToFirestore();
                  await loadAllData();
                  notify(`Loaded ${count} clearly labeled sample products into Firestore.`);
                } catch (err) {
                  notify(err instanceof Error ? err.message : 'Failed to load samples.', true);
                }
              }}
            />
          )}

          {activeTab === 'appointments' && (
            <AdminAppointmentsTab
              appointments={appointments}
              enquiries={enquiries}
              whatsappNumber={storeSettings.whatsappNumber}
              loading={dataLoading}
              onUpdateAppointmentStatus={async (id: string, status: AppointmentStatus) => {
                try {
                  await updateAppointmentStatus(id, status);
                  setAppointments((prev) =>
                    prev.map((a) => (a.id === id ? { ...a, status } : a))
                  );
                  notify(`Appointment marked ${status}.`);
                } catch (err) {
                  notify(err instanceof Error ? err.message : 'Update failed.', true);
                }
              }}
              onDeleteAppointment={async (id: string) => {
                try {
                  await deleteAppointment(id);
                  setAppointments((prev) => prev.filter((a) => a.id !== id));
                  notify('Appointment deleted.');
                } catch (err) {
                  notify(err instanceof Error ? err.message : 'Delete failed.', true);
                }
              }}
              onUpdateEnquiryStatus={async (id: string, status: EnquiryStatus) => {
                try {
                  await updateEnquiryStatus(id, status);
                  setEnquiries((prev) =>
                    prev.map((e) => (e.id === id ? { ...e, status } : e))
                  );
                  notify(`Message marked ${status}.`);
                } catch (err) {
                  notify(err instanceof Error ? err.message : 'Update failed.', true);
                }
              }}
              onDeleteEnquiry={async (id: string) => {
                try {
                  await deleteEnquiry(id);
                  setEnquiries((prev) => prev.filter((e) => e.id !== id));
                  notify('Message deleted.');
                } catch (err) {
                  notify(err instanceof Error ? err.message : 'Delete failed.', true);
                }
              }}
            />
          )}

          {activeTab === 'settings' && <AdminSettingsTab onNotify={notify} />}
        </main>
      </div>

      <AdminProductModal
        open={productModalOpen}
        editingProduct={editingProduct}
        onClose={() => setProductModalOpen(false)}
        onSaved={async (msg) => {
          notify(msg);
          await loadAllData();
        }}
      />
    </div>
  );
}
