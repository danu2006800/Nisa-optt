import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { subscribePublicProducts } from '../lib/services';
import { PREVIEW_SAMPLE_PRODUCTS } from '../lib/storeData';
import type { Product, ProductCategory } from '../lib/types';
import { ProductCard } from './ProductCard';
import { ProductDetailModal } from './ProductDetailModal';
import { ScrollReveal } from './ScrollReveal';

interface CatalogueViewProps {
  category: ProductCategory;
  title: string;
  subtitle: string;
  subcategories: readonly string[];
}

type SortOption = 'recent' | 'price-asc' | 'price-desc';
type PriceRangeOption = 'all' | 'under-1500' | '1500-3000' | '3000-5000' | 'above-5000';

export function CatalogueView({
  category,
  title,
  subtitle,
  subcategories,
}: CatalogueViewProps) {
  const { isAdmin } = useStore();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [usingSamples, setUsingSamples] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [activeSubcategory, setActiveSubcategory] = useState<string>('All');
  const [priceRange, setPriceRange] = useState<PriceRangeOption>('all');
  const [sortBy, setSortBy] = useState<SortOption>('recent');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    const unsubscribe = subscribePublicProducts(
      category,
      (items) => {
        if (items.length > 0) {
          setProducts(items);
          setUsingSamples(false);
        } else {
          setProducts(PREVIEW_SAMPLE_PRODUCTS.filter((p) => p.category === category));
          setUsingSamples(true);
        }
        setLoading(false);
      },
      (err) => {
        console.error(err);
        setError('Unable to load live catalogue right now. Please try again shortly.');
        setProducts(PREVIEW_SAMPLE_PRODUCTS.filter((p) => p.category === category));
        setUsingSamples(true);
        setLoading(false);
      }
    );
    return unsubscribe;
  }, [category]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((item) => {
      if (activeSubcategory !== 'All' && item.subcategory !== activeSubcategory) {
        return false;
      }
      if (q && !`${item.name} ${item.subcategory} ${item.description}`.toLowerCase().includes(q)) {
        return false;
      }
      if (priceRange === 'under-1500' && item.price >= 1500) return false;
      if (priceRange === '1500-3000' && (item.price < 1500 || item.price > 3000)) return false;
      if (priceRange === '3000-5000' && (item.price < 3000 || item.price > 5000)) return false;
      if (priceRange === 'above-5000' && item.price <= 5000) return false;
      return true;
    });

    const sorted = [...list];
    if (sortBy === 'price-asc') {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => b.price - a.price);
    } else {
      sorted.sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0));
    }
    return sorted;
  }, [products, activeSubcategory, searchQuery, priceRange, sortBy]);

  const hasFilters =
    searchQuery.trim() !== '' ||
    activeSubcategory !== 'All' ||
    priceRange !== 'all' ||
    sortBy !== 'recent';

  const resetFilters = () => {
    setSearchQuery('');
    setActiveSubcategory('All');
    setPriceRange('all');
    setSortBy('recent');
  };

  return (
    <div>
      {/* Header Band */}
      <section className="bg-[#07172F] text-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <p className="animate-fade-up text-sm font-medium tracking-[0.14em] text-[#E9B936] mb-2">
            Nisa Optics Collection
          </p>
          <h1 className="animate-fade-up-delay-1 font-display text-4xl font-semibold sm:text-5xl text-white">
            {title}
          </h1>
          <p className="animate-fade-up-delay-2 mt-3 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
            {subtitle}
          </p>
        </div>
      </section>

      {!loading && usingSamples && (
        <div className="border-b border-amber-200 bg-amber-50">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-xs text-amber-900 sm:px-6 lg:px-8">
            <span>
              Showing sample preview {category} while our latest frames are being updated.
            </span>
            {isAdmin && (
              <Link to="/admin" className="font-semibold underline underline-offset-2">
                Open Admin Dashboard
              </Link>
            )}
          </div>
        </div>
      )}

      {error && (
        <div className="border-b border-rose-200 bg-rose-50">
          <div className="mx-auto max-w-7xl px-4 py-2.5 text-xs text-rose-800 sm:px-6 lg:px-8">
            {error}
          </div>
        </div>
      )}

      {/* Search & Filters */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col gap-4 border-b border-slate-200 pb-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search ${category} by name...`}
              aria-label={`Search ${category}`}
              className="w-full min-h-[42px] border border-slate-300 bg-white pl-9 pr-4 text-sm text-[#07172F] placeholder:text-slate-400 focus:border-[#07172F] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center gap-2 text-sm font-medium text-slate-500">
              <SlidersHorizontal className="h-4 w-4" />
              <span>Filter:</span>
            </div>

            <select
              value={priceRange}
              onChange={(e) => setPriceRange(e.target.value as PriceRangeOption)}
              aria-label="Filter by price range"
              className="min-h-[42px] border border-slate-300 bg-white px-3 text-sm text-[#07172F] focus:border-[#07172F] focus:outline-none"
            >
              <option value="all">All Prices</option>
              <option value="under-1500">Under ₹1,500</option>
              <option value="1500-3000">₹1,500 – ₹3,000</option>
              <option value="3000-5000">₹3,000 – ₹5,000</option>
              <option value="above-5000">Above ₹5,000</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sort products"
              className="min-h-[42px] border border-slate-300 bg-white px-3 text-sm text-[#07172F] focus:border-[#07172F] focus:outline-none"
            >
              <option value="recent">Recently Added</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>

            {hasFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex min-h-[42px] items-center gap-1 px-3 text-xs font-semibold text-slate-600 hover:text-[#07172F] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        {/* Category Filter Buttons */}
        <div
          role="tablist"
          aria-label="Filter by subcategory"
          className="mb-8 flex flex-wrap items-center gap-2"
        >
          {['All', ...subcategories].map((sub) => {
            const active = activeSubcategory === sub;
            return (
              <button
                key={sub}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveSubcategory(sub)}
                className={`min-h-[40px] px-4 py-2 text-sm font-semibold transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#07172F] text-white shadow-sm'
                    : 'bg-[#F3F4F6] text-slate-700 hover:bg-slate-200 hover:text-[#07172F]'
                }`}
              >
                {sub}
              </button>
            );
          })}
        </div>

        <p className="mb-6 text-sm text-slate-500 tabular-nums">
          {loading
            ? 'Loading collection...'
            : `${filteredProducts.length} ${filteredProducts.length === 1 ? 'frame' : 'frames'} found`}
        </p>

        {/* Product Grid */}
        {loading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="h-96 animate-pulse bg-[#F3F4F6]" />
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="border border-slate-200 bg-[#F3F4F6]/60 px-6 py-16 text-center">
            <h2 className="font-display text-2xl font-semibold text-[#07172F]">
              No matching eyewear found
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Try clearing your search or choosing a different category or price range.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-6 min-h-[42px] bg-[#07172F] px-6 py-2 text-sm font-semibold text-white hover:bg-[#0E2547] transition-colors cursor-pointer"
            >
              Show All {title}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProducts.map((product, idx) => (
              <ScrollReveal key={product.id} delayMs={Math.min(idx * 70, 350)} className="h-full">
                <ProductCard
                  product={product}
                  onViewDetails={setSelectedProduct}
                />
              </ScrollReveal>
            ))}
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
