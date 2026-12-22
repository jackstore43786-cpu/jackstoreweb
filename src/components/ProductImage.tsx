import { useState } from 'react';

interface ProductImageProps {
  src: string;
  alt: string;
  className?: string;
}

/** Shows the real photo, or the product name when there is no photo yet. */
export function ProductImage({ src, alt, className = '' }: ProductImageProps) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex items-center justify-center overflow-hidden bg-surface-2 p-2 ${className}`}
      >
        <span className="line-clamp-3 max-w-[16ch] text-center font-display text-[clamp(0.75rem,2.2vw,1.5rem)] font-semibold leading-tight text-muted">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      onLoad={() => setLoaded(true)}
      ref={(img) => {
        if (img?.complete) setLoaded(true);
      }}
      data-loaded={loaded}
      className={`fade-img ${className}`}
    />
  );
}
