import { useState } from 'react';
import { Heart, MessageCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import {
  buildProductWhatsAppMessage,
  buildWhatsAppUrl,
  formatINR,
} from '../lib/storeData';
import type { Product } from '../lib/types';
import { ProductImage } from './ProductImage';

interface ProductCardProps {
  product: Product;
  onViewDetails: (product: Product) => void;
}

export function ProductCard({ product, onViewDetails }: ProductCardProps) {
  const { storeSettings, wishlistIds, toggleWishlist } = useStore();
  const [busy, setBusy] = useState(false);

  const safeId = product.id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 128);
  const isWishlisted = wishlistIds.has(safeId);

  const whatsappUrl = buildWhatsAppUrl(
    storeSettings.whatsappNumber,
    buildProductWhatsAppMessage(product.name)
  );

  const handleToggleWishlist = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (busy) return;
    setBusy(true);
    try {
      await toggleWishlist(product);
    } finally {
      setBusy(false);
    }
  };

  return (
    <article className="group relative flex h-full flex-col overflow-hidden border border-slate-200/80 bg-white transition-all duration-300 ease-out hover:-translate-y-1.5 hover:shadow-xl">
      <div className="relative">
        <button
          type="button"
          onClick={() => onViewDetails(product)}
          className="block w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E9B936] cursor-pointer"
          aria-label={`View details for ${product.name}`}
        >
          <ProductImage src={product.imageUrl} alt={product.name} aspectClass="aspect-[4/3]" />
        </button>

        <button
          type="button"
          onClick={handleToggleWishlist}
          disabled={busy}
          aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          aria-pressed={isWishlisted}
          title={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
          className={`absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full shadow-md transition-all duration-200 hover:scale-110 active:scale-95 disabled:opacity-60 cursor-pointer ${
            isWishlisted
              ? 'bg-rose-600 text-white'
              : 'bg-white/95 text-[#07172F] hover:text-rose-600'
          }`}
        >
          <Heart className={`h-5 w-5 ${isWishlisted ? 'fill-current' : ''}`} />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="mb-1.5 flex items-center gap-2 text-sm text-slate-500">
          <span className="truncate">{product.subcategory}</span>
          {product.isSample && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-medium text-amber-700 whitespace-nowrap shrink-0">
                Sample
              </span>
            </>
          )}
        </div>

        <h3 className="font-display text-xl font-semibold leading-snug text-[#07172F] line-clamp-1">
          {product.name}
        </h3>

        <p className="mt-2 font-sans text-lg font-semibold text-[#07172F] tabular-nums">
          {formatINR(product.price)}
        </p>

        <div className="mt-auto pt-5 flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => onViewDetails(product)}
            className="flex-1 min-h-[42px] border border-[#07172F] px-3 py-2 text-sm font-semibold text-[#07172F] transition-colors duration-200 hover:bg-[#07172F] hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            View Details
          </button>
          {whatsappUrl ? (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 min-h-[42px] inline-flex items-center justify-center gap-1.5 bg-[#07172F] px-3 py-2 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[#0E2547] whitespace-nowrap shrink-0"
              title="Enquire on WhatsApp"
            >
              <MessageCircle className="h-4 w-4 text-[#E9B936] shrink-0" />
              <span>WhatsApp</span>
            </a>
          ) : (
            <Link
              to="/contact"
              className="flex-1 min-h-[42px] inline-flex items-center justify-center gap-1.5 bg-[#07172F] px-3 py-2 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[#0E2547] whitespace-nowrap shrink-0"
              title="Contact store (WhatsApp number pending setup)"
            >
              <MessageCircle className="h-4 w-4 text-[#E9B936] shrink-0" />
              <span>WhatsApp</span>
            </Link>
          )}
        </div>
      </div>

      <span
        aria-hidden="true"
        className="h-[3px] w-full origin-left scale-x-0 bg-[#E9B936] transition-transform duration-300 ease-out group-hover:scale-x-100"
      />
    </article>
  );
}
