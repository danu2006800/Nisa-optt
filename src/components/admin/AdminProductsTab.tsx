import { useMemo, useState } from 'react';
import { Pencil, Plus, Search, Trash2, Database } from 'lucide-react';
import { formatINR } from '../../lib/storeData';
import type { Product, ProductCategory } from '../../lib/types';
import { ProductImage } from '../ProductImage';

interface AdminProductsTabProps {
  products: Product[];
  loading: boolean;
  onAdd: () => void;
  onEdit: (product: Product) => void;
  onToggleAvailability: (product: Product) => Promise<void>;
  onDelete: (product: Product) => Promise<void>;
  onLoadSamples: () => Promise<void>;
}

export function AdminProductsTab({
  products,
  loading,
  onAdd,
  onEdit,
  onToggleAvailability,
  onDelete,
  onLoadSamples,
}: AdminProductsTabProps) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | ProductCategory>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'available' | 'unavailable'>('all');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [loadingSamples, setLoadingSamples] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<Product | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (categoryFilter !== 'all' && p.category !== categoryFilter) return false;
      if (statusFilter === 'available' && !p.available) return false;
      if (statusFilter === 'unavailable' && p.available) return false;
      if (q && !`${p.name} ${p.subcategory} ${p.category}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [products, search, categoryFilter, statusFilter]);

  const handleToggle = async (product: Product) => {
    setBusyId(product.id);
    try {
      await onToggleAvailability(product);
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDelete) return;
    setBusyId(confirmDelete.id);
    try {
      await onDelete(confirmDelete);
      setConfirmDelete(null);
    } finally {
      setBusyId(null);
    }
  };

  const handleLoadSamples = async () => {
    setLoadingSamples(true);
    try {
      await onLoadSamples();
    } finally {
      setLoadingSamples(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[#07172F]">
            Product Catalogue
          </h2>
          <p className="text-sm text-slate-600">
            Add, update, replace photos, and manage visibility for spectacles and sunglasses.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {products.length === 0 && (
            <button
              type="button"
              disabled={loadingSamples}
              onClick={handleLoadSamples}
              className="inline-flex min-h-[42px] items-center gap-2 border border-[#07172F] bg-white px-4 py-2 text-xs font-semibold text-[#07172F] hover:bg-slate-50 disabled:opacity-60 cursor-pointer"
            >
              <Database className="h-4 w-4" />
              <span>{loadingSamples ? 'Loading Samples...' : 'Load 6 Sample Items'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={onAdd}
            className="inline-flex min-h-[42px] items-center gap-2 bg-[#07172F] px-5 py-2 text-xs font-semibold text-white hover:bg-[#0E2547] cursor-pointer"
          >
            <Plus className="h-4 w-4 text-[#E9B936]" />
            <span>Add Product</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            className="w-full min-h-[40px] border border-slate-300 pl-9 pr-3 text-sm text-[#07172F] focus:border-[#07172F] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as 'all' | ProductCategory)}
            aria-label="Filter category"
            className="min-h-[40px] border border-slate-300 bg-white px-3 text-xs font-medium text-[#07172F]"
          >
            <option value="all">All Categories</option>
            <option value="spectacles">Spectacles</option>
            <option value="sunglasses">Sunglasses</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | 'available' | 'unavailable')}
            aria-label="Filter availability"
            className="min-h-[40px] border border-slate-300 bg-white px-3 text-xs font-medium text-[#07172F]"
          >
            <option value="all">All Status</option>
            <option value="available">Available</option>
            <option value="unavailable">Unavailable</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto border border-slate-200 bg-white">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">Loading products...</div>
        ) : filtered.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <p className="font-display text-xl font-semibold text-[#07172F]">
              {products.length === 0 ? 'No products added yet' : 'No matching products'}
            </p>
            <p className="mt-1.5 text-sm text-slate-600">
              {products.length === 0
                ? 'Click Add Product to publish your first real frame, or load 6 clearly labeled sample items to preview.'
                : 'Try adjusting your search or filter selections.'}
            </p>
          </div>
        ) : (
          <table className="w-full min-w-[700px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-[#F3F4F6] text-xs font-semibold text-slate-600">
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3 text-right">Price</th>
                <th className="px-4 py-3">Availability</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((product) => (
                <tr key={product.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="h-12 w-16 shrink-0 overflow-hidden bg-[#F3F4F6]">
                        <ProductImage src={product.imageUrl} alt={product.name} aspectClass="h-12 w-16" />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-[#07172F] max-w-[240px]">
                          {product.name}
                        </p>
                        {product.isSample && (
                          <span className="text-[11px] font-medium text-amber-700">Sample product</span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">
                    <span className="capitalize font-medium text-[#07172F]">{product.category}</span>
                    <span className="mx-1.5 text-slate-400">·</span>
                    <span>{product.subcategory}</span>
                  </td>
                  <td className="px-4 py-3 text-right font-semibold text-[#07172F] tabular-nums">
                    {formatINR(product.price)}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      disabled={busyId === product.id}
                      onClick={() => handleToggle(product)}
                      className={`text-xs font-semibold underline underline-offset-2 cursor-pointer disabled:opacity-50 ${
                        product.available ? 'text-emerald-700' : 'text-slate-500'
                      }`}
                    >
                      {product.available ? 'Available' : 'Unavailable'}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onEdit(product)}
                        aria-label={`Edit ${product.name}`}
                        className="inline-flex h-8 w-8 items-center justify-center border border-slate-200 text-slate-700 hover:border-[#07172F] hover:text-[#07172F] cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={busyId === product.id}
                        onClick={() => setConfirmDelete(product)}
                        aria-label={`Delete ${product.name}`}
                        className="inline-flex h-8 w-8 items-center justify-center border border-slate-200 text-rose-700 hover:border-rose-300 hover:bg-rose-50 cursor-pointer disabled:opacity-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Delete Confirmation Dialog */}
      {confirmDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#07172F]/60 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md bg-white p-6 shadow-xl">
            <h3 className="font-display text-xl font-semibold text-[#07172F]">
              Delete Product?
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Are you sure you want to permanently remove{' '}
              <span className="font-semibold text-[#07172F]">{confirmDelete.name}</span>{' '}
              from the catalogue?
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="min-h-[40px] border border-slate-300 px-4 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busyId === confirmDelete.id}
                onClick={handleConfirmDelete}
                className="min-h-[40px] bg-rose-700 px-5 text-xs font-semibold text-white hover:bg-rose-800 disabled:opacity-60 cursor-pointer"
              >
                {busyId === confirmDelete.id ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
