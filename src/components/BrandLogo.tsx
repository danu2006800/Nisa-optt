import { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { OFFICIAL_LOGO_URL } from '../lib/storeData';

interface BrandLogoProps {
  variant?: 'light' | 'dark';
  className?: string;
}

/**
 * Displays the official Nisa Optics logo image preserving its exact original
 * navy blue, white, and golden yellow proportions.
 */
export function BrandLogo({ variant = 'dark', className = '' }: BrandLogoProps) {
  const { storeSettings } = useStore();
  const [imgFailed, setImgFailed] = useState(false);
  const logoSrc = storeSettings.logoUrl || OFFICIAL_LOGO_URL;

  if (logoSrc && !imgFailed) {
    return (
      <img
        src={logoSrc}
        alt={`${storeSettings.businessName} official logo`}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`h-10 w-auto max-w-[180px] object-contain shrink-0 rounded-[2px] ${className}`}
      />
    );
  }

  const textColor = variant === 'dark' ? 'text-white' : 'text-[#07172F]';

  return (
    <span
      className={`font-display text-xl font-bold tracking-[0.06em] whitespace-nowrap shrink-0 select-none ${textColor} ${className}`}
    >
      NISA <span className="text-[#E9B936]">OPTICS</span>
    </span>
  );
}
