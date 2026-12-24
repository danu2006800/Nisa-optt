import { MessageCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppUrl } from '../lib/storeData';

export function WhatsAppFab() {
  const { storeSettings } = useStore();
  const whatsappUrl = buildWhatsAppUrl(
    storeSettings.whatsappNumber,
    'Hello Nisa Optics, I would like to enquire about your eyewear collection and services.'
  );

  if (whatsappUrl) {
    return (
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Enquire on WhatsApp"
        className="animate-whatsapp-pulse fixed bottom-5 right-5 z-40 flex h-13 w-13 items-center justify-center bg-[#07172F] text-[#E9B936] shadow-lg ring-1 ring-[#E9B936]/50 transition-transform duration-200 hover:scale-105 hover:bg-[#0E2547] sm:h-12 sm:w-auto sm:gap-2 sm:px-5"
      >
        <MessageCircle className="h-5 w-5 shrink-0" />
        <span className="hidden text-sm font-semibold text-white whitespace-nowrap sm:inline">
          WhatsApp
        </span>
      </a>
    );
  }

  return (
    <Link
      to="/contact"
      aria-label="Contact Nisa Optics"
      className="animate-whatsapp-pulse fixed bottom-5 right-5 z-40 flex h-13 w-13 items-center justify-center bg-[#07172F] text-[#E9B936] shadow-lg ring-1 ring-[#E9B936]/50 transition-transform duration-200 hover:scale-105 hover:bg-[#0E2547] sm:h-12 sm:w-auto sm:gap-2 sm:px-5"
    >
      <MessageCircle className="h-5 w-5 shrink-0" />
      <span className="hidden text-sm font-semibold text-white whitespace-nowrap sm:inline">
        Enquire
      </span>
    </Link>
  );
}
