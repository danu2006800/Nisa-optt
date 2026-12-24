import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
} from 'react';
import { AlertCircle, Camera, ImagePlus, Upload, X } from 'lucide-react';
import {
  createProduct,
  normalizeImageUrl,
  updateProduct,
  uploadImageWithProgress,
  validateImageFile,
  validateImageUrl,
} from '../../lib/services';
import {
  SPECTACLES_SUBCATEGORIES,
  SUNGLASSES_SUBCATEGORIES,
  type Product,
  type ProductCategory,
} from '../../lib/types';

interface AdminProductModalProps {
  open: boolean;
  editingProduct: Product | null;
  onClose: () => void;
  onSaved: (message: string) => void;
}

export function AdminProductModal({
  open,
  editingProduct,
  onClose,
  onSaved,
}: AdminProductModalProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const urlInputRef = useRef<HTMLInputElement | null>(null);

  const [name, setName] = useState('');
  const [category, setCategory] = useState<ProductCategory>('spectacles');
  const [subcategory, setSubcategory] = useState<string>(SPECTACLES_SUBCATEGORIES[0]);
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [available, setAvailable] = useState(true);
  const [existingImageUrl, setExistingImageUrl] = useState('');
  const [existingStoragePath, setExistingStoragePath] = useState<string | undefined>(undefined);
  const [manualImageUrl, setManualImageUrl] = useState('');

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showUrlFallback, setShowUrlFallback] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [previewFailed, setPreviewFailed] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setShowUrlFallback(false);
    setIsDragging(false);
    setPreviewFailed(false);
    setSelectedFile(null);
    setPreviewUrl(null);
    setUploadProgress(null);

    if (editingProduct) {
      setName(editingProduct.name);
      setCategory(editingProduct.category);
      setSubcategory(editingProduct.subcategory);
      setPrice(String(editingProduct.price));
      setDescription(editingProduct.description);
      setAvailable(editingProduct.available);
      setExistingImageUrl(editingProduct.imageUrl);
      setExistingStoragePath(editingProduct.storagePath);
      setManualImageUrl('');
    } else {
      setName('');
      setCategory('spectacles');
      setSubcategory(SPECTACLES_SUBCATEGORIES[0]);
      setPrice('');
      setDescription('');
      setAvailable(true);
      setExistingImageUrl('');
      setExistingStoragePath(undefined);
      setManualImageUrl('');
    }
  }, [open, editingProduct]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  if (!open) return null;

  const subcategoryOptions =
    category === 'spectacles' ? SPECTACLES_SUBCATEGORIES : SUNGLASSES_SUBCATEGORIES;

  const handleCategoryChange = (nextCategory: ProductCategory) => {
    setCategory(nextCategory);
    const list = nextCategory === 'spectacles' ? SPECTACLES_SUBCATEGORIES : SUNGLASSES_SUBCATEGORIES;
    if (!(list as readonly string[]).includes(subcategory)) {
      setSubcategory(list[0]);
    }
  };

  const clearSelectedFile = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(null);
    setPreviewUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (cameraInputRef.current) cameraInputRef.current.value = '';
  };

  const applySelectedFile = (file: File) => {
    setError(null);
    setShowUrlFallback(false);
    setPreviewFailed(false);
    const validationError = validateImageFile(file);
    if (validationError) {
      setError(validationError);
      return;
    }
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setManualImageUrl('');
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    applySelectedFile(file);
    e.target.value = '';
  };

  const handleManualUrlChange = (nextVal: string) => {
    setManualImageUrl(nextVal);
    setPreviewFailed(false);
    if (nextVal.trim() && selectedFile) {
      clearSelectedFile();
    }
    if (error) setError(null);
    setShowUrlFallback(false);
  };

  const handleManualUrlBlur = () => {
    const trimmed = manualImageUrl.trim();
    if (!trimmed) return;
    const normalized = normalizeImageUrl(trimmed);
    if (normalized !== trimmed) {
      setManualImageUrl(normalized);
      setPreviewFailed(false);
    }
  };

  const handleDragEnter = (e: DragEvent<HTMLElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragOver = (e: DragEvent<HTMLElement>) => {
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = 'copy';
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.currentTarget.contains(e.relatedTarget as Node | null)) return;
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent<HTMLElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    setError(null);
    setShowUrlFallback(false);
    setPreviewFailed(false);

    // 1. Dropped local image file from computer/phone
    const droppedFile = e.dataTransfer.files?.[0];
    if (droppedFile) {
      applySelectedFile(droppedFile);
      return;
    }

    // 2. Dropped image dragged from another webpage (extract img src from HTML)
    const htmlData = e.dataTransfer.getData('text/html');
    if (htmlData) {
      const srcMatch = htmlData.match(/<img[^>]+src=["']([^"']+)["']/i);
      if (srcMatch?.[1]) {
        const extracted = normalizeImageUrl(srcMatch[1].replace(/&amp;/g, '&'));
        clearSelectedFile();
        setManualImageUrl(extracted);
        const urlErr = validateImageUrl(extracted);
        if (urlErr) setError(urlErr);
        return;
      }
    }

    // 3. Dropped image link / URL text
    const uriData =
      e.dataTransfer.getData('text/uri-list') || e.dataTransfer.getData('text/plain');
    const firstLine = uriData
      .split(/\r?\n/)
      .map((line) => line.trim())
      .find((line) => line && !line.startsWith('#'));

    if (firstLine) {
      const normalized = normalizeImageUrl(firstLine);
      clearSelectedFile();
      setManualImageUrl(normalized);
      const urlErr = validateImageUrl(normalized);
      if (urlErr) setError(urlErr);
    }
  };

  const handleSwitchToUrlFallback = () => {
    clearSelectedFile();
    setShowUrlFallback(false);
    setError(null);
    setTimeout(() => urlInputRef.current?.focus(), 0);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setShowUrlFallback(false);

    const numericPrice = Number(price);
    if (!Number.isFinite(numericPrice) || numericPrice < 0) {
      setError('Please enter a valid price in Indian Rupees (₹).');
      return;
    }

    const trimmedManualUrl = normalizeImageUrl(manualImageUrl);
    if (trimmedManualUrl) {
      const urlErr = validateImageUrl(trimmedManualUrl);
      if (urlErr) {
        setError(urlErr);
        return;
      }
      if (trimmedManualUrl !== manualImageUrl.trim()) {
        setManualImageUrl(trimmedManualUrl);
      }
    }

    setSaving(true);
    try {
      let imageUrl = trimmedManualUrl || existingImageUrl;
      let storagePath = existingStoragePath;

      if (selectedFile && !trimmedManualUrl) {
        setUploadProgress(0);
        const uploaded = await uploadImageWithProgress(
          selectedFile,
          'products',
          (pct) => setUploadProgress(pct)
        );
        imageUrl = uploaded.downloadUrl;
        storagePath = uploaded.storagePath;
      }

      if (!imageUrl) {
        setError('Please upload a product photograph (JPG, PNG, or WEBP) or enter a valid image URL.');
        setSaving(false);
        setUploadProgress(null);
        return;
      }

      const payload = {
        name: name.trim(),
        category,
        subcategory,
        price: numericPrice,
        description: description.trim(),
        imageUrl,
        storagePath: trimmedManualUrl ? undefined : storagePath,
        available,
        isSample: false,
      };

      if (editingProduct) {
        await updateProduct(editingProduct.id, payload, existingStoragePath);
        onSaved(`Updated "${payload.name}".`);
      } else {
        await createProduct(payload);
        onSaved(`Added "${payload.name}" to the catalogue.`);
      }
      onClose();
    } catch (err) {
      let friendly = 'Failed to save product.';
      let code = '';
      if (err instanceof Error) {
        code = (err as Error & { code?: string }).code || '';
        try {
          const parsed = JSON.parse(err.message);
          friendly = parsed?.error || friendly;
        } catch {
          friendly = err.message;
        }
      }
      setError(friendly);
      if (
        code === 'storage/unknown' ||
        code === 'storage/bucket-not-found' ||
        code === 'storage/object-not-found' ||
        code === 'storage/unauthorized' ||
        code === 'storage/retry-limit-exceeded'
      ) {
        setShowUrlFallback(true);
      }
    } finally {
      setSaving(false);
      setUploadProgress(null);
    }
  };

  const normalizedManualPreview = normalizeImageUrl(manualImageUrl);
  const displayPreview = previewUrl || normalizedManualPreview || existingImageUrl;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#07172F]/70 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-product-modal-title"
      onClick={() => !saving && onClose()}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => e.preventDefault()}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-2xl flex-col bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h2 id="admin-product-modal-title" className="font-display text-xl font-semibold text-[#07172F]">
            {editingProduct ? 'Edit Product' : 'Add New Product'}
          </h2>
          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-8 w-8 items-center justify-center text-slate-500 hover:bg-slate-100 hover:text-[#07172F] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto px-6 py-5 space-y-5">
          {error && (
            <div className="border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800 space-y-2">
              <p>{error}</p>
              {showUrlFallback && (
                <button
                  type="button"
                  onClick={handleSwitchToUrlFallback}
                  className="inline-flex min-h-[30px] items-center bg-[#07172F] px-3 text-[11px] font-semibold text-white hover:bg-[#0E2547] cursor-pointer"
                >
                  Clear file &amp; paste image URL instead
                </button>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="prod-name" className="block text-xs font-semibold text-[#07172F] mb-1.5">
                Product Name *
              </label>
              <input
                id="prod-name"
                type="text"
                required
                minLength={2}
                maxLength={120}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Classic Matte Navy Titanium Frame"
                className="w-full min-h-[42px] border border-slate-300 px-3.5 text-sm text-[#07172F] focus:border-[#07172F] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="prod-cat" className="block text-xs font-semibold text-[#07172F] mb-1.5">
                Category *
              </label>
              <select
                id="prod-cat"
                value={category}
                onChange={(e) => handleCategoryChange(e.target.value as ProductCategory)}
                className="w-full min-h-[42px] border border-slate-300 bg-white px-3 text-sm text-[#07172F] focus:border-[#07172F] focus:outline-none"
              >
                <option value="spectacles">Spectacles</option>
                <option value="sunglasses">Sunglasses</option>
              </select>
            </div>

            <div>
              <label htmlFor="prod-subcat" className="block text-xs font-semibold text-[#07172F] mb-1.5">
                Subcategory *
              </label>
              <select
                id="prod-subcat"
                value={subcategory}
                onChange={(e) => setSubcategory(e.target.value)}
                className="w-full min-h-[42px] border border-slate-300 bg-white px-3 text-sm text-[#07172F] focus:border-[#07172F] focus:outline-none"
              >
                {subcategoryOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="prod-price" className="block text-xs font-semibold text-[#07172F] mb-1.5">
                Price (₹ INR) *
              </label>
              <input
                id="prod-price"
                type="number"
                required
                min={0}
                max={1000000}
                step={1}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="2490"
                className="w-full min-h-[42px] border border-slate-300 px-3.5 text-sm text-[#07172F] tabular-nums focus:border-[#07172F] focus:outline-none"
              />
            </div>

            <div className="flex items-end pb-1.5">
              <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-[#07172F]">
                <input
                  type="checkbox"
                  checked={available}
                  onChange={(e) => setAvailable(e.target.checked)}
                  className="h-4 w-4 accent-[#07172F]"
                />
                <span className="font-medium">Available on public website</span>
              </label>
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="prod-desc" className="block text-xs font-semibold text-[#07172F] mb-1.5">
                Product Description
              </label>
              <textarea
                id="prod-desc"
                rows={3}
                maxLength={1500}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe frame material, shape, lens suitability, and fit..."
                className="w-full border border-slate-300 p-3 text-sm text-[#07172F] focus:border-[#07172F] focus:outline-none"
              />
            </div>
          </div>

          {/* Product Photograph Upload */}
          <div className="border-t border-slate-200 pt-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-semibold text-[#07172F]">
                Product Photograph (JPG, JPEG, PNG, WEBP — max 5 MB) *
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => cameraInputRef.current?.click()}
                  className="inline-flex min-h-[34px] items-center gap-1.5 bg-[#07172F] px-3 text-xs font-semibold text-white hover:bg-[#0E2547] cursor-pointer"
                >
                  <Camera className="h-3.5 w-3.5 text-[#E9B936]" />
                  <span>Take Photo</span>
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex min-h-[34px] items-center gap-1.5 border border-[#07172F] px-3 text-xs font-semibold text-[#07172F] hover:bg-slate-50 cursor-pointer"
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>{selectedFile ? 'Change File' : 'Upload File'}</span>
                </button>
              </div>
            </div>

            <input
              ref={cameraInputRef}
              type="file"
              accept="image/jpeg,image/jpg,image/png,image/webp"
              capture="environment"
              onChange={handleFileChange}
              className="hidden"
            />
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/jpg,image/png,image/webp"
              onChange={handleFileChange}
              className="hidden"
            />

            <div
              className="grid grid-cols-1 gap-4 sm:grid-cols-5 items-center"
              onDragEnter={handleDragEnter}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                aria-label="Drop or select product photograph"
                className={`sm:col-span-2 aspect-[4/3] w-full overflow-hidden border-2 border-dashed flex items-center justify-center transition-colors cursor-pointer ${
                  isDragging
                    ? 'border-[#E9B936] bg-[#E9B936]/10'
                    : previewFailed
                      ? 'border-rose-300 bg-rose-50'
                      : 'border-slate-300 bg-[#F3F4F6] hover:border-[#07172F]'
                }`}
              >
                {isDragging ? (
                  <div className="flex flex-col items-center gap-1.5 text-[#07172F] p-4 text-center">
                    <ImagePlus className="h-7 w-7 text-[#E9B936]" strokeWidth={1.75} />
                    <span className="text-xs font-semibold">Drop photo or image link</span>
                  </div>
                ) : displayPreview && !previewFailed ? (
                  <img
                    src={displayPreview}
                    alt="Product preview"
                    referrerPolicy="no-referrer"
                    onLoad={() => setPreviewFailed(false)}
                    onError={() => setPreviewFailed(true)}
                    className="h-full w-full object-cover"
                  />
                ) : previewFailed ? (
                  <div className="flex flex-col items-center gap-1.5 text-rose-700 p-3 text-center">
                    <AlertCircle className="h-6 w-6" strokeWidth={1.75} />
                    <span className="text-[11px] font-semibold">Image could not load</span>
                    <span className="text-[10px] leading-snug text-rose-600">
                      Use a direct image address (not a webpage link)
                    </span>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-1.5 text-slate-400 p-4 text-center">
                    <ImagePlus className="h-7 w-7" strokeWidth={1.5} />
                    <span className="text-xs font-medium">Tap or drag image here</span>
                  </div>
                )}
              </button>

              <div className="sm:col-span-3 space-y-2.5">
                {selectedFile && (
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-700">
                    <p className="truncate">
                      Selected: <span className="font-medium">{selectedFile.name}</span>{' '}
                      ({(selectedFile.size / 1024).toFixed(0)} KB)
                    </p>
                    <button
                      type="button"
                      onClick={clearSelectedFile}
                      className="shrink-0 text-[11px] font-semibold text-rose-700 hover:underline cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                )}

                {uploadProgress !== null && (
                  <div className="space-y-1">
                    <div className="h-2 w-full bg-slate-200 overflow-hidden">
                      <div
                        className="h-full bg-[#E9B936] transition-all duration-150"
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                    <p className="text-xs text-slate-600 tabular-nums">
                      Uploading photograph: {uploadProgress}%
                    </p>
                  </div>
                )}

                <div>
                  <label htmlFor="prod-img-url" className="block text-[11px] font-medium text-slate-500 mb-1">
                    Or paste hosted image URL (free alternative — ImgBB, Cloudinary, etc.)
                  </label>
                  <input
                    ref={urlInputRef}
                    id="prod-img-url"
                    type="text"
                    maxLength={2000}
                    value={manualImageUrl}
                    onChange={(e) => handleManualUrlChange(e.target.value)}
                    onBlur={handleManualUrlBlur}
                    placeholder="https://... (direct image URL, Google Drive, or drag & drop)"
                    className="w-full min-h-[38px] border border-slate-300 px-3 text-xs text-[#07172F] focus:border-[#07172F] focus:outline-none"
                  />
                  {previewFailed && manualImageUrl.trim() && (
                    <p className="mt-1 text-[11px] text-rose-700 leading-snug">
                      Could not load this URL as an image. Right-click the image on ImgBB, Cloudinary, or Google and choose <strong>Copy image address</strong>.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4">
            <button
              type="button"
              disabled={saving}
              onClick={onClose}
              className="min-h-[42px] border border-slate-300 px-5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="min-h-[42px] bg-[#07172F] px-6 py-2 text-xs font-semibold text-white hover:bg-[#0E2547] disabled:opacity-60 cursor-pointer"
            >
              {saving
                ? uploadProgress !== null
                  ? `Uploading (${uploadProgress}%)...`
                  : 'Saving...'
                : editingProduct
                  ? 'Save Changes'
                  : 'Publish Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
