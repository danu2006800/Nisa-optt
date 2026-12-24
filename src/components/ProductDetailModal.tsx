import { useEffect, useState } from 'react';
import { Heart, MessageCircle, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import {
  buildProductWhatsAppMessage,
  buildWhatsAppUrl,
  formatINR,
} from '../lib/storeData';
import type { Product } from '../lib/types';
import { ProductImage } from './ProductImage';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
}

export function ProductDetailModal({ product, onClose }: ProductDetailModalProps) {
  const navigate = useNavigate();
  const { storeSettings, wishlistIds, toggleWishlist } = useStore();
  const [wishBusy, setWishBusy] = useState(false);

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const safeId = product.id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 128);
  const isWishlisted = wishlistIds.has(safeId);

  const handleToggleWish = async () => {
    if (wishBusy) return;
    setWishBusy(true);
    try {
      await toggleWishlist(product);
    } finally {
      setWishBusy(false);
    }
  };

  const whatsappUrl = buildWhatsAppUrl(
    storeSettings.whatsappNumber,
    buildProductWhatsAppMessage(product.name)
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#07172F]/70 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      onClick={onClose}
    >
      <div
        className="relative grid w-full max-w-4xl grid-cols-1 overflow-hidden bg-white shadow-2xl md:grid-cols-2 max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center bg-white/95 text-[#07172F] transition-colors hover:bg-[#07172F] hover:text-white cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="bg-[#F3F4F6] flex items-center">
          <ProductImage
            src={product.imageUrl}
            alt={product.name}
            aspectClass="aspect-[4/3] md:h-full md:aspect-auto"
          />
        </div>

        <div className="flex flex-col overflow-y-auto p-6 sm:p-8">
          <div className="mb-2 flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span className="capitalize">{product.category}</span>
            <span aria-hidden="true">·</span>
            <span>{product.subcategory}</span>
            <span aria-hidden="true">·</span>
            <span className={product.available ? 'text-emerald-700 font-medium' : 'text-rose-700 font-medium'}>
              {product.available ? 'Available' : 'Unavailable'}
            </span>
          </div>

          <h2
            id="product-modal-title"
            className="font-display text-2xl sm:text-3xl font-semibold text-[#07172F] leading-tight"
          >
            {product.name}
          </h2>

          <p className="mt-3 text-2xl font-semibold text-[#07172F] tabular-nums">
            {formatINR(product.price)}
          </p>

          {product.isSample && (
            <p className="mt-3 border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
              Sample preview frame shown while our latest collection is being updated.
            </p>
          )}

          <div className="my-6 border-t border-slate-200 pt-5">
            <h3 className="text-xs font-semibold text-slate-500 mb-2">
              Frame &amp; Product Details
            </h3>
            <p className="text-sm leading-relaxed text-slate-700 whitespace-pre-line">
              {product.description || 'Visit Nisa Optics in Trombay, Mumbai to try this frame and discuss prescription lens options.'}
            </p>
          </div>

          <div className="mt-auto space-y-3 pt-4">
            {whatsappUrl ? (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full min-h-[44px] items-center justify-center gap-2 bg-[#07172F] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#0E2547]"
              >
                <MessageCircle className="h-4 w-4 text-[#E9B936]" />
                <span>Enquire on WhatsApp</span>
              </a>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  navigate('/contact');
                }}
                className="flex w-full min-h-[44px] items-center justify-center gap-2 bg-[#07172F] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#0E2547] cursor-pointer"
              >
                <MessageCircle className="h-4 w-4 text-[#E9B936]" />
                <span>Contact Store for Availability</span>
              </button>
            )}
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={handleToggleWish}
                disabled={wishBusy}
                aria-pressed={isWishlisted}
                className={`flex w-full min-h-[44px] items-center justify-center gap-2 border px-4 py-2.5 text-sm font-semibold transition-colors disabled:opacity-60 cursor-pointer ${
                  isWishlisted
                    ? 'border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100'
                    : 'border-slate-300 bg-white text-[#07172F] hover:border-rose-400 hover:text-rose-700'
                }`}
              >
                <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-current' : ''}`} />
                <span>{isWishlisted ? 'Saved to Wishlist' : 'Save to Wishlist'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  navigate('/eye-testing');
                }}
                className="flex w-full min-h-[44px] items-center justify-center border border-[#07172F] px-4 py-2.5 text-sm font-medium text-[#07172F] transition-colors hover:bg-[#F3F4F6] cursor-pointer"
              >
                Book an Eye Test
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
