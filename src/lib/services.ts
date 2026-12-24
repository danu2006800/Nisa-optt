import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  deleteObject,
  getDownloadURL,
  ref,
  uploadBytesResumable,
} from 'firebase/storage';
import { auth, db, handleFirestoreError, OperationType, storage } from './firebase';
import { DEFAULT_STORE_SETTINGS, SAMPLE_PRODUCTS_TEMPLATE } from './storeData';
import {
  type AdminUserRecord,
  type Appointment,
  type AppointmentStatus,
  type ContactEnquiry,
  type CustomerProfile,
  type EnquiryStatus,
  FIELD_LIMITS,
  OWNER_ADMIN_EMAIL,
  type Product,
  type ProductCategory,
  type StoreSettings,
  type WishlistItem,
} from './types';

export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

export function validateImageFile(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type.toLowerCase())) {
    return 'Please select a valid image file (JPG, JPEG, PNG, or WEBP).';
  }
  if (file.size <= 0) {
    return 'The selected file is empty.';
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return 'Image file size must be 5 MB or smaller.';
  }
  return null;
}

export function normalizeImageUrl(rawUrl: string): string {
  const url = rawUrl.trim();
  if (!url) return '';

  // Google Images redirect URL -> extract real imgurl
  try {
    if (url.includes('google.') && url.includes('/imgres') && url.includes('imgurl=')) {
      const parsed = new URL(url);
      const imgUrl = parsed.searchParams.get('imgurl');
      if (imgUrl) return imgUrl.trim();
    }
  } catch {
    // ignore invalid URL parsing
  }

  // Google Drive share links -> direct lh3 embed URL
  const driveFileMatch = url.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/i);
  if (driveFileMatch?.[1]) {
    return `https://lh3.googleusercontent.com/d/${driveFileMatch[1]}`;
  }
  const driveIdMatch = url.match(/drive\.google\.com\/(?:open|uc)\?(?:[^#]*&)?id=([a-zA-Z0-9_-]+)/i);
  if (driveIdMatch?.[1]) {
    return `https://lh3.googleusercontent.com/d/${driveIdMatch[1]}`;
  }

  // Dropbox share links -> raw=1 direct image
  if (/^https?:\/\/(www\.)?dropbox\.com\//i.test(url)) {
    try {
      const parsed = new URL(url);
      parsed.searchParams.delete('dl');
      parsed.searchParams.set('raw', '1');
      return parsed.toString();
    } catch {
      return url;
    }
  }

  // Single Imgur page link (not album/gallery/direct) -> direct i.imgur.com link
  const imgurMatch = url.match(/^https?:\/\/(?:www\.)?imgur\.com\/([a-zA-Z0-9]{5,10})\/?$/i);
  if (imgurMatch?.[1]) {
    return `https://i.imgur.com/${imgurMatch[1]}.jpg`;
  }

  return url;
}

export function validateImageUrl(rawUrl: string): string | null {
  const url = normalizeImageUrl(rawUrl);
  if (!url) return null;
  if (url.toLowerCase().startsWith('data:')) {
    return 'Please paste a hosted image link (https://...), not a base64 data string.';
  }
  if (url.length > FIELD_LIMITS.imageUrlMax) {
    return `Image URL must be ${FIELD_LIMITS.imageUrlMax} characters or less.`;
  }
  if (!url.startsWith('https://') && !url.startsWith('http://') && !url.startsWith('/')) {
    return 'Image URL must start with https://, http://, or /.';
  }
  if (/^https?:\/\/(?:www\.)?ibb\.co\/(?!$)/i.test(url)) {
    return 'That is an ImgBB webpage link. Open it, right-click the photo, choose "Copy image address" (starts with https://i.ibb.co/...), and paste that link.';
  }
  if (/^https?:\/\/(?:www\.)?postimg\.cc\/(?!$)/i.test(url)) {
    return 'That is a Postimages webpage link. Right-click the photo, choose "Copy image address" (starts with https://i.postimg.cc/...), and paste that link.';
  }
  if (/^https?:\/\/(?:www\.)?imgur\.com\/(a|gallery)\//i.test(url)) {
    return 'That is an Imgur gallery link. Right-click the specific photo and choose "Copy image address" (starts with https://i.imgur.com/...).';
  }
  return null;
}

function generateDocId(prefix: string): string {
  const randomPart =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 16)
      : `${Date.now()}${Math.random().toString(36).slice(2, 10)}`;
  return `${prefix}-${randomPart}`.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
}

export async function uploadImageWithProgress(
  file: File,
  folder: 'products' | 'branding' | 'store',
  onProgress?: (percent: number) => void
): Promise<{ downloadUrl: string; storagePath: string }> {
  const validationError = validateImageFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  const ext = file.name.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
  const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const storagePath = `${folder}/${safeName}`;
  const storageRef = ref(storage, storagePath);

  return new Promise((resolve, reject) => {
    const uploadTask = uploadBytesResumable(storageRef, file, {
      contentType: file.type,
    });

    uploadTask.on(
      'state_changed',
      (snapshot) => {
        const pct = snapshot.totalBytes
          ? Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100)
          : 0;
        onProgress?.(pct);
      },
      (err) => {
        const storageErr = err as {
          code?: string;
          message?: string;
          customData?: { serverResponse?: string };
        };
        const code = storageErr?.code || '';
        const msg = storageErr?.message || 'Failed to upload image to Firebase Storage.';

        let friendly = msg;
        if (
          code === 'storage/unauthorized' ||
          msg.includes('storage/unauthorized') ||
          msg.includes('permission')
        ) {
          friendly =
            'Storage upload permission denied. Open Firebase Console → Storage → Rules, paste storage.rules from Settings → Firebase Backend Setup Guide, and click Publish.';
        } else if (
          code === 'storage/bucket-not-found' ||
          code === 'storage/object-not-found' ||
          msg.includes('bucket-not-found') ||
          msg.includes('storage/object-not-found')
        ) {
          friendly =
            'Firebase Storage is not initialized yet. Enable Storage in Firebase Console → Build → Storage → Get Started, or paste a free hosted HTTPS image URL instead.';
        } else if (code === 'storage/unknown' || msg.includes('storage/unknown')) {
          friendly =
            'Direct file upload is unavailable because Firebase Storage is not enabled on this project yet (requires Firebase Blaze plan). You can upload for free to ImgBB or Cloudinary and paste the direct HTTPS image URL instead.';
        } else if (code === 'storage/retry-limit-exceeded') {
          friendly =
            'Upload timed out because Firebase Storage is unreachable or not enabled yet. You can paste a direct HTTPS image URL instead.';
        } else if (code === 'storage/canceled') {
          friendly = 'Image upload was canceled. Please try again.';
        }

        console.warn('Firebase Storage upload skipped/failed:', code || 'unknown');
        const outErr = new Error(friendly) as Error & { code?: string };
        outErr.code = code || 'storage/unknown';
        reject(outErr);
      },
      async () => {
        try {
          const downloadUrl = await getDownloadURL(uploadTask.snapshot.ref);
          resolve({ downloadUrl, storagePath });
        } catch {
          reject(new Error('Upload finished, but failed to retrieve image URL.'));
        }
      }
    );
  });
}

