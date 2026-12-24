import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  browserLocalPersistence,
  browserSessionPersistence,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { auth, googleProvider } from '../lib/firebase';
import {
  addWishlistItem,
  checkIsAuthorizedAdmin,
  ensureCustomerProfile,
  fetchCustomerProfile,
  fetchStoreSettings,
  removeWishlistItem,
  subscribeCustomerWishlist,
  subscribeStoreSettings,
  updateCustomerProfile,
} from '../lib/services';
import { DEFAULT_STORE_SETTINGS } from '../lib/storeData';
import type { CustomerProfile, Product, StoreSettings, WishlistItem } from '../lib/types';

interface StoreContextValue {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  adminCheckDone: boolean;
  customerProfile: CustomerProfile | null;
  profileLoaded: boolean;
  wishlistItems: WishlistItem[];
  wishlistIds: Set<string>;
  storeSettings: StoreSettings;
  settingsLoaded: boolean;
  authPromptOpen: boolean;
  openAuthPrompt: (message?: string) => void;
  closeAuthPrompt: () => void;
  authPromptMessage: string;
  signInWithGoogle: () => Promise<void>;
  signInCustomerWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string, rememberMe: boolean) => Promise<void>;
  registerCustomer: (input: {
    fullName: string;
    email: string;
    phone: string;
    password: string;
  }) => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
  updateCustomerProfileDetails: (updates: { fullName: string; phone: string }) => Promise<void>;
  toggleWishlist: (product: Product) => Promise<'added' | 'removed' | 'auth-required'>;
  removeFromWishlist: (productId: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshSettings: () => Promise<void>;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminCheckDone, setAdminCheckDone] = useState(false);
  const [customerProfile, setCustomerProfile] = useState<CustomerProfile | null>(null);
  const [profileLoaded, setProfileLoaded] = useState(false);
  const [wishlistItems, setWishlistItems] = useState<WishlistItem[]>([]);
  const [storeSettings, setStoreSettings] = useState<StoreSettings>(DEFAULT_STORE_SETTINGS);
  const [settingsLoaded, setSettingsLoaded] = useState(false);

  const [authPromptOpen, setAuthPromptOpen] = useState(false);
  const [authPromptMessage, setAuthPromptMessage] = useState(
    'Please sign in to save your favourite frames to your wishlist.'
  );

  const openAuthPrompt = useCallback((message?: string) => {
    setAuthPromptMessage(
      message || 'Please sign in to save your favourite frames to your wishlist.'
    );
    setAuthPromptOpen(true);
  }, []);

  const closeAuthPrompt = useCallback(() => {
    setAuthPromptOpen(false);
  }, []);

  const refreshSettings = useCallback(async () => {
    const next = await fetchStoreSettings();
    setStoreSettings(next);
    setSettingsLoaded(true);
  }, []);

  useEffect(() => {
    const unsub = subscribeStoreSettings((next) => {
      setStoreSettings(next);
      setSettingsLoaded(true);
    });
    return unsub;
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (!nextUser) {
        setIsAdmin(false);
        setAdminCheckDone(true);
        setCustomerProfile(null);
        setProfileLoaded(true);
        setWishlistItems([]);
        return;
      }

      setAdminCheckDone(false);
      setProfileLoaded(false);

      const [allowed, profile] = await Promise.all([
        checkIsAuthorizedAdmin(nextUser.uid, nextUser.email, nextUser.emailVerified),
        fetchCustomerProfile(nextUser.uid),
      ]);

      setIsAdmin(allowed);
      setAdminCheckDone(true);
      setCustomerProfile(profile);
      setProfileLoaded(true);
    });
    return unsub;
  }, []);

  useEffect(() => {
    const uid = user?.uid;
    if (!uid) {
      setWishlistItems([]);
      return;
    }
    const unsub = subscribeCustomerWishlist(uid, (items) => {
      setWishlistItems(items);
    });
    return unsub;
  }, [user?.uid]);

  const wishlistIds = useMemo(
    () => new Set(wishlistItems.map((item) => item.productId)),
    [wishlistItems]
  );

  // Preserved admin Google Sign-In flow
  const signInWithGoogle = useCallback(async () => {
    await signInWithPopup(auth, googleProvider);
  }, []);

  // Customer Google Sign-In (ensures private /customers/{uid} profile exists)
  const signInCustomerWithGoogle = useCallback(async () => {
    await setPersistence(auth, browserLocalPersistence);
    const cred = await signInWithPopup(auth, googleProvider);
    const u = cred.user;
    const profile = await ensureCustomerProfile(u.uid, {
      fullName: u.displayName || u.email?.split('@')[0] || 'Customer',
      email: u.email || '',
      phone: u.phoneNumber || '',
    });
    setCustomerProfile(profile);
    setProfileLoaded(true);
  }, []);

  const signInWithEmail = useCallback(
    async (email: string, password: string, rememberMe: boolean) => {
      await setPersistence(auth, rememberMe ? browserLocalPersistence : browserSessionPersistence);
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      const u = cred.user;
      const profile = await ensureCustomerProfile(u.uid, {
        fullName: u.displayName || u.email?.split('@')[0] || 'Customer',
        email: u.email || email.trim(),
        phone: u.phoneNumber || '',
      });
      setCustomerProfile(profile);
      setProfileLoaded(true);
    },
    []
  );

  const registerCustomer = useCallback(
    async (input: { fullName: string; email: string; phone: string; password: string }) => {
      await setPersistence(auth, browserLocalPersistence);
      const cred = await createUserWithEmailAndPassword(auth, input.email.trim(), input.password);
      const u = cred.user;
      try {
        await updateProfile(u, { displayName: input.fullName.trim() });
      } catch {
        // Non-critical if displayName update fails
      }
      const profile = await ensureCustomerProfile(u.uid, {
        fullName: input.fullName.trim(),
        email: input.email.trim(),
        phone: input.phone.trim(),
      });
      setCustomerProfile(profile);
      setProfileLoaded(true);
    },
    []
  );

  const sendPasswordReset = useCallback(async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim());
  }, []);

  const updateCustomerProfileDetails = useCallback(
    async (updates: { fullName: string; phone: string }) => {
      const current = auth.currentUser;
      if (!current) throw new Error('Please sign in to update your profile.');

      // Create profile document first if this account existed before customer profiles
      if (!customerProfile) {
        const created = await ensureCustomerProfile(current.uid, {
          fullName: updates.fullName,
          email: current.email || '',
          phone: updates.phone,
        });
        setCustomerProfile(created);
      } else {
        await updateCustomerProfile(current.uid, updates);
        setCustomerProfile((prev) =>
          prev
            ? {
                ...prev,
                fullName: updates.fullName.trim(),
                phone: updates.phone.trim(),
              }
            : prev
        );
      }

      try {
        await updateProfile(current, { displayName: updates.fullName.trim() });
      } catch {
        // ignore optional auth displayName sync failure
      }
    },
    [customerProfile]
  );

  const toggleWishlist = useCallback(
    async (product: Product): Promise<'added' | 'removed' | 'auth-required'> => {
      const uid = auth.currentUser?.uid;
      if (!uid) {
        openAuthPrompt('Sign in or create an account to save favourite frames to your wishlist.');
        return 'auth-required';
      }
      const safeId = product.id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 128);
      if (wishlistIds.has(safeId)) {
        await removeWishlistItem(uid, safeId);
        return 'removed';
      }
      await addWishlistItem(uid, product);
      return 'added';
    },
    [wishlistIds, openAuthPrompt]
  );

  const removeFromWishlist = useCallback(async (productId: string) => {
    const uid = auth.currentUser?.uid;
    if (!uid) return;
    await removeWishlistItem(uid, productId);
  }, []);

  const logout = useCallback(async () => {
    await signOut(auth);
    setCustomerProfile(null);
    setWishlistItems([]);
  }, []);

  return (
    <StoreContext.Provider
      value={{
        user,
        authReady,
        isAdmin,
        adminCheckDone,
        customerProfile,
        profileLoaded,
        wishlistItems,
        wishlistIds,
        storeSettings,
        settingsLoaded,
        authPromptOpen,
        openAuthPrompt,
        closeAuthPrompt,
        authPromptMessage,
        signInWithGoogle,
        signInCustomerWithGoogle,
        signInWithEmail,
        registerCustomer,
        sendPasswordReset,
        updateCustomerProfileDetails,
        toggleWishlist,
        removeFromWishlist,
        logout,
        refreshSettings,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}

export function usePageMeta(title: string, description: string): void {
  useEffect(() => {
    document.title = title;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', description);
    }
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) {
      ogTitle.setAttribute('content', title);
    }
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) {
      ogDesc.setAttribute('content', description);
    }
  }, [title, description]);
}
