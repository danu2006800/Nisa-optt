import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ExternalLink, MapPin, MessageCircle, Phone } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { ProductDetailModal } from '../components/ProductDetailModal';
import { ScrollReveal } from '../components/ScrollReveal';
import { usePageMeta, useStore } from '../context/StoreContext';
import { subscribePublicProducts } from '../lib/services';
import {
  buildWhatsAppUrl,
  EYE_TESTING_IMAGE,
  HERO_BANNER_IMAGE,
  PREVIEW_SAMPLE_PRODUCTS,
} from '../lib/storeData';
import type { Product } from '../lib/types';

const REASONS = [
  {
    number: '01.',
    title: 'Quality Eyewear',
    description:
      'Frames selected for everyday durability, comfortable weight, and dependable lens compatibility.',
  },
  {
    number: '02.',
    title: 'Eye Examination Services',
    description:
      'Convenient in-store vision testing to help you understand your visual needs before choosing lenses.',
  },
  {
    number: '03.',
    title: 'Wide Selection of Frames',
    description:
      'Explore men’s, women’s, kids’, computer glasses, aviators, wayfarers, and premium eyewear styles.',
  },
  {
    number: '04.',
    title: 'Customer-Focused Service',
    description:
      'Straightforward guidance on frame fit, lens options, and care from our team in Trombay, Mumbai.',
  },
];

const CUSTOMER_HIGHLIGHTS = [
  {
    topic: 'Frame Selection & Fit',
    note: 'Personalized assistance in comparing shapes, sizes, and bridge comfort before you decide.',
  },
  {
    topic: 'Clear Lens Guidance',
    note: 'Plain-language explanations of single-vision, computer-use, and sun protection lens choices.',
  },
  {
    topic: 'Easy WhatsApp Support',
    note: 'Ask about availability, pricing, or eye-test timings directly on WhatsApp before visiting.',
  },
];