export async function removeStorageObject(storagePath?: string): Promise<void> {
  if (!storagePath) return;
  try {
    await deleteObject(ref(storage, storagePath));
  } catch {
    // Ignore missing object errors when replacing/deleting product images
  }
}

// ---------------- Products ----------------

export function subscribePublicProducts(
  category: ProductCategory | undefined,
  onData: (items: Product[]) => void,
  onError: (err: unknown) => void
): () => void {
  const path = 'products';
  const constraints = [where('available', '==', true), limit(100)];
  if (category) {
    constraints.unshift(where('category', '==', category));
  }
  const q = query(collection(db, path), ...constraints);
  return onSnapshot(
    q,
    (snap) => {
      const items: Product[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          name: String(data.name || ''),
          category: data.category === 'sunglasses' ? 'sunglasses' : 'spectacles',
          subcategory: String(data.subcategory || ''),
          price: Number(data.price || 0),
          description: String(data.description || ''),
          imageUrl: String(data.imageUrl || ''),
          storagePath: typeof data.storagePath === 'string' ? data.storagePath : undefined,
          available: Boolean(data.available),
          isSample: Boolean(data.isSample),
          createdBy: String(data.createdBy || ''),
          createdAt: data.createdAt || null,
          updatedAt: data.updatedAt || null,
        };
      });
      items.sort((a, b) => {
        const aMs = a.createdAt?.toMillis?.() ?? 0;
        const bMs = b.createdAt?.toMillis?.() ?? 0;
        return bMs - aMs;
      });
      onData(items);
    },
    (error) => {
      console.error('Firestore live subscription error:', error);
      onError(error);
    }
  );
}

