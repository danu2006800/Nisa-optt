import { CatalogueView } from '../components/CatalogueView';
import { usePageMeta } from '../context/StoreContext';
import { SUNGLASSES_SUBCATEGORIES } from '../lib/types';

export function SunglassesPage() {
  usePageMeta(
    'Sunglasses — Nisa Optics | Trombay, Mumbai',
    'Explore aviators, wayfarers, round, men’s, women’s, and premium sunglasses at Nisa Optics, Trombay, Mumbai.'
  );

  return (
    <CatalogueView
      category="sunglasses"
      title="Sunglasses"
      subtitle="Classic aviators, sculpted wayfarers, round frames, and modern sunwear crafted for outdoor clarity and confident style."
      subcategories={SUNGLASSES_SUBCATEGORIES}
    />
  );
}