export function HomePage() {
  usePageMeta(
    'Nisa Optics — See Better. Look Better. | Trombay, Mumbai',
    'Official website of Nisa Optics, ST Road, Pailipada, Trombay, Mumbai 400088. Discover spectacles, sunglasses, and book an eye test.'
  );

  const { storeSettings, isAdmin } = useStore();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [usingSamples, setUsingSamples] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  useEffect(() => {
    const unsubscribe = subscribePublicProducts(
      undefined,
      (items) => {
        if (items.length > 0) {
          setProducts(items);
          setUsingSamples(false);
        } else {
          setProducts(PREVIEW_SAMPLE_PRODUCTS);
          setUsingSamples(true);
        }
        setLoading(false);
      },
      () => {
        setProducts(PREVIEW_SAMPLE_PRODUCTS);
        setUsingSamples(true);
        setLoading(false);
      }
    );
    return unsubscribe;
  }, []);

  const latestSpectacles = products.filter((p) => p.category === 'spectacles').slice(0, 3);
  const popularSunglasses = products.filter((p) => p.category === 'sunglasses').slice(0, 3);
  const recentlyAdded = products.slice(0, 3);

  const whatsappUrl = buildWhatsAppUrl(
    storeSettings.whatsappNumber,
    'Hello Nisa Optics, I would like to enquire about your eyewear collection.'
  );

  return (
    <div>
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden bg-[#07172F] text-white">
        <img
          src={HERO_BANNER_IMAGE}
          alt="Refined gold titanium eyeglasses and dark tortoiseshell sunglasses on a dark plinth"
          className="animate-hero-zoom absolute inset-0 h-full w-full object-cover object-right opacity-90"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#07172F] via-[#07172F]/85 to-[#07172F]/25"
        />

        <div className="relative mx-auto flex min-h-[540px] max-w-7xl items-center px-4 py-20 sm:px-6 lg:min-h-[620px] lg:px-8">
          <div className="max-w-xl">
            <p className="animate-fade-up mb-4 text-sm font-medium tracking-[0.16em] text-[#E9B936]">
              Trombay · Mumbai
            </p>
            <h1 className="animate-fade-up-delay-1 font-display text-4xl font-semibold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-[4rem] [text-wrap:balance]">
              See Better. Look Better.
            </h1>
            <p className="animate-fade-up-delay-2 mt-5 max-w-md text-lg leading-relaxed text-slate-200 sm:text-xl">
              Discover eyewear that combines clarity, comfort and style.
            </p>
            <div className="animate-fade-up-delay-3 mt-9 flex flex-wrap items-center gap-3.5">
              <Link
                to="/spectacles"
                className="btn-gold-shine group inline-flex min-h-[48px] items-center gap-2 bg-[#E9B936] px-7 py-3 text-sm sm:text-base font-semibold text-[#07172F] transition-all duration-200 hover:bg-[#D4A526] hover:-translate-y-0.5 whitespace-nowrap"
              >
                <span>Explore Collection</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
              <Link
                to="/eye-testing"
                className="inline-flex min-h-[48px] items-center border border-white/60 px-7 py-3 text-sm sm:text-base font-semibold text-white transition-all duration-200 hover:bg-white hover:text-[#07172F] hover:-translate-y-0.5 whitespace-nowrap"
              >
                Book an Eye Test
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Sample Notice (shown only when Firestore has 0 live products; admin link only for signed-in admin) */}
      {!loading && usingSamples && (
        <div className="border-b border-amber-200 bg-amber-50/80">
          <div className="mx-auto max-w-7xl px-4 py-2.5 text-sm text-amber-900 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-2">
            <span>
              Showing sample preview frames while our latest collection is being updated.
            </span>
            {isAdmin && (
              <Link to="/admin" className="font-semibold underline underline-offset-2 hover:text-amber-950">
                Manage catalogue in Admin
              </Link>
            )}
          </div>
        </div>
      )}

      {/* 2. Featured Spectacles */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <ScrollReveal>
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-5">
            <div>
              <p className="text-sm font-medium text-slate-500 mb-1.5">Optical Collection</p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#07172F]">
                Latest Spectacles
              </h2>
            </div>
            <Link
              to="/spectacles"
              className="group inline-flex items-center gap-1.5 text-base font-semibold text-[#07172F] hover:text-[#B88910] transition-colors whitespace-nowrap"
            >
              <span>View All Spectacles</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </div>
        </ScrollReveal>

        {loading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-96 animate-pulse bg-[#F3F4F6]" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {latestSpectacles.map((product, idx) => (
              <ScrollReveal key={product.id} delayMs={idx * 90} className="h-full">
                <ProductCard
                  product={product}
                  onViewDetails={setSelectedProduct}
                />
              </ScrollReveal>
            ))}
          </div>
        )}
      </section>

      {/* 3. Popular Sunglasses */}
      <section className="bg-[#F3F4F6] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ScrollReveal>
            <div className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-slate-300/80 pb-5">
              <div>
                <p className="text-sm font-medium text-slate-500 mb-1.5">Sun Protection</p>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#07172F]">
                  Popular Sunglasses
                </h2>
              </div>
              <Link
                to="/sunglasses"
                className="group inline-flex items-center gap-1.5 text-base font-semibold text-[#07172F] hover:text-[#B88910] transition-colors whitespace-nowrap"
              >
                <span>View All Sunglasses</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </div>
          </ScrollReveal>

          {loading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-96 animate-pulse bg-white" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {popularSunglasses.map((product, idx) => (
                <ScrollReveal key={product.id} delayMs={idx * 90} className="h-full">
                  <ProductCard
                    product={product}
                    onViewDetails={setSelectedProduct}
                  />
                </ScrollReveal>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. Recently Added (live catalogue focus) */}
      {recentlyAdded.length > 0 && !usingSamples && (
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <ScrollReveal>
            <div className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-5">
              <div>
                <p className="text-sm font-medium text-slate-500 mb-1.5">Fresh Arrivals</p>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#07172F]">
                  Recently Added
                </h2>
              </div>
            </div>
          </ScrollReveal>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {recentlyAdded.map((product, idx) => (
              <ScrollReveal key={product.id} delayMs={idx * 90} className="h-full">
                <ProductCard
                  product={product}
                  onViewDetails={setSelectedProduct}
                />
              </ScrollReveal>
            ))}
          </div>
        </section>
      )}

      {/* 5. Why Choose Nisa Optics */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <ScrollReveal>
          <div className="mb-12 max-w-2xl">
            <p className="text-sm font-medium text-slate-500 mb-2">Our Promise</p>
            <h2 className="font-display text-3xl font-semibold text-[#07172F] sm:text-4xl [text-wrap:balance]">
              Why Choose Nisa Optics?
            </h2>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4 border-t border-slate-200 pt-10">
          {REASONS.map((item, idx) => (
            <ScrollReveal key={item.number} delayMs={idx * 90}>
              <div className="space-y-3 transition-transform duration-300 hover:-translate-y-1">
                <span className="block font-display text-3xl font-semibold text-[#E9B936] tabular-nums">
                  {item.number}
                </span>
                <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#07172F]">
                  {item.title}
                </h3>
                <p className="text-base leading-relaxed text-slate-600">{item.description}</p>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* 6. Eye Testing Promotional Split */}
      <section className="bg-[#07172F] text-white overflow-hidden">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-stretch lg:grid-cols-2">
          <ScrollReveal direction="left" className="min-h-[320px] overflow-hidden bg-[#0E2547]">
            <img
              src={EYE_TESTING_IMAGE}
              alt="Modern optical boutique eye testing suite at Nisa Optics"
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
            />
          </ScrollReveal>
          <ScrollReveal direction="right" delayMs={100} className="flex flex-col justify-center px-6 py-14 sm:px-10 lg:px-14 lg:py-20">
            <p className="text-sm font-medium tracking-[0.14em] text-[#E9B936] mb-3">
              In-Store Service
            </p>
            <h2 className="font-display text-3xl font-semibold leading-tight text-white sm:text-4xl [text-wrap:balance]">
              Schedule an Eye Examination
            </h2>
            <p className="mt-4 max-w-lg text-base leading-relaxed text-slate-300 sm:text-lg">
              Whether you are updating your current prescription, experiencing screen fatigue, or selecting your first pair of glasses, send an appointment enquiry and our Trombay store will coordinate a convenient time for your visit.
            </p>
            <div className="mt-8 flex flex-wrap gap-3.5">
              <Link
                to="/eye-testing"
                className="btn-gold-shine group inline-flex min-h-[46px] items-center gap-2 bg-[#E9B936] px-6 py-3 text-sm sm:text-base font-semibold text-[#07172F] transition-all duration-200 hover:bg-[#D4A526] hover:-translate-y-0.5 whitespace-nowrap"
              >
                <span>Request Appointment</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[46px] items-center gap-2 border border-white/50 px-5 py-3 text-sm sm:text-base font-semibold text-white transition-all duration-200 hover:bg-white hover:text-[#07172F] hover:-translate-y-0.5 whitespace-nowrap"
                >
                  <MessageCircle className="h-4 w-4 text-[#E9B936]" />
                  <span>WhatsApp Enquiry</span>
                </a>
              )}
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* 7. Customer Experience Section (Authentic, no fabricated reviews) */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <ScrollReveal>
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-5">
            <div>
              <p className="text-sm font-medium text-slate-500 mb-1.5">Customer Testimonials</p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#07172F]">
                Built Around Everyday Clarity
              </h2>
            </div>
            <Link
              to="/contact"
              className="text-base font-semibold text-[#07172F] hover:text-[#B88910] transition-colors whitespace-nowrap"
            >
              Share Your Feedback
            </Link>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {CUSTOMER_HIGHLIGHTS.map((item, idx) => (
            <ScrollReveal key={item.topic} delayMs={idx * 90} className="h-full">
              <div className="h-full border border-slate-200/90 bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-md">
                <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#07172F] mb-2">
                  {item.topic}
                </h3>
                <p className="text-base leading-relaxed text-slate-600">{item.note}</p>
              </div>
            </ScrollReveal>
          ))}
        </div>
        <p className="mt-5 text-sm text-slate-500">
          Verified customer reviews from our Trombay store visitors will be published here as they are collected.
        </p>
      </section>

      {/* 8. Store Location & Contact Bar */}
      <section className="border-t border-slate-200 bg-[#F3F4F6]">
        <ScrollReveal>
          <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-14 sm:px-6 md:grid-cols-3 lg:px-8">
            <div className="md:col-span-2">
              <p className="text-sm font-medium text-slate-500 mb-1.5">Visit Our Store</p>
              <h2 className="font-display text-2xl font-semibold text-[#07172F] sm:text-3xl">
                {storeSettings.businessName} — Trombay, Mumbai
              </h2>
              <p className="mt-3 flex items-start gap-2.5 text-base text-slate-700 leading-relaxed">
                <MapPin className="mt-1 h-4 w-4 shrink-0 text-[#07172F]" />
                <span>{storeSettings.address}</span>
              </p>
              {(storeSettings.phone || storeSettings.openingHours) && (
                <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2 text-base text-slate-700">
                  {storeSettings.phone && (
                    <a
                      href={`tel:${storeSettings.phone}`}
                      className="inline-flex items-center gap-1.5 font-medium hover:text-[#07172F] tabular-nums"
                    >
                      <Phone className="h-4 w-4 text-[#07172F]" />
                      <span>{storeSettings.phone}</span>
                    </a>
                  )}
                  {storeSettings.openingHours && (
                    <span className="text-slate-600">{storeSettings.openingHours}</span>
                  )}
                </div>
              )}
            </div>
            <div className="flex flex-col justify-center gap-3 md:items-end">
              <a
                href={storeSettings.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[46px] items-center justify-center gap-2 bg-[#07172F] px-6 py-2.5 text-sm sm:text-base font-semibold text-white transition-all duration-200 hover:bg-[#0E2547] hover:-translate-y-0.5 whitespace-nowrap"
              >
                <ExternalLink className="h-4 w-4 text-[#E9B936]" />
                <span>Open Google Maps</span>
              </a>
              <Link
                to="/contact"
                className="inline-flex min-h-[46px] items-center justify-center border border-[#07172F] px-6 py-2.5 text-sm sm:text-base font-semibold text-[#07172F] transition-all duration-200 hover:bg-white hover:-translate-y-0.5 whitespace-nowrap"
              >
                Contact Us
              </Link>
            </div>
          </div>
        </ScrollReveal>
      </section>

      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />
    </div>
  );
}