export async function fetchPublicProducts(category?: ProductCategory): Promise<Product[]> {
  const path = 'products';
  try {
    const constraints = [where('available', '==', true), limit(100)];
    if (category) {
      constraints.unshift(where('category', '==', category));
    }
    const q = query(collection(db, path), ...constraints);
    const snap = await getDocs(q);
    const items: Product[] = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        name: String(data.name || ''),
        category: data.category === 'sunglasses' ? 'sunglasses' : 'spectacles',
        subcategory: String(data.subcategory || ''),
        price: Number(data.price || 0),
        description: String(data.description || ''),
        imageUrl: String(data.imageUrl || ''),
        storagePath: typeof data.storagePath === 'string' ? data.storagePath : undefined,
        available: Boolean(data.available),
        isSample: Boolean(data.isSample),
        createdBy: String(data.createdBy || ''),
        createdAt: data.createdAt || null,
        updatedAt: data.updatedAt || null,
      };
    });
    return items.sort((a, b) => {
      const aMs = a.createdAt?.toMillis?.() ?? 0;
      const bMs = b.createdAt?.toMillis?.() ?? 0;
      return bMs - aMs;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchPublicProductById(productId: string): Promise<Product | null> {
  const path = `products/${productId}`;
  try {
    const snap = await getDoc(doc(db, 'products', productId));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      id: snap.id,
      name: String(data.name || ''),
      category: data.category === 'sunglasses' ? 'sunglasses' : 'spectacles',
      subcategory: String(data.subcategory || ''),
      price: Number(data.price || 0),
      description: String(data.description || ''),
      imageUrl: String(data.imageUrl || ''),
      storagePath: typeof data.storagePath === 'string' ? data.storagePath : undefined,
      available: Boolean(data.available),
      isSample: Boolean(data.isSample),
      createdBy: String(data.createdBy || ''),
      createdAt: data.createdAt || null,
      updatedAt: data.updatedAt || null,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function fetchAllAdminProducts(): Promise<Product[]> {
  const path = 'products';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        name: String(data.name || ''),
        category: data.category === 'sunglasses' ? 'sunglasses' : 'spectacles',
        subcategory: String(data.subcategory || ''),
        price: Number(data.price || 0),
        description: String(data.description || ''),
        imageUrl: String(data.imageUrl || ''),
        storagePath: typeof data.storagePath === 'string' ? data.storagePath : undefined,
        available: Boolean(data.available),
        isSample: Boolean(data.isSample),
        createdBy: String(data.createdBy || ''),
        createdAt: data.createdAt || null,
        updatedAt: data.updatedAt || null,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export interface ProductInput {
  name: string;
  category: ProductCategory;
  subcategory: string;
  price: number;
  description: string;
  imageUrl: string;
  storagePath?: string;
  available: boolean;
  isSample?: boolean;
}

export function validateProductInput(input: ProductInput): string | null {
  const name = input.name.trim();
  if (name.length < FIELD_LIMITS.productNameMin || name.length > FIELD_LIMITS.productNameMax) {
    return `Product name must be between ${FIELD_LIMITS.productNameMin} and ${FIELD_LIMITS.productNameMax} characters.`;
  }
  const subcategory = input.subcategory.trim();
  if (
    subcategory.length < FIELD_LIMITS.subcategoryMin ||
    subcategory.length > FIELD_LIMITS.subcategoryMax
  ) {
    return 'Please select a valid subcategory.';
  }
  if (
    !Number.isFinite(input.price) ||
    input.price < FIELD_LIMITS.priceMin ||
    input.price > FIELD_LIMITS.priceMax
  ) {
    return `Price must be a number between ₹0 and ₹${FIELD_LIMITS.priceMax.toLocaleString('en-IN')}.`;
  }
  if (input.description.trim().length > FIELD_LIMITS.descriptionMax) {
    return `Description must be ${FIELD_LIMITS.descriptionMax} characters or less.`;
  }
  if (input.imageUrl.trim().length > FIELD_LIMITS.imageUrlMax) {
    return 'Image URL exceeds maximum allowed length.';
  }
  return null;
}

export async function createProduct(input: ProductInput): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Admin sign-in is required.');

  const validationError = validateProductInput(input);
  if (validationError) throw new Error(validationError);

  const id = generateDocId('prod');
  const path = `products/${id}`;
  try {
    const payload: Record<string, unknown> = {
      name: input.name.trim().slice(0, FIELD_LIMITS.productNameMax),
      category: input.category,
      subcategory: input.subcategory.trim().slice(0, FIELD_LIMITS.subcategoryMax),
      price: Math.round(Number(input.price)),
      description: input.description.trim().slice(0, FIELD_LIMITS.descriptionMax),
      imageUrl: input.imageUrl.trim().slice(0, FIELD_LIMITS.imageUrlMax),
      available: Boolean(input.available),
      isSample: Boolean(input.isSample),
      createdBy: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (input.storagePath) {
      payload.storagePath = input.storagePath.slice(0, FIELD_LIMITS.storagePathMax);
    }
    await setDoc(doc(db, 'products', id), payload);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateProduct(
  productId: string,
  input: ProductInput,
  previousStoragePath?: string
): Promise<void> {
  const validationError = validateProductInput(input);
  if (validationError) throw new Error(validationError);

  const path = `products/${productId}`;
  try {
    const payload: Record<string, unknown> = {
      name: input.name.trim().slice(0, FIELD_LIMITS.productNameMax),
      category: input.category,
      subcategory: input.subcategory.trim().slice(0, FIELD_LIMITS.subcategoryMax),
      price: Math.round(Number(input.price)),
      description: input.description.trim().slice(0, FIELD_LIMITS.descriptionMax),
      imageUrl: input.imageUrl.trim().slice(0, FIELD_LIMITS.imageUrlMax),
      available: Boolean(input.available),
      isSample: Boolean(input.isSample),
      updatedAt: serverTimestamp(),
    };
    if (input.storagePath) {
      payload.storagePath = input.storagePath.slice(0, FIELD_LIMITS.storagePathMax);
    }
    await updateDoc(doc(db, 'products', productId), payload);
    if (previousStoragePath && input.storagePath && previousStoragePath !== input.storagePath) {
      await removeStorageObject(previousStoragePath);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function toggleProductAvailability(
  productId: string,
  available: boolean
): Promise<void> {
  const path = `products/${productId}`;
  try {
    await updateDoc(doc(db, 'products', productId), {
      available,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteProduct(productId: string, storagePath?: string): Promise<void> {
  const path = `products/${productId}`;
  try {
    await deleteDoc(doc(db, 'products', productId));
    if (storagePath) {
      await removeStorageObject(storagePath);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function loadSampleProductsToFirestore(): Promise<number> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Admin sign-in is required.');

  const batch = writeBatch(db);
  for (let i = 0; i < SAMPLE_PRODUCTS_TEMPLATE.length; i += 1) {
    const sample = SAMPLE_PRODUCTS_TEMPLATE[i];
    const id = `sample-item-${i + 1}`;
    batch.set(doc(db, 'products', id), {
      name: sample.name,
      category: sample.category,
      subcategory: sample.subcategory,
      price: sample.price,
      description: sample.description,
      imageUrl: sample.imageUrl,
      available: sample.available,
      isSample: true,
      createdBy: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }
  try {
    await batch.commit();
    return SAMPLE_PRODUCTS_TEMPLATE.length;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'products');
  }
}

// ---------------- Appointments ----------------

export interface AppointmentInput {
  customerName: string;
  phone: string;
  preferredDate: string;
  preferredTime: string;
  message: string;
}

export async function submitAppointment(input: AppointmentInput): Promise<string> {
  const customerName = input.customerName.trim();
  const phone = input.phone.trim();
  const preferredDate = input.preferredDate.trim();
  const preferredTime = input.preferredTime.trim();
  const message = input.message.trim();

  if (
    customerName.length < FIELD_LIMITS.customerNameMin ||
    customerName.length > FIELD_LIMITS.customerNameMax
  ) {
    throw new Error('Please enter your full name (2–100 characters).');
  }
  if (phone.length < FIELD_LIMITS.phoneMin || phone.length > FIELD_LIMITS.phoneMax) {
    throw new Error('Please enter a valid contact phone number.');
  }
  if (preferredDate.length < FIELD_LIMITS.dateMin || preferredDate.length > FIELD_LIMITS.dateMax) {
    throw new Error('Please select a preferred appointment date.');
  }
  if (preferredTime.length < FIELD_LIMITS.timeMin || preferredTime.length > FIELD_LIMITS.timeMax) {
    throw new Error('Please select a preferred time window.');
  }
  if (message.length > FIELD_LIMITS.appointmentMessageMax) {
    throw new Error('Message must be 1,000 characters or less.');
  }

  const id = generateDocId('appt');
  const path = `appointments/${id}`;
  const currentUid = auth.currentUser?.uid;
  try {
    const payload: Record<string, unknown> = {
      customerName,
      phone,
      preferredDate,
      preferredTime,
      message,
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (currentUid) {
      payload.userId = currentUid.slice(0, 128);
    }
    await setDoc(doc(db, 'appointments', id), payload);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchCustomerAppointments(uid: string): Promise<Appointment[]> {
  const path = 'appointments';
  try {
    const q = query(collection(db, path), where('userId', '==', uid), limit(50));
    const snap = await getDocs(q);
    const items: Appointment[] = snap.docs.map((d) => {
      const data = d.data();
      const rawStatus = String(data.status || 'pending');
      const status: AppointmentStatus =
        rawStatus === 'confirmed' || rawStatus === 'completed' ? rawStatus : 'pending';
      return {
        id: d.id,
        customerName: String(data.customerName || ''),
        phone: String(data.phone || ''),
        preferredDate: String(data.preferredDate || ''),
        preferredTime: String(data.preferredTime || ''),
        message: String(data.message || ''),
        status,
        userId: typeof data.userId === 'string' ? data.userId : undefined,
        createdAt: data.createdAt || null,
        updatedAt: data.updatedAt || null,
      };
    });
    return items.sort((a, b) => {
      const aMs = a.createdAt?.toMillis?.() ?? 0;
      const bMs = b.createdAt?.toMillis?.() ?? 0;
      return bMs - aMs;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllAppointments(): Promise<Appointment[]> {
  const path = 'appointments';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      const rawStatus = String(data.status || 'pending');
      const status: AppointmentStatus =
        rawStatus === 'confirmed' || rawStatus === 'completed' ? rawStatus : 'pending';
      return {
        id: d.id,
        customerName: String(data.customerName || ''),
        phone: String(data.phone || ''),
        preferredDate: String(data.preferredDate || ''),
        preferredTime: String(data.preferredTime || ''),
        message: String(data.message || ''),
        status,
        userId: typeof data.userId === 'string' ? data.userId : undefined,
        createdAt: data.createdAt || null,
        updatedAt: data.updatedAt || null,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateAppointmentStatus(
  appointmentId: string,
  status: AppointmentStatus
): Promise<void> {
  const path = `appointments/${appointmentId}`;
  try {
    await updateDoc(doc(db, 'appointments', appointmentId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteAppointment(appointmentId: string): Promise<void> {
  const path = `appointments/${appointmentId}`;
  try {
    await deleteDoc(doc(db, 'appointments', appointmentId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ---------------- Contact Enquiries ----------------

export async function submitContactEnquiry(input: {
  name: string;
  phone: string;
  message: string;
}): Promise<string> {
  const name = input.name.trim();
  const phone = input.phone.trim();
  const message = input.message.trim();

  if (name.length < FIELD_LIMITS.customerNameMin || name.length > FIELD_LIMITS.customerNameMax) {
    throw new Error('Please enter your name (2–100 characters).');
  }
  if (phone.length < FIELD_LIMITS.phoneMin || phone.length > FIELD_LIMITS.phoneMax) {
    throw new Error('Please enter a valid phone number.');
  }
  if (
    message.length < FIELD_LIMITS.enquiryMessageMin ||
    message.length > FIELD_LIMITS.enquiryMessageMax
  ) {
    throw new Error('Please enter a short message (at least 3 characters).');
  }

  const id = generateDocId('enq');
  const path = `enquiries/${id}`;
  try {
    await setDoc(doc(db, 'enquiries', id), {
      name,
      phone,
      message,
      status: 'new',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchAllEnquiries(): Promise<ContactEnquiry[]> {
  const path = 'enquiries';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      const status: EnquiryStatus = data.status === 'reviewed' ? 'reviewed' : 'new';
      return {
        id: d.id,
        name: String(data.name || ''),
        phone: String(data.phone || ''),
        message: String(data.message || ''),
        status,
        createdAt: data.createdAt || null,
        updatedAt: data.updatedAt || null,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateEnquiryStatus(
  enquiryId: string,
  status: EnquiryStatus
): Promise<void> {
  const path = `enquiries/${enquiryId}`;
  try {
    await updateDoc(doc(db, 'enquiries', enquiryId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteEnquiry(enquiryId: string): Promise<void> {
  const path = `enquiries/${enquiryId}`;
  try {
    await deleteDoc(doc(db, 'enquiries', enquiryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ---------------- Store Settings ----------------

function mapStoreSettingsDoc(data: Record<string, unknown> | undefined): StoreSettings {
  if (!data) return DEFAULT_STORE_SETTINGS;
  return {
    businessName: String(data.businessName || DEFAULT_STORE_SETTINGS.businessName),
    address: String(data.address || DEFAULT_STORE_SETTINGS.address),
    phone: String(data.phone || ''),
    whatsappNumber: String(data.whatsappNumber || ''),
    email: String(data.email || ''),
    openingHours: String(data.openingHours || ''),
    instagramUrl: String(data.instagramUrl || ''),
    facebookUrl: String(data.facebookUrl || ''),
    googleMapsUrl: String(data.googleMapsUrl || DEFAULT_STORE_SETTINGS.googleMapsUrl),
    logoUrl: String(data.logoUrl || ''),
    storefrontPhotoUrl: String(data.storefrontPhotoUrl || ''),
    displayWallPhotoUrl: String(data.displayWallPhotoUrl || ''),
    eyeExamPhotoUrl: String(data.eyeExamPhotoUrl || ''),
    updatedAt: (data.updatedAt as StoreSettings['updatedAt']) || null,
  };
}

export function subscribeStoreSettings(onData: (settings: StoreSettings) => void): () => void {
  return onSnapshot(
    doc(db, 'settings', 'store'),
    (snap) => {
      onData(snap.exists() ? mapStoreSettingsDoc(snap.data()) : DEFAULT_STORE_SETTINGS);
    },
    () => {
      onData(DEFAULT_STORE_SETTINGS);
    }
  );
}

export async function fetchStoreSettings(): Promise<StoreSettings> {
  try {
    const snap = await getDoc(doc(db, 'settings', 'store'));
    return snap.exists() ? mapStoreSettingsDoc(snap.data()) : DEFAULT_STORE_SETTINGS;
  } catch {
    return DEFAULT_STORE_SETTINGS;
  }
}

export async function saveStoreSettings(settings: StoreSettings): Promise<void> {
  const businessName = settings.businessName.trim();
  const address = settings.address.trim();

  if (
    businessName.length < FIELD_LIMITS.businessNameMin ||
    businessName.length > FIELD_LIMITS.businessNameMax
  ) {
    throw new Error('Business name must be between 2 and 100 characters.');
  }
  if (address.length < FIELD_LIMITS.addressMin || address.length > FIELD_LIMITS.addressMax) {
    throw new Error('Store address must be between 5 and 300 characters.');
  }

  const path = 'settings/store';
  try {
    await setDoc(doc(db, 'settings', 'store'), {
      businessName: businessName.slice(0, FIELD_LIMITS.businessNameMax),
      address: address.slice(0, FIELD_LIMITS.addressMax),
      phone: settings.phone.trim().slice(0, FIELD_LIMITS.phoneMax),
      whatsappNumber: settings.whatsappNumber.trim().slice(0, FIELD_LIMITS.whatsappMax),
      email: settings.email.trim().slice(0, FIELD_LIMITS.emailMax),
      openingHours: settings.openingHours.trim().slice(0, FIELD_LIMITS.openingHoursMax),
      instagramUrl: settings.instagramUrl.trim().slice(0, FIELD_LIMITS.socialUrlMax),
      facebookUrl: settings.facebookUrl.trim().slice(0, FIELD_LIMITS.socialUrlMax),
      googleMapsUrl: settings.googleMapsUrl.trim().slice(0, FIELD_LIMITS.mapsUrlMax),
      logoUrl: settings.logoUrl.trim().slice(0, FIELD_LIMITS.logoUrlMax),
      storefrontPhotoUrl: (settings.storefrontPhotoUrl || '').trim().slice(0, FIELD_LIMITS.logoUrlMax),
      displayWallPhotoUrl: (settings.displayWallPhotoUrl || '').trim().slice(0, FIELD_LIMITS.logoUrlMax),
      eyeExamPhotoUrl: (settings.eyeExamPhotoUrl || '').trim().slice(0, FIELD_LIMITS.logoUrlMax),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// ---------------- Admin Authorization Check ----------------

export async function checkIsAuthorizedAdmin(
  uid: string,
  email: string | null | undefined,
  emailVerified: boolean
): Promise<boolean> {
  if (!emailVerified) return false;
  if (email && email.toLowerCase() === OWNER_ADMIN_EMAIL.toLowerCase()) {
    return true;
  }
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists() && snap.data().role === 'admin';
  } catch {
    return false;
  }
}

export async function fetchAdminsList(): Promise<AdminUserRecord[]> {
  const path = 'admins';
  try {
    const snap = await getDocs(query(collection(db, path), limit(50)));
    return snap.docs.map((d) => ({
      uid: d.id,
      email: String(d.data().email || ''),
      role: 'admin',
      addedAt: d.data().addedAt || null,
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function addAdminByUid(uid: string, email: string): Promise<void> {
  const cleanUid = uid.trim();
  const cleanEmail = email.trim();
  if (!/^[a-zA-Z0-9_-]{1,128}$/.test(cleanUid)) {
    throw new Error('Please enter a valid Firebase Authentication UID.');
  }
  if (!cleanEmail.includes('@') || cleanEmail.length > 120) {
    throw new Error('Please enter a valid email address.');
  }
  const path = `admins/${cleanUid}`;
  try {
    await setDoc(doc(db, 'admins', cleanUid), {
      email: cleanEmail,
      role: 'admin',
      addedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function removeAdminByUid(uid: string): Promise<void> {
  const path = `admins/${uid}`;
  try {
    await deleteDoc(doc(db, 'admins', uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ---------------- Customer Profiles & Wishlists ----------------

export function formatFirebaseAuthError(error: unknown): string {
  const code = (error as { code?: string })?.code || '';
  switch (code) {
    case 'auth/email-already-in-use':
      return 'An account already exists with this email address. Please sign in instead.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/weak-password':
      return 'Password is too weak. Please use at least 8 characters including a letter and a number.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Incorrect email address or password. Please check your details and try again.';
    case 'auth/too-many-requests':
      return 'Too many unsuccessful attempts. Please wait a few minutes and try again.';
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'Google sign-in was cancelled. Please try again whenever you are ready.';
    case 'auth/network-request-failed':
      return 'Network error. Please check your internet connection and try again.';
    case 'auth/operation-not-allowed':
      return 'Email & Password sign-in is not enabled yet in Firebase Console. Please enable it under Authentication → Sign-in method → Email/Password, or use Continue with Google.';
    default:
      return error instanceof Error ? error.message : 'Authentication failed. Please try again.';
  }
}

function mapCustomerProfile(uid: string, data: Record<string, unknown>): CustomerProfile {
  return {
    uid,
    fullName: String(data.fullName || ''),
    email: String(data.email || ''),
    phone: String(data.phone || ''),
    role: 'customer',
    createdAt: (data.createdAt as CustomerProfile['createdAt']) || null,
    updatedAt: (data.updatedAt as CustomerProfile['updatedAt']) || null,
  };
}

export async function fetchCustomerProfile(uid: string): Promise<CustomerProfile | null> {
  const path = `customers/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'customers', uid));
    if (!snap.exists()) return null;
    return mapCustomerProfile(uid, snap.data());
  } catch (error) {
    console.warn('Could not read customer profile:', path, error);
    return null;
  }
}

export async function ensureCustomerProfile(
  uid: string,
  defaults: { fullName: string; email: string; phone?: string }
): Promise<CustomerProfile> {
  const existing = await fetchCustomerProfile(uid);
  if (existing) return existing;

  const cleanName = (defaults.fullName.trim() || defaults.email.split('@')[0] || 'Customer').slice(
    0,
    FIELD_LIMITS.customerNameMax
  );
  const safeName = cleanName.length >= 2 ? cleanName : `${cleanName} User`;
  const cleanEmail = defaults.email.trim().slice(0, FIELD_LIMITS.emailMax);
  const cleanPhone = (defaults.phone || '').trim().slice(0, FIELD_LIMITS.phoneMax);

  const path = `customers/${uid}`;
  try {
    await setDoc(doc(db, 'customers', uid), {
      uid,
      fullName: safeName,
      email: cleanEmail,
      phone: cleanPhone,
      role: 'customer',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    const created = await fetchCustomerProfile(uid);
    if (created) return created;
    return {
      uid,
      fullName: safeName,
      email: cleanEmail,
      phone: cleanPhone,
      role: 'customer',
      createdAt: null,
      updatedAt: null,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateCustomerProfile(
  uid: string,
  updates: { fullName: string; phone: string }
): Promise<void> {
  const fullName = updates.fullName.trim();
  const phone = updates.phone.trim();

  if (
    fullName.length < FIELD_LIMITS.customerNameMin ||
    fullName.length > FIELD_LIMITS.customerNameMax
  ) {
    throw new Error('Full name must be between 2 and 100 characters.');
  }
  if (phone && (phone.length < FIELD_LIMITS.phoneMin || phone.length > FIELD_LIMITS.phoneMax)) {
    throw new Error('Please enter a valid mobile number (7–20 digits/characters).');
  }

  const path = `customers/${uid}`;
  try {
    await updateDoc(doc(db, 'customers', uid), {
      fullName: fullName.slice(0, FIELD_LIMITS.customerNameMax),
      phone: phone.slice(0, FIELD_LIMITS.phoneMax),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export function subscribeCustomerWishlist(
  uid: string,
  onData: (items: WishlistItem[]) => void,
  onError?: (err: unknown) => void
): () => void {
  const colRef = collection(db, 'customers', uid, 'wishlist');
  return onSnapshot(
    query(colRef, limit(100)),
    (snap) => {
      const items: WishlistItem[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          productId: String(data.productId || d.id),
          name: String(data.name || ''),
          category: data.category === 'sunglasses' ? 'sunglasses' : 'spectacles',
          subcategory: String(data.subcategory || ''),
          price: Number(data.price || 0),
          imageUrl: String(data.imageUrl || ''),
          description: typeof data.description === 'string' ? data.description : undefined,
          isSample: Boolean(data.isSample),
          addedAt: data.addedAt || null,
        };
      });
      items.sort((a, b) => {
        const aMs = a.addedAt?.toMillis?.() ?? 0;
        const bMs = b.addedAt?.toMillis?.() ?? 0;
        return bMs - aMs;
      });
      onData(items);
    },
    (error) => {
      console.warn('Wishlist subscription error:', error);
      onError?.(error);
    }
  );
}

export async function addWishlistItem(uid: string, product: Product): Promise<void> {
  const safeProductId = product.id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 128);
  const path = `customers/${uid}/wishlist/${safeProductId}`;
  try {
    await setDoc(doc(db, 'customers', uid, 'wishlist', safeProductId), {
      productId: safeProductId,
      name: product.name.trim().slice(0, FIELD_LIMITS.productNameMax),
      category: product.category,
      subcategory: product.subcategory.trim().slice(0, FIELD_LIMITS.subcategoryMax),
      price: Math.round(Number(product.price || 0)),
      imageUrl: product.imageUrl.trim().slice(0, FIELD_LIMITS.imageUrlMax),
      description: (product.description || '').trim().slice(0, FIELD_LIMITS.descriptionMax),
      isSample: Boolean(product.isSample),
      addedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function removeWishlistItem(uid: string, productId: string): Promise<void> {
  const safeProductId = productId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 128);
  const path = `customers/${uid}/wishlist/${safeProductId}`;
  try {
    await deleteDoc(doc(db, 'customers', uid, 'wishlist', safeProductId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
