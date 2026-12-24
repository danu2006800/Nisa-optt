import { Link } from 'react-router-dom';
import { ArrowRight, ImagePlus } from 'lucide-react';
import { ScrollReveal } from '../components/ScrollReveal';
import { usePageMeta, useStore } from '../context/StoreContext';
import { EYE_TESTING_IMAGE } from '../lib/storeData';

const PILLARS = [
  {
    number: '01.',
    title: 'Our Philosophy',
    text: 'Eyewear is something you rely on every waking hour. We believe choosing spectacles or sunglasses should feel unhurried, clear, and tailored to how you actually live and work.',
  },
  {
    number: '02.',
    title: 'Commitment to Service',
    text: 'From helping customers compare frame shapes and nose-bridge comfort to explaining everyday lens options in plain language, we focus on helpful, honest retail service.',
  },
  {
    number: '03.',
    title: 'Eyewear & Eye Care',
    text: 'Alongside a curated range of spectacles and sunglasses for men, women, and children, Nisa Optics offers in-store eye examination services at our Trombay location.',
  },
];

export function AboutPage() {
  usePageMeta(
    'About Us — Nisa Optics | Trombay, Mumbai',
    'Learn about Nisa Optics, our eyewear philosophy, and customer-focused optical store in ST Road, Pailipada, Trombay, Mumbai.'
  );

  const { storeSettings } = useStore();

  return (
    <div>
      <section className="bg-[#07172F] text-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <p className="animate-fade-up text-sm font-medium tracking-[0.14em] text-[#E9B936] mb-2">
            Our Store
          </p>
          <h1 className="animate-fade-up-delay-1 font-display text-4xl font-semibold sm:text-5xl text-white">
            About Nisa Optics
          </h1>
          <p className="animate-fade-up-delay-2 mt-3 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
            A dedicated optical store serving customers in Trombay, Mumbai with spectacles, sunglasses, and attentive eye examination services.
          </p>
        </div>
      </section>

      {/* Introduction */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 items-center lg:grid-cols-2">
          <ScrollReveal direction="left" className="space-y-5">
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#07172F] leading-tight [text-wrap:balance]">
              Clarity, comfort, and dependable style under one roof.
            </h2>
            <p className="text-base leading-relaxed text-slate-600">
              Located at {storeSettings.address}, {storeSettings.businessName} brings together everyday prescription spectacles, computer glasses, and protective sunglasses alongside in-store vision testing.
            </p>
            <p className="text-base leading-relaxed text-slate-600">
              Our goal is straightforward: offer frames people genuinely enjoy wearing, provide careful assistance during selection, and make asking questions or booking an eye check effortless—whether in person or over WhatsApp.
            </p>
            <div className="pt-3 flex flex-wrap gap-3">
              <Link
                to="/spectacles"
                className="group inline-flex min-h-[46px] items-center gap-2 bg-[#07172F] px-6 py-2.5 text-sm sm:text-base font-semibold text-white hover:bg-[#0E2547] transition-all duration-200 hover:-translate-y-0.5"
              >
                <span>Browse Spectacles</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
              <Link
                to="/contact"
                className="inline-flex min-h-[46px] items-center border border-[#07172F] px-6 py-2.5 text-sm sm:text-base font-semibold text-[#07172F] hover:bg-[#F3F4F6] transition-all duration-200 hover:-translate-y-0.5"
              >
                Visit Store
              </Link>
            </div>
          </ScrollReveal>

          <ScrollReveal direction="right" delayMs={100} className="overflow-hidden bg-[#F3F4F6] aspect-[4/3]">
            <img
              src={EYE_TESTING_IMAGE}
              alt="Nisa Optics eye examination room"
              className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
            />
          </ScrollReveal>
        </div>
      </section>

      {/* Philosophy Pillars */}
      <section className="bg-[#F3F4F6] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {PILLARS.map((item, idx) => (
              <ScrollReveal key={item.number} delayMs={idx * 90} className="h-full">
                <div className="h-full bg-white border border-slate-200 p-7 space-y-3 transition-all duration-300 hover:-translate-y-1 hover:shadow-md">
                  <span className="block font-display text-3xl font-semibold text-[#E9B936] tabular-nums">
                    {item.number}
                  </span>
                  <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#07172F]">
                    {item.title}
                  </h3>
                  <p className="text-base leading-relaxed text-slate-600">{item.text}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Store Photographs Slot */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <ScrollReveal>
          <div className="mb-8 border-b border-slate-200 pb-4">
            <p className="text-sm font-medium text-slate-500 mb-1">Inside the Store</p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#07172F]">
              Store Photographs
            </h2>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          {[
            { label: 'Storefront Exterior', url: storeSettings.storefrontPhotoUrl },
            { label: 'Frame Display Wall', url: storeSettings.displayWallPhotoUrl },
            { label: 'Eye Examination Area', url: storeSettings.eyeExamPhotoUrl },
          ].map(({ label, url }) =>
            url ? (
              <figure key={label} className="overflow-hidden border border-slate-200 bg-white">
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#F3F4F6]">
                  <img
                    src={url}
                    alt={`${storeSettings.businessName} — ${label}`}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </div>
                <figcaption className="px-4 py-3 text-sm font-medium text-[#07172F]">
                  {label}
                </figcaption>
              </figure>
            ) : (
              <div
                key={label}
                className="flex aspect-[4/3] flex-col items-center justify-center border border-dashed border-slate-300 bg-[#F3F4F6]/60 px-6 text-center"
              >
                <ImagePlus className="mb-3 h-7 w-7 text-slate-400" strokeWidth={1.5} />
                <p className="text-sm font-medium text-[#07172F]">{label}</p>
                <p className="mt-1 text-xs text-slate-500">
                  Store photograph coming soon
                </p>
              </div>
            )
          )}
        </div>
      </section>
    </div>
  );
}
