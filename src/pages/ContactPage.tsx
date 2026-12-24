import { useState, type FormEvent } from 'react';
import { CheckCircle2, Clock, ExternalLink, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { usePageMeta, useStore } from '../context/StoreContext';
import { submitContactEnquiry } from '../lib/services';
import { buildWhatsAppUrl, getGoogleMapsEmbedUrl } from '../lib/storeData';

export function ContactPage() {
  usePageMeta(
    'Contact Us — Nisa Optics | ST Road, Pailipada, Trombay, Mumbai',
    'Get in touch with Nisa Optics in Trombay, Mumbai. View address, map location, opening hours, WhatsApp enquiry, and send a message.'
  );

  const { storeSettings } = useStore();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const whatsappUrl = buildWhatsAppUrl(
    storeSettings.whatsappNumber,
    'Hello Nisa Optics, I would like to enquire about your store and eyewear.'
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await submitContactEnquiry({ name, phone, message });
      setSubmitted(true);
      setName('');
      setPhone('');
      setMessage('');
    } catch (err) {
      let friendly = 'Unable to send your enquiry right now. Please try again.';
      if (err instanceof Error) {
        try {
          const parsed = JSON.parse(err.message);
          friendly = parsed?.error || friendly;
        } catch {
          friendly = err.message;
        }
      }
      setError(friendly);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <section className="bg-[#07172F] text-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <p className="animate-fade-up text-sm font-medium tracking-[0.14em] text-[#E9B936] mb-2">
            Visit or Reach Us
          </p>
          <h1 className="animate-fade-up-delay-1 font-display text-4xl font-semibold sm:text-5xl text-white">
            Contact Us
          </h1>
          <p className="animate-fade-up-delay-2 mt-3 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
            We look forward to welcoming you at {storeSettings.businessName} in Trombay, Mumbai.
          </p>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:px-8">
        {/* Store Details + Map */}
        <div className="lg:col-span-7 space-y-8">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 border-b border-slate-200 pb-8">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-500">
                <MapPin className="h-4 w-4 text-[#E9B936]" />
                <span>Store Address</span>
              </div>
              <p className="text-base leading-relaxed text-[#07172F] font-medium">
                {storeSettings.businessName}
              </p>
              <p className="text-base leading-relaxed text-slate-600">
                {storeSettings.address}
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-500">
                <Clock className="h-4 w-4 text-[#E9B936]" />
                <span>Opening Hours</span>
              </div>
              {storeSettings.openingHours ? (
                <p className="text-base leading-relaxed text-slate-700 whitespace-pre-line">
                  {storeSettings.openingHours}
                </p>
              ) : (
                <p className="text-base text-slate-500">
                  Store hours coming soon. Please send an enquiry to confirm timings.
                </p>
              )}
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-500">
                <Phone className="h-4 w-4 text-[#E9B936]" />
                <span>Phone</span>
              </div>
              {storeSettings.phone ? (
                <a
                  href={`tel:${storeSettings.phone}`}
                  className="text-base font-medium text-[#07172F] hover:underline tabular-nums"
                >
                  {storeSettings.phone}
                </a>
              ) : (
                <p className="text-base text-slate-500">
                  Visit our store or send a message using the form.
                </p>
              )}
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-500">
                <Mail className="h-4 w-4 text-[#E9B936]" />
                <span>Email &amp; WhatsApp</span>
              </div>
              {storeSettings.email && (
                <p className="text-base text-slate-700">{storeSettings.email}</p>
              )}
              {whatsappUrl ? (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-[#07172F] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0E2547] transition-all duration-200 hover:-translate-y-0.5 mt-1"
                >
                  <MessageCircle className="h-4 w-4 text-[#E9B936]" />
                  <span>Chat on WhatsApp</span>
                </a>
              ) : (
                <p className="text-base text-slate-500">
                  Direct WhatsApp enquiry will be available shortly.
                </p>
              )}
            </div>
          </div>

          {/* Embedded Google Maps location */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-2xl font-semibold text-[#07172F]">
                Location Map
              </h2>
              <a
                href={storeSettings.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#07172F] hover:text-[#B88910]"
              >
                <span>Open in Google Maps</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
            <div className="aspect-[16/10] w-full overflow-hidden border border-slate-200 bg-[#F3F4F6]">
              <iframe
                title="Nisa Optics Trombay Mumbai location map"
                src={getGoogleMapsEmbedUrl(storeSettings.address)}
                className="h-full w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </div>

        {/* Contact Enquiry Form */}
        <div className="lg:col-span-5">
          <div className="border border-slate-200 bg-[#F3F4F6] p-6 sm:p-8">
            <h2 className="font-display text-2xl font-semibold text-[#07172F]">
              Send an Enquiry
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Questions about frames, lenses, or visiting the store? Leave your message below.
            </p>

            {submitted ? (
              <div className="mt-6 border border-emerald-200 bg-white p-6 text-center">
                <CheckCircle2 className="mx-auto mb-3 h-10 w-10 text-emerald-700" />
                <h3 className="font-display text-xl font-semibold text-[#07172F]">
                  Message Sent
                </h3>
                <p className="mt-2 text-sm text-slate-600">
                  Thank you for contacting Nisa Optics. Our team has received your enquiry.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="mt-5 min-h-[42px] bg-[#07172F] px-5 py-2 text-xs font-semibold text-white hover:bg-[#0E2547] cursor-pointer"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                {error && (
                  <div className="border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800">
                    {error}
                  </div>
                )}

                <div>
                  <label htmlFor="contact-name" className="block text-xs font-semibold text-[#07172F] mb-1.5">
                    Your Name *
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    minLength={2}
                    maxLength={100}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full name"
                    className="w-full min-h-[44px] border border-slate-300 bg-white px-3.5 text-sm text-[#07172F] focus:border-[#07172F] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="contact-phone" className="block text-xs font-semibold text-[#07172F] mb-1.5">
                    Phone Number *
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    required
                    minLength={7}
                    maxLength={20}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Contact phone number"
                    className="w-full min-h-[44px] border border-slate-300 bg-white px-3.5 text-sm text-[#07172F] focus:border-[#07172F] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="contact-msg" className="block text-xs font-semibold text-[#07172F] mb-1.5">
                    Message *
                  </label>
                  <textarea
                    id="contact-msg"
                    rows={4}
                    required
                    minLength={3}
                    maxLength={1200}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="How can we help you?"
                    className="w-full border border-slate-300 bg-white p-3 text-sm text-[#07172F] focus:border-[#07172F] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full min-h-[46px] bg-[#07172F] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#0E2547] disabled:opacity-60 cursor-pointer"
                >
                  {submitting ? 'Sending...' : 'Send Message'}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
