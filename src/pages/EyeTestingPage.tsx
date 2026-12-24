import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, MessageCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ScrollReveal } from '../components/ScrollReveal';
import { usePageMeta, useStore } from '../context/StoreContext';
import { submitAppointment } from '../lib/services';
import {
  buildAppointmentWhatsAppMessage,
  buildWhatsAppUrl,
  EYE_TESTING_IMAGE,
} from '../lib/storeData';

const TIME_SLOTS = [
  'Morning (10:00 AM – 1:00 PM)',
  'Afternoon (1:00 PM – 4:00 PM)',
  'Evening (4:00 PM – 8:00 PM)',
];

const SERVICES = [
  {
    number: '01.',
    title: 'In-Store Vision Check',
    description:
      'A straightforward eye check to assess everyday visual clarity for reading, distance, and daily tasks.',
  },
  {
    number: '02.',
    title: 'Spectacle Prescription Updates',
    description:
      'Assistance when replacing older spectacles or preparing lenses for a new frame.',
  },
  {
    number: '03.',
    title: 'Lens & Coating Guidance',
    description:
      'Practical advice on selecting clear, anti-glare, computer-use, or UV-protective sun lenses.',
  },
  {
    number: '04.',
    title: 'Frame Fitting & Comfort',
    description:
      'In-person frame selection and fit adjustment so your spectacles sit comfortably all day.',
  },
];

