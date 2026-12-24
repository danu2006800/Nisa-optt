import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { Camera, Check, Copy, ExternalLink, ImagePlus, Trash2, Upload, UserPlus } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import {
  FIREBASE_PROJECT_ID,
  FIRESTORE_DATABASE_ID,
  STORAGE_BUCKET,
} from '../../lib/firebase';
import {
  addAdminByUid,
  fetchAdminsList,
  normalizeImageUrl,
  removeAdminByUid,
  saveStoreSettings,
  uploadImageWithProgress,
  validateImageFile,
  validateImageUrl,
} from '../../lib/services';
import {
  OWNER_ADMIN_EMAIL,
  type AdminUserRecord,
  type StoreSettings,
} from '../../lib/types';

interface AdminSettingsTabProps {
  onNotify: (msg: string, isError?: boolean) => void;
}

export function AdminSettingsTab({ onNotify }: AdminSettingsTabProps) {
  const { user, storeSettings, refreshSettings } = useStore();
  const logoInputRef = useRef<HTMLInputElement | null>(null);

  const [form, setForm] = useState<StoreSettings>(storeSettings);
  const [saving, setSaving] = useState(false);
  const [logoProgress, setLogoProgress] = useState<number | null>(null);
  const [storePhotoProgress, setStorePhotoProgress] = useState<Record<string, number | null>>({});
  const [logoUrlDraft, setLogoUrlDraft] = useState('');
  const [storeUrlDrafts, setStoreUrlDrafts] = useState<Record<string, string>>({});

  const [admins, setAdmins] = useState<AdminUserRecord[]>([]);
  const [newAdminUid, setNewAdminUid] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [addingAdmin, setAddingAdmin] = useState(false);
  const [copiedRules, setCopiedRules] = useState(false);

  const storageConsoleUrl = `https://console.firebase.google.com/project/${FIREBASE_PROJECT_ID}/storage`;
  const storageRulesSnippet = `rules_version = '2';

service firebase.storage {
  match /b/{bucket}/o {
    function isVerifiedAdmin() {
      return request.auth != null
        && request.auth.token.email_verified == true
        && (
          request.auth.token.email == '${OWNER_ADMIN_EMAIL}'
          || firestore.exists(/databases/${FIRESTORE_DATABASE_ID}/documents/admins/$(request.auth.uid))
        );
    }

    function isValidImageUpload() {
      return request.resource.size > 0
        && request.resource.size <= 5 * 1024 * 1024
        && request.resource.contentType.matches('image/(jpeg|jpg|png|webp)');
    }

    match /products/{fileName} {
      allow read: if true;
      allow create, update: if isVerifiedAdmin() && isValidImageUpload();
      allow delete: if isVerifiedAdmin();
    }

    match /branding/{fileName} {
      allow read: if true;
      allow create, update: if isVerifiedAdmin() && isValidImageUpload();
      allow delete: if isVerifiedAdmin();
    }

    match /store/{fileName} {
      allow read: if true;
      allow create, update: if isVerifiedAdmin() && isValidImageUpload();
      allow delete: if isVerifiedAdmin();
    }

    match /{allPaths=**} {
      allow read, write: if false;
    }
  }
}`;

  const handleCopyStorageRules = async () => {
    try {
      await navigator.clipboard.writeText(storageRulesSnippet);
      setCopiedRules(true);
      onNotify('Copied storage.rules to clipboard.');
      setTimeout(() => setCopiedRules(false), 2500);
    } catch {
      onNotify('Could not copy automatically. Please copy from the rules box below.', true);
    }
  };

  const isOwner =
    user?.email?.toLowerCase() === OWNER_ADMIN_EMAIL.toLowerCase() && user?.emailVerified;

  useEffect(() => {
    setForm(storeSettings);
  }, [storeSettings]);

  useEffect(() => {
    if (!user) return;
    fetchAdminsList()
      .then(setAdmins)
      .catch(() => setAdmins([]));
  }, [user]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveStoreSettings(form);
      await refreshSettings();
      onNotify('Store settings saved and published.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to save settings.', true);
    } finally {
      setSaving(false);
    }
  };

  const handleLogoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const errMsg = validateImageFile(file);
    if (errMsg) {
      onNotify(errMsg, true);
      e.target.value = '';
      return;
    }

    setLogoProgress(0);
    try {
      const { downloadUrl } = await uploadImageWithProgress(file, 'branding', (pct) =>
        setLogoProgress(pct)
      );
      const next = { ...form, logoUrl: downloadUrl };
      setForm(next);
      await saveStoreSettings(next);
      await refreshSettings();
      onNotify('Official Nisa Optics logo uploaded and updated.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Logo upload failed.', true);
    } finally {
      setLogoProgress(null);
      e.target.value = '';
    }
  };

  type StorePhotoKey = 'storefrontPhotoUrl' | 'displayWallPhotoUrl' | 'eyeExamPhotoUrl';

  const handleStorePhotoUpload = async (
    key: StorePhotoKey,
    label: string,
    e: ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const errMsg = validateImageFile(file);
    if (errMsg) {
      onNotify(errMsg, true);
      e.target.value = '';
      return;
    }

    setStorePhotoProgress((prev) => ({ ...prev, [key]: 0 }));
    try {
      const { downloadUrl } = await uploadImageWithProgress(file, 'store', (pct) =>
        setStorePhotoProgress((prev) => ({ ...prev, [key]: pct }))
      );
      const next = { ...form, [key]: downloadUrl };
      setForm(next);
      await saveStoreSettings(next);
      await refreshSettings();
      onNotify(`${label} photo uploaded and published on About Us.`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : `${label} upload failed.`, true);
    } finally {
      setStorePhotoProgress((prev) => ({ ...prev, [key]: null }));
      e.target.value = '';
    }
  };

  const handleApplyLogoUrl = async () => {
    const trimmed = normalizeImageUrl(logoUrlDraft);
    const urlErr = validateImageUrl(trimmed);
    if (urlErr || !trimmed) {
      onNotify(urlErr || 'Please paste a valid https:// logo URL.', true);
      return;
    }
    try {
      const next = { ...form, logoUrl: trimmed };
      setForm(next);
      await saveStoreSettings(next);
      await refreshSettings();
      setLogoUrlDraft('');
      onNotify('Official Nisa Optics logo updated.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Could not update logo URL.', true);
    }
  };

  const handleApplyStorePhotoUrl = async (key: StorePhotoKey, label: string) => {
    const trimmed = normalizeImageUrl(storeUrlDrafts[key] || '');
    const urlErr = validateImageUrl(trimmed);
    if (urlErr || !trimmed) {
      onNotify(urlErr || `Please paste a valid https:// URL for ${label}.`, true);
      return;
    }
    try {
      const next = { ...form, [key]: trimmed };
      setForm(next);
      await saveStoreSettings(next);
      await refreshSettings();
      setStoreUrlDrafts((prev) => ({ ...prev, [key]: '' }));
      onNotify(`${label} photo updated and published on About Us.`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : `Could not save ${label} URL.`, true);
    }
  };

  const handleRemoveStorePhoto = async (key: StorePhotoKey, label: string) => {
    try {
      const next = { ...form, [key]: '' };
      setForm(next);
      await saveStoreSettings(next);
      await refreshSettings();
      onNotify(`${label} photo removed.`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : `Could not remove ${label} photo.`, true);
    }
  };

  const handleAddAdmin = async (e: FormEvent) => {
    e.preventDefault();
    setAddingAdmin(true);
    try {
      await addAdminByUid(newAdminUid, newAdminEmail);
      setNewAdminUid('');
      setNewAdminEmail('');
      const updated = await fetchAdminsList();
      setAdmins(updated);
      onNotify('Authorized admin added.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Could not add admin.', true);
    } finally {
      setAddingAdmin(false);
    }
  };

  const handleRemoveAdmin = async (uid: string) => {
    try {
      await removeAdminByUid(uid);
      setAdmins((prev) => prev.filter((a) => a.uid !== uid));
      onNotify('Admin access removed.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Could not remove admin.', true);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-2xl font-semibold text-[#07172F]">
          Store Settings &amp; Branding
        </h2>
        <p className="text-sm text-slate-600">
          Update the official logo, contact numbers, WhatsApp enquiry number, hours, and social links.
        </p>
      </div>

      {/* Official Logo Upload */}
      <div className="border border-slate-200 bg-white p-6 space-y-4">
        <h3 className="font-display text-lg font-semibold text-[#07172F]">
          Official Nisa Optics Logo
        </h3>
        <p className="text-xs text-slate-600">
          Upload your exact official PNG, JPG, or WEBP logo file (preserving navy blue and golden yellow proportions). It will appear automatically in the header and footer.
        </p>

        <div className="flex flex-wrap items-center gap-6">
          <div className="flex h-20 w-56 items-center justify-center border border-[#07172F] bg-[#07172F] px-4">
            <img
              src={form.logoUrl || '/assets/aistudio/image_1be96ee1.png'}
              alt="Official Nisa Optics logo"
              referrerPolicy="no-referrer"
              className="max-h-14 w-auto object-contain"
            />
          </div>

          <div className="space-y-2">
            <input
              ref={logoInputRef}
              type="file"
              accept="image/jpeg,image/jpg,image/png,image/webp"
              onChange={handleLogoUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => logoInputRef.current?.click()}
              className="inline-flex min-h-[40px] items-center gap-2 bg-[#07172F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0E2547] cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5 text-[#E9B936]" />
              <span>Replace Official Logo</span>
            </button>
            {logoProgress !== null && (
              <p className="text-xs text-slate-600 tabular-nums">Uploading: {logoProgress}%</p>
            )}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <input
                type="text"
                maxLength={2000}
                value={logoUrlDraft}
                onChange={(e) => setLogoUrlDraft(e.target.value)}
                placeholder="Or paste hosted https:// logo URL"
                className="min-h-[36px] w-64 border border-slate-300 px-3 text-xs text-[#07172F] focus:border-[#07172F] focus:outline-none"
              />
              <button
                type="button"
                onClick={handleApplyLogoUrl}
                className="min-h-[36px] border border-[#07172F] px-3 text-xs font-semibold text-[#07172F] hover:bg-slate-50 cursor-pointer"
              >
                Use URL
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Store Photographs (About Us Page) */}
      <div className="border border-slate-200 bg-white p-6 space-y-4">
        <div>
          <h3 className="font-display text-lg font-semibold text-[#07172F]">
            Store Photographs (About Us Page)
          </h3>
          <p className="text-xs text-slate-600 mt-1">
            Upload real photos from your phone camera or computer for the 3 slots on the About Us page. Changes go live immediately.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          {(
            [
              { key: 'storefrontPhotoUrl', label: 'Storefront Exterior' },
              { key: 'displayWallPhotoUrl', label: 'Frame Display Wall' },
              { key: 'eyeExamPhotoUrl', label: 'Eye Examination Area' },
            ] as const
          ).map(({ key, label }) => {
            const url = form[key] || '';
            const progress = storePhotoProgress[key] ?? null;
            const fileInputId = `store-file-${key}`;
            const cameraInputId = `store-cam-${key}`;

            return (
              <div key={key} className="border border-slate-200 p-3 space-y-3 flex flex-col">
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#F3F4F6] flex items-center justify-center">
                  {url ? (
                    <img
                      src={url}
                      alt={label}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex flex-col items-center gap-1.5 text-slate-400 p-3 text-center">
                      <ImagePlus className="h-6 w-6" strokeWidth={1.5} />
                      <span className="text-[11px]">No photo yet</span>
                    </div>
                  )}
                </div>

                <p className="text-xs font-semibold text-[#07172F]">{label}</p>

                {progress !== null && (
                  <p className="text-[11px] text-slate-600 tabular-nums">
                    Uploading: {progress}%
                  </p>
                )}

                <input
                  id={cameraInputId}
                  type="file"
                  accept="image/jpeg,image/jpg,image/png,image/webp"
                  capture="environment"
                  onChange={(e) => handleStorePhotoUpload(key, label, e)}
                  className="hidden"
                />
                <input
                  id={fileInputId}
                  type="file"
                  accept="image/jpeg,image/jpg,image/png,image/webp"
                  onChange={(e) => handleStorePhotoUpload(key, label, e)}
                  className="hidden"
                />

                <div className="mt-auto flex flex-wrap gap-2">
                  <label
                    htmlFor={cameraInputId}
                    className="inline-flex min-h-[34px] flex-1 items-center justify-center gap-1 bg-[#07172F] px-2.5 text-[11px] font-semibold text-white hover:bg-[#0E2547] cursor-pointer whitespace-nowrap"
                  >
                    <Camera className="h-3 w-3 text-[#E9B936]" />
                    <span>Camera</span>
                  </label>
                  <label
                    htmlFor={fileInputId}
                    className="inline-flex min-h-[34px] flex-1 items-center justify-center gap-1 border border-[#07172F] px-2.5 text-[11px] font-semibold text-[#07172F] hover:bg-slate-50 cursor-pointer whitespace-nowrap"
                  >
                    <Upload className="h-3 w-3" />
                    <span>{url ? 'Replace' : 'Upload'}</span>
                  </label>
                  {url && (
                    <button
                      type="button"
                      onClick={() => handleRemoveStorePhoto(key, label)}
                      aria-label={`Remove ${label} photo`}
                      className="inline-flex h-[34px] w-[34px] items-center justify-center border border-slate-200 text-rose-700 hover:bg-rose-50 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                <div className="flex gap-1.5 pt-1">
                  <input
                    type="text"
                    maxLength={2000}
                    value={storeUrlDrafts[key] || ''}
                    onChange={(e) =>
                      setStoreUrlDrafts((prev) => ({ ...prev, [key]: e.target.value }))
                    }
                    placeholder="Or paste https:// image URL"
                    className="min-h-[32px] min-w-0 flex-1 border border-slate-300 px-2 text-[11px] text-[#07172F] focus:border-[#07172F] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => handleApplyStorePhotoUrl(key, label)}
                    className="min-h-[32px] shrink-0 border border-[#07172F] px-2.5 text-[11px] font-semibold text-[#07172F] hover:bg-slate-50 cursor-pointer"
                  >
                    Save
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Store Info Form */}
      <form onSubmit={handleSave} className="border border-slate-200 bg-white p-6 space-y-5">
        <h3 className="font-display text-lg font-semibold text-[#07172F]">
          Business &amp; Contact Information
        </h3>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="set-name" className="block text-xs font-semibold text-[#07172F] mb-1.5">
              Business Name *
            </label>
            <input
              id="set-name"
              type="text"
              required
              value={form.businessName}
              onChange={(e) => setForm({ ...form, businessName: e.target.value })}
              className="w-full min-h-[42px] border border-slate-300 px-3 text-sm"
            />
          </div>

          <div>
            <label htmlFor="set-phone" className="block text-xs font-semibold text-[#07172F] mb-1.5">
              Business Phone Number
            </label>
            <input
              id="set-phone"
              type="tel"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+91 ..."
              className="w-full min-h-[42px] border border-slate-300 px-3 text-sm"
            />
          </div>

          <div>
            <label htmlFor="set-wa" className="block text-xs font-semibold text-[#07172F] mb-1.5">
              WhatsApp Business Number
            </label>
            <input
              id="set-wa"
              type="tel"
              value={form.whatsappNumber}
              onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
              placeholder="e.g. 9198XXXXXXXX (country code, digits)"
              className="w-full min-h-[42px] border border-slate-300 px-3 text-sm"
            />
          </div>

          <div>
            <label htmlFor="set-email" className="block text-xs font-semibold text-[#07172F] mb-1.5">
              Public Contact Email
            </label>
            <input
              id="set-email"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="store@example.com"
              className="w-full min-h-[42px] border border-slate-300 px-3 text-sm"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="set-address" className="block text-xs font-semibold text-[#07172F] mb-1.5">
              Store Address *
            </label>
            <textarea
              id="set-address"
              rows={2}
              required
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full border border-slate-300 p-3 text-sm"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="set-hours" className="block text-xs font-semibold text-[#07172F] mb-1.5">
              Opening Hours
            </label>
            <textarea
              id="set-hours"
              rows={2}
              value={form.openingHours}
              onChange={(e) => setForm({ ...form, openingHours: e.target.value })}
              placeholder="e.g. Mon – Sat: 10:00 AM – 9:00 PM | Sun: Closed"
              className="w-full border border-slate-300 p-3 text-sm"
            />
          </div>

          <div>
            <label htmlFor="set-ig" className="block text-xs font-semibold text-[#07172F] mb-1.5">
              Instagram URL
            </label>
            <input
              id="set-ig"
              type="url"
              value={form.instagramUrl}
              onChange={(e) => setForm({ ...form, instagramUrl: e.target.value })}
              placeholder="https://instagram.com/..."
              className="w-full min-h-[42px] border border-slate-300 px-3 text-sm"
            />
          </div>

          <div>
            <label htmlFor="set-fb" className="block text-xs font-semibold text-[#07172F] mb-1.5">
              Facebook URL
            </label>
            <input
              id="set-fb"
              type="url"
              value={form.facebookUrl}
              onChange={(e) => setForm({ ...form, facebookUrl: e.target.value })}
              placeholder="https://facebook.com/..."
              className="w-full min-h-[42px] border border-slate-300 px-3 text-sm"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="set-maps" className="block text-xs font-semibold text-[#07172F] mb-1.5">
              Google Maps Link
            </label>
            <input
              id="set-maps"
              type="url"
              value={form.googleMapsUrl}
              onChange={(e) => setForm({ ...form, googleMapsUrl: e.target.value })}
              className="w-full min-h-[42px] border border-slate-300 px-3 text-sm"
            />
          </div>
        </div>

        <div className="pt-2">
          <button
            type="submit"
            disabled={saving}
            className="min-h-[42px] bg-[#07172F] px-6 py-2 text-xs font-semibold text-white hover:bg-[#0E2547] disabled:opacity-60 cursor-pointer"
          >
            {saving ? 'Saving Settings...' : 'Save Settings'}
          </button>
        </div>
      </form>

      {/* Admin Access Control */}
      <div className="border border-slate-200 bg-white p-6 space-y-4">
        <h3 className="font-display text-lg font-semibold text-[#07172F]">
          Authorized Administrators
        </h3>
        <p className="text-xs text-slate-600">
          Primary owner account: <span className="font-mono">{OWNER_ADMIN_EMAIL}</span>. Your current signed-in UID:{' '}
          <span className="font-mono">{user?.uid}</span>
        </p>

        {isOwner && (
          <form onSubmit={handleAddAdmin} className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <input
              type="text"
              required
              value={newAdminUid}
              onChange={(e) => setNewAdminUid(e.target.value)}
              placeholder="Firebase Auth UID"
              className="min-h-[40px] border border-slate-300 px-3 text-xs font-mono"
            />
            <input
              type="email"
              required
              value={newAdminEmail}
              onChange={(e) => setNewAdminEmail(e.target.value)}
              placeholder="Admin Google email"
              className="min-h-[40px] border border-slate-300 px-3 text-xs"
            />
            <button
              type="submit"
              disabled={addingAdmin}
              className="inline-flex min-h-[40px] items-center justify-center gap-1.5 bg-[#07172F] px-4 text-xs font-semibold text-white hover:bg-[#0E2547] disabled:opacity-60 cursor-pointer"
            >
              <UserPlus className="h-3.5 w-3.5 text-[#E9B936]" />
              <span>{addingAdmin ? 'Adding...' : 'Grant Admin'}</span>
            </button>
          </form>
        )}

        {admins.length > 0 && (
          <ul className="divide-y divide-slate-100 border border-slate-200">
            {admins.map((a) => (
              <li key={a.uid} className="flex items-center justify-between px-4 py-2.5 text-xs">
                <div>
                  <span className="font-medium text-[#07172F]">{a.email}</span>
                  <span className="ml-2 font-mono text-slate-400">{a.uid}</span>
                </div>
                {isOwner && (
                  <button
                    type="button"
                    onClick={() => handleRemoveAdmin(a.uid)}
                    className="text-rose-700 hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="h-3 w-3" />
                    <span>Remove</span>
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Firebase Configuration Reference */}
      <div className="border border-slate-200 bg-[#F3F4F6] p-6 space-y-3 text-xs text-slate-700">
        <h3 className="font-display text-lg font-semibold text-[#07172F]">
          Firebase Backend Setup Guide
        </h3>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 font-mono text-[11px] bg-white border border-slate-200 p-3">
          <div>
            <span className="text-slate-400 block">Project ID</span>
            <span>{FIREBASE_PROJECT_ID}</span>
          </div>
          <div>
            <span className="text-slate-400 block">Firestore DB</span>
            <span className="break-all">{FIRESTORE_DATABASE_ID}</span>
          </div>
          <div>
            <span className="text-slate-400 block">Storage Bucket</span>
            <span className="break-all">{STORAGE_BUCKET}</span>
          </div>
        </div>
        <ol className="list-decimal list-inside space-y-1.5 leading-relaxed">
          <li>
            <strong>Authentication:</strong> Google Sign-In is configured by default. Public registration is disabled by Firestore security rules. If you want Email/Password login as well, enable it under Firebase Console → Authentication → Sign-in method.
          </li>
          <li>
            <strong>Cloud Firestore:</strong> Security rules in <span className="font-mono">firestore.rules</span> are deployed. Public visitors can only read available products and store settings, and submit enquiries.
          </li>
          <li>
            <strong>Firebase Storage:</strong> Enable Storage in Firebase Console (<strong>Build → Storage → Get Started</strong>), then open <strong>Storage → Rules</strong>, paste the rules below, and click <strong>Publish</strong> so verified admins can upload product photos, the logo, and store photos.
          </li>
        </ol>

        <div className="pt-2 flex flex-wrap items-center gap-3">
          <a
            href={storageConsoleUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[38px] items-center gap-1.5 bg-[#07172F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0E2547]"
          >
            <ExternalLink className="h-3.5 w-3.5 text-[#E9B936]" />
            <span>Open Firebase Storage Console</span>
          </a>
          <button
            type="button"
            onClick={handleCopyStorageRules}
            className="inline-flex min-h-[38px] items-center gap-1.5 border border-[#07172F] bg-white px-4 py-2 text-xs font-semibold text-[#07172F] hover:bg-slate-50 cursor-pointer"
          >
            {copiedRules ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-700" />
                <span>Copied storage.rules</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy storage.rules</span>
              </>
            )}
          </button>
        </div>

        <pre className="max-h-56 overflow-auto border border-slate-200 bg-white p-3 font-mono text-[11px] leading-relaxed text-[#07172F]">
          {storageRulesSnippet}
        </pre>
      </div>
    </div>
  );
}
