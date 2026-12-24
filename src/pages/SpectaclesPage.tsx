import { CatalogueView } from '../components/CatalogueView';
import { usePageMeta } from '../context/StoreContext';
import { SPECTACLES_SUBCATEGORIES } from '../lib/types';

export function SpectaclesPage() {
  usePageMeta(
    'Spectacles & Eyeglasses — Nisa Optics | Trombay, Mumbai',
    "Browse men's, women's, kids', computer glasses, and premium optical frames at Nisa Optics, Trombay, Mumbai."
  );

  return (
    <CatalogueView
      category="spectacles"
      title="Spectacles"
      subtitle="Everyday optical frames, blue-light computer glasses, and premium silhouettes designed for lasting comfort and clear vision."
      subcategories={SPECTACLES_SUBCATEGORIES}
    />
  );
}
