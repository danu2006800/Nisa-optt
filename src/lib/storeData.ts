import type { Product, StoreSettings } from './types';

export const HERO_BANNER_IMAGE = '/src/assets/images/hero_eyewear_banner_1798023171046.jpg';
export const EYE_TESTING_IMAGE = '/assets/aistudio/image_56abafdd.png';
export const OFFICIAL_LOGO_URL = '/assets/aistudio/image_1be96ee1.png';

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  businessName: 'Nisa Optics',
  address: 'ST Road, Pailipada, Trombay, Mumbai, Maharashtra – 400088, India',
  phone: '',
  whatsappNumber: '',
  email: '',
  openingHours: '',
  instagramUrl: '',
  facebookUrl: '',
  googleMapsUrl:
    'https://www.google.com/maps/search/?api=1&query=ST+Road,+Pailipada,+Trombay,+Mumbai,+Maharashtra+400088',
  logoUrl: OFFICIAL_LOGO_URL,
  storefrontPhotoUrl: '',
  displayWallPhotoUrl: '',
  eyeExamPhotoUrl: '',
};

/**
 * Temporary sample catalogue items used strictly when no live products exist yet
 * (or loaded into Firestore via an explicit admin action). Clearly tagged isSample: true.
 */
export const SAMPLE_PRODUCTS_TEMPLATE: Omit<Product, 'id' | 'createdBy' | 'createdAt' | 'updatedAt'>[] = [
  {
    name: 'Trombay Matte Navy Titanium',
    category: 'spectacles',
    subcategory: "Men's Frames",
    price: 2490,
    description:
      'Sample product — Lightweight matte navy rectangular frame with subtle gold bridge accent. Built for everyday clarity and balanced all-day comfort.',
    imageUrl: '/src/assets/images/spectacles_mens_titanium_1798023172690.jpg',
    available: true,
    isSample: true,
  },
  {
    name: 'Champagne Gold Havana Cat-Eye',
    category: 'spectacles',
    subcategory: "Women's Frames",
    price: 2890,
    description:
      'Sample product — Slim champagne-gold metal rim with a delicate havana browline. Pairs refined elegance with prescription lens compatibility.',
    imageUrl: '/src/assets/images/spectacles_womens_cateye_1798023172136.jpg',
    available: true,
    isSample: true,
  },
  {
    name: 'Screen Guard Titanium Series',
    category: 'spectacles',
    subcategory: 'Computer Glasses',
    price: 1890,
    description:
      'Sample product — Anti-glare blue-light filtering optical frame ideal for extended laptop and mobile screen usage.',
    imageUrl: '/src/assets/images/spectacles_mens_titanium_1798023172690.jpg',
    available: true,
    isSample: true,
  },
  {
    name: 'Sovereign Brushed Gold Aviator',
    category: 'sunglasses',
    subcategory: 'Aviators',
    price: 2990,
    description:
      'Sample product — Classic double-bridge brushed gold aviator featuring dark charcoal UV-protective lenses and slender temples.',
    imageUrl: '/src/assets/images/sunglasses_aviator_gold_1798023172340.jpg',
    available: true,
    isSample: true,
  },
  {
    name: 'Obsidian Acetate Wayfarer',
    category: 'sunglasses',
    subcategory: 'Wayfarers',
    price: 2290,
    description:
      'Sample product — Polished black acetate wayfarer sunglasses finished with gold temple hinge pins and dark smoke lenses.',
    imageUrl: '/src/assets/images/sunglasses_wayfarer_black_1798023172768.jpg',
    available: true,
    isSample: true,
  },
  {
    name: 'Signature Gold Premium Sun',
    category: 'sunglasses',
    subcategory: 'Premium Sunglasses',
    price: 3690,
    description:
      'Sample product — Refined sun frame pairing crisp lens clarity with durable metallic hinges for sunny Mumbai commutes.',
    imageUrl: '/src/assets/images/sunglasses_aviator_gold_1798023172340.jpg',
    available: true,
    isSample: true,
  },
];

export const PREVIEW_SAMPLE_PRODUCTS: Product[] = SAMPLE_PRODUCTS_TEMPLATE.map((item, idx) => ({
  ...item,
  id: `sample-preview-${idx + 1}`,
  createdBy: 'sample-preview',
  createdAt: null,
  updatedAt: null,
}));

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number.isFinite(amount) ? amount : 0);
}

export function normalizePhoneDigits(raw: string): string {
  return raw.replace(/[^\d]/g, '');
}

export function buildWhatsAppUrl(rawNumber: string, message: string): string | null {
  const digits = normalizePhoneDigits(rawNumber);
  if (!digits) return null;
  const normalized = digits.length === 10 ? `91${digits}` : digits;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

export function buildProductWhatsAppMessage(productName: string): string {
  return `Hello Nisa Optics, I am interested in ${productName}. Could you please provide more details and availability?`;
}

export function buildAppointmentWhatsAppMessage(details?: {
  customerName?: string;
  preferredDate?: string;
  preferredTime?: string;
}): string {
  if (details?.customerName || details?.preferredDate) {
    const parts = [
      'Hello Nisa Optics, I would like to book an eye examination appointment.',
      details.customerName ? `Name: ${details.customerName}` : '',
      details.preferredDate ? `Preferred Date: ${details.preferredDate}` : '',
      details.preferredTime ? `Preferred Time: ${details.preferredTime}` : '',
    ].filter(Boolean);
    return parts.join('\n');
  }
  return 'Hello Nisa Optics, I would like to enquire about booking an eye testing appointment.';
}

export function formatFirestoreDate(value: { toDate?: () => Date } | null | undefined): string {
  if (!value || typeof value.toDate !== 'function') return '—';
  try {
    return value.toDate().toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return '—';
  }
}

export function getGoogleMapsEmbedUrl(address: string): string {
  return `https://maps.google.com/maps?q=${encodeURIComponent(address)}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
}

export function isValidHttpOrAssetUrl(url: string): boolean {
  if (!url) return true;
  if (url.startsWith('/src/assets/') || url.startsWith('/')) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}