export function EyeTestingPage() {
  usePageMeta(
    'Eye Testing Appointments — Nisa Optics | Trombay, Mumbai',
    'Book an eye examination appointment enquiry at Nisa Optics, ST Road, Pailipada, Trombay, Mumbai.'
  );

  const { storeSettings, user, customerProfile } = useStore();
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [preferredTime, setPreferredTime] = useState(TIME_SLOTS[0]);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!user) return;
    setCustomerName((prev) => prev || customerProfile?.fullName || user.displayName || '');
    setPhone((prev) => prev || customerProfile?.phone || '');
  }, [user, customerProfile]);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const whatsappUrl = buildWhatsAppUrl(
    storeSettings.whatsappNumber,
    buildAppointmentWhatsAppMessage({ customerName, preferredDate, preferredTime })
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const id = await submitAppointment({
        customerName,
        phone,
        preferredDate,
        preferredTime,
        message,
      });
      setSubmittedId(id);
      setCustomerName('');
      setPhone('');
      setPreferredDate('');
      setPreferredTime(TIME_SLOTS[0]);
      setMessage('');
    } catch (err) {
      let friendly = 'Could not submit your appointment enquiry. Please check your details and try again.';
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

  const todayStr = new Date().toISOString().split('T')[0];

  return (
    <div>
      <section className="bg-[#07172F] text-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <p className="animate-fade-up text-sm font-medium tracking-[0.14em] text-[#E9B936] mb-2">
            In-Store Vision Care
          </p>
          <h1 className="animate-fade-up-delay-1 font-display text-4xl font-semibold sm:text-5xl text-white">
            Eye Testing Services
          </h1>
          <p className="animate-fade-up-delay-2 mt-3 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
            Visit Nisa Optics in Trombay for calm, attentive eye examination services and practical eyewear guidance.
          </p>
        </div>
      </section>

      {/* Main Split: Info + Appointment Form */}
      <section className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="lg:col-span-7 space-y-10">
          <ScrollReveal>
            <div className="overflow-hidden bg-[#F3F4F6] aspect-[16/10]">
              <img
                src={EYE_TESTING_IMAGE}
                alt="Clean minimalist eye testing area at Nisa Optics"
                className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
              />
            </div>
          </ScrollReveal>

          <ScrollReveal>
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#07172F]">
                Preparing for Your Visit
              </h2>
              <p className="mt-3 text-base leading-relaxed text-slate-600">
                Regular eye examinations help keep your everyday spectacles comfortable and aligned with your daily routine. If you currently wear glasses or contact lenses, bringing them along helps our team compare your existing eyewear smoothly.
              </p>
              <p className="mt-3 text-sm text-slate-500 leading-relaxed">
                Note: Nisa Optics provides retail optical store eye examinations and eyewear fitting. For medical eye conditions or specialist treatment, please consult a qualified ophthalmologist.
              </p>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 gap-6 border-t border-slate-200 pt-8 sm:grid-cols-2">
            {SERVICES.map((svc, idx) => (
              <ScrollReveal key={svc.number} delayMs={idx * 80}>
                <div className="space-y-2 transition-transform duration-200 hover:-translate-y-0.5">
                  <span className="block font-display text-2xl font-semibold text-[#E9B936] tabular-nums">
                    {svc.number}
                  </span>
                  <h3 className="font-display text-xl font-semibold text-[#07172F]">
                    {svc.title}
                  </h3>
                  <p className="text-base leading-relaxed text-slate-600">{svc.description}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="border border-slate-200 bg-[#F3F4F6] p-6 sm:p-8">
            <h2 className="font-display text-2xl font-semibold text-[#07172F]">
              Appointment Enquiry
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Submit your preferred date and time. Our store will contact you to confirm availability.
            </p>

            {submittedId ? (
              <div className="mt-6 border border-emerald-200 bg-white p-6 text-center">
                <CheckCircle2 className="mx-auto mb-3 h-10 w-10 text-emerald-700" />
                <h3 className="font-display text-xl font-semibold text-[#07172F]">
                  Enquiry Received
                </h3>
                <p className="mt-2 text-sm text-slate-600">
                  Thank you! Your eye testing appointment enquiry has been saved securely. Our team will reach out to confirm your slot.
                </p>
                <p className="mt-3 font-mono text-xs text-slate-500">
                  Ref: {submittedId}
                </p>
                <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
                  {user && (
                    <Link
                      to="/account?tab=appointments"
                      className="inline-flex min-h-[42px] items-center justify-center bg-[#E9B936] px-5 py-2 text-xs font-semibold text-[#07172F] hover:bg-[#D4A526]"
                    >
                      View in My Appointments
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => setSubmittedId(null)}
                    className="min-h-[42px] bg-[#07172F] px-5 py-2 text-xs font-semibold text-white hover:bg-[#0E2547] cursor-pointer"
                  >
                    Submit Another Request
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                {error && (
                  <div className="border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800">
                    {error}
                  </div>
                )}

                <div>
                  <label htmlFor="appt-name" className="block text-xs font-semibold text-[#07172F] mb-1.5">
                    Customer Name *
                  </label>
                  <input
                    id="appt-name"
                    type="text"
                    required
                    minLength={2}
                    maxLength={100}
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full min-h-[44px] border border-slate-300 bg-white px-3.5 text-sm text-[#07172F] focus:border-[#07172F] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="appt-phone" className="block text-xs font-semibold text-[#07172F] mb-1.5">
                    Phone Number *
                  </label>
                  <input
                    id="appt-phone"
                    type="tel"
                    required
                    minLength={7}
                    maxLength={20}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. +91 98XXXXXX10"
                    className="w-full min-h-[44px] border border-slate-300 bg-white px-3.5 text-sm text-[#07172F] focus:border-[#07172F] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="appt-date" className="block text-xs font-semibold text-[#07172F] mb-1.5">
                      Preferred Date *
                    </label>
                    <input
                      id="appt-date"
                      type="date"
                      required
                      min={todayStr}
                      value={preferredDate}
                      onChange={(e) => setPreferredDate(e.target.value)}
                      className="w-full min-h-[44px] border border-slate-300 bg-white px-3.5 text-sm text-[#07172F] focus:border-[#07172F] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="appt-time" className="block text-xs font-semibold text-[#07172F] mb-1.5">
                      Preferred Time *
                    </label>
                    <select
                      id="appt-time"
                      value={preferredTime}
                      onChange={(e) => setPreferredTime(e.target.value)}
                      className="w-full min-h-[44px] border border-slate-300 bg-white px-3 text-sm text-[#07172F] focus:border-[#07172F] focus:outline-none"
                    >
                      {TIME_SLOTS.map((slot) => (
                        <option key={slot} value={slot}>
                          {slot}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="appt-msg" className="block text-xs font-semibold text-[#07172F] mb-1.5">
                    Additional Message
                  </label>
                  <textarea
                    id="appt-msg"
                    rows={3}
                    maxLength={1000}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Optional note (e.g., current glasses, preferred lens type)"
                    className="w-full border border-slate-300 bg-white p-3 text-sm text-[#07172F] focus:border-[#07172F] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full min-h-[46px] bg-[#07172F] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#0E2547] disabled:opacity-60 cursor-pointer"
                >
                  {submitting ? 'Submitting Enquiry...' : 'Request Appointment'}
                </button>
              </form>
            )}

            <div className="mt-6 border-t border-slate-300/80 pt-5">
              <p className="text-xs text-slate-600 mb-3">
                Prefer confirming directly on WhatsApp?
              </p>
              {whatsappUrl ? (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full min-h-[44px] items-center justify-center gap-2 border border-[#07172F] bg-white px-4 py-2.5 text-sm font-semibold text-[#07172F] transition-colors hover:bg-[#07172F] hover:text-white"
                >
                  <MessageCircle className="h-4 w-4 text-[#E9B936]" />
                  <span>Book via WhatsApp</span>
                </a>
              ) : (
                <p className="text-xs text-slate-500">
                  Use the appointment form above and our team will reach out to confirm your slot.
                </p>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
