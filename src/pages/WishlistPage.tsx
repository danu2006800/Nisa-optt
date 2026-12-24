import { useState } from 'react';
import { ArrowRight, Heart, MessageCircle, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ProductDetailModal } from '../components/ProductDetailModal';
import { ProductImage } from '../components/ProductImage';
import { ScrollReveal } from '../components/ScrollReveal';
import { usePageMeta, useStore } from '../context/StoreContext';
import {
  buildProductWhatsAppMessage,
  buildWhatsAppUrl,
  formatINR,
} from '../lib/storeData';
import type { Product, WishlistItem } from '../lib/types';

function wishlistItemToProduct(item: WishlistItem): Product {
  return {
    id: item.productId,
    name: item.name,
    category: item.category,
    subcategory: item.subcategory,
    price: item.price,
    description: item.description || '',
    imageUrl: item.imageUrl,
    available: true,
    isSample: item.isSample,
    createdBy: '',
    createdAt: item.addedAt,
    updatedAt: item.addedAt,
  };
}

export function WishlistPage() {
  usePageMeta(
    'My Wishlist — Nisa Optics | Trombay, Mumbai',
    'View and manage your saved favourite spectacles and sunglasses at Nisa Optics.'
  );

  const { wishlistItems, removeFromWishlist, storeSettings } = useStore();
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleRemove = async (productId: string) => {
    setError(null);
    setRemovingId(productId);
    try {
      await removeFromWishlist(productId);
    } catch {
      setError('Could not remove that frame right now. Please try again.');
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <div className="bg-[#F3F4F6] min-h-[70vh]">
      <section className="bg-[#07172F] text-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-14 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="animate-fade-up text-sm font-medium tracking-[0.14em] text-[#E9B936] mb-2">
                Saved Eyewear
              </p>
              <h1 className="animate-fade-up-delay-1 font-display text-4xl font-semibold sm:text-5xl text-white">
                My Wishlist
              </h1>
              <p className="animate-fade-up-delay-2 mt-2 text-base text-slate-300">
                {wishlistItems.length === 0
                  ? 'Save frames you love while browsing spectacles and sunglasses.'
                  : `${wishlistItems.length} saved ${wishlistItems.length === 1 ? 'frame' : 'frames'} waiting for you.`}
              </p>
            </div>
            <Link
              to="/account"
              className="inline-flex min-h-[42px] items-center gap-2 self-start border border-white/25 px-4 py-2 text-sm font-medium text-white transition-colors hover:border-[#E9B936] hover:text-[#E9B936]"
            >
              <span>Back to My Account</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {error && (
          <div className="mb-6 border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            {error}
          </div>
        )}

        {wishlistItems.length === 0 ? (
          <ScrollReveal>
            <div className="border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#F3F4F6]">
                <Heart className="h-7 w-7 text-[#07172F]/40" />
              </div>
              <h2 className="font-display text-2xl font-semibold text-[#07172F]">
                Your wishlist is empty
              </h2>
              <p className="mx-auto mt-2 max-w-md text-base text-slate-600">
                Tap the heart icon on any spectacle frame or sunglasses pair to keep your favourites handy across visits.
              </p>
              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Link
                  to="/spectacles"
                  className="btn-gold-shine inline-flex min-h-[46px] items-center justify-center bg-[#E9B936] px-6 py-2.5 text-sm font-semibold text-[#07172F] transition-colors hover:bg-[#D4A526]"
                >
                  Browse Spectacles
                </Link>
                <Link
                  to="/sunglasses"
                  className="inline-flex min-h-[46px] items-center justify-center border border-[#07172F] bg-white px-6 py-2.5 text-sm font-semibold text-[#07172F] transition-colors hover:bg-[#07172F] hover:text-white"
                >
                  Browse Sunglasses
                </Link>
              </div>
            </div>
          </ScrollReveal>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {wishlistItems.map((item, idx) => {
              const whatsappUrl = buildWhatsAppUrl(
                storeSettings.whatsappNumber,
                buildProductWhatsAppMessage(item.name)
              );
              const asProduct = wishlistItemToProduct(item);
              return (
                <ScrollReveal key={item.productId} delayMs={Math.min(idx * 50, 250)}>
                  <article className="group relative flex h-full flex-col overflow-hidden border border-slate-200/80 bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setSelectedProduct(asProduct)}
                        aria-label={`View details for ${item.name}`}
                        className="block w-full cursor-pointer text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E9B936]"
                      >
                        <ProductImage
                          src={item.imageUrl}
                          alt={item.name}
                          aspectClass="aspect-[4/3]"
                        />
                      </button>

                      <button
                        type="button"
                        disabled={removingId === item.productId}
                        onClick={() => handleRemove(item.productId)}
                        aria-label={`Remove ${item.name} from wishlist`}
                        title="Remove from wishlist"
                        className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-rose-600 shadow-md transition-all hover:bg-rose-600 hover:text-white disabled:opacity-60 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="flex flex-1 flex-col p-5 sm:p-6">
                      <div className="mb-1.5 flex items-center gap-2 text-sm text-slate-500">
                        <span className="capitalize">{item.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="truncate">{item.subcategory}</span>
                      </div>

                      <h2 className="font-display text-xl font-semibold leading-snug text-[#07172F] line-clamp-1">
                        {item.name}
                      </h2>

                      <p className="mt-2 text-lg font-semibold text-[#07172F] tabular-nums">
                        {formatINR(item.price)}
                      </p>

                      <div className="mt-auto pt-5 flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => setSelectedProduct(asProduct)}
                          className="flex-1 min-h-[42px] border border-[#07172F] px-3 py-2 text-sm font-semibold text-[#07172F] transition-colors hover:bg-[#07172F] hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          View Details
                        </button>
                        {whatsappUrl ? (
                          <a
                            href={whatsappUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex-1 min-h-[42px] inline-flex items-center justify-center gap-1.5 bg-[#07172F] px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0E2547] whitespace-nowrap shrink-0"
                          >
                            <MessageCircle className="h-4 w-4 text-[#E9B936] shrink-0" />
                            <span>WhatsApp</span>
                          </a>
                        ) : (
                          <Link
                            to="/contact"
                            className="flex-1 min-h-[42px] inline-flex items-center justify-center gap-1.5 bg-[#07172F] px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0E2547] whitespace-nowrap shrink-0"
                          >
                            <MessageCircle className="h-4 w-4 text-[#E9B936] shrink-0" />
                            <span>Enquire</span>
                          </Link>
                        )}
                      </div>
                    </div>
                  </article>
                </ScrollReveal>
              );
            })}
          </div>
        )}
      </section>

      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />
    </div>
  );
}
