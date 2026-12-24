import { useEffect, useState } from 'react';
import { Glasses } from 'lucide-react';

interface ProductImageProps {
  src?: string;
  alt: string;
  className?: string;
  aspectClass?: string;
}

export function ProductImage({
  src,
  alt,
  className = '',
  aspectClass = 'aspect-[4/3]',
}: ProductImageProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const showImage = Boolean(src && !failed);

  return (
    <div
      className={`relative w-full overflow-hidden bg-[#F3F4F6] ${aspectClass} ${className}`}
    >
      {showImage ? (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover object-center transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#F3F4F6] to-slate-200 px-4 text-center">
          <Glasses className="mb-2 h-8 w-8 text-[#07172F]/35" strokeWidth={1.5} />
          <span className="max-w-[180px] truncate text-xs font-medium text-[#07172F]/55">
            {alt}
          </span>
        </div>
      )}
    </div>
  );
}
