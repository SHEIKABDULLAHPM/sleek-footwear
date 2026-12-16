import { useState, type ImgHTMLAttributes } from 'react';

interface SmartImgProps extends ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
}

/**
 * Image with a graceful fallback: if the demo asset fails to load, the
 * frame shows a soft striped placeholder instead of a broken icon.
 */
export function SmartImg({ src, alt, className = '', ...rest }: SmartImgProps) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <span
        className={`img-fallback-wrap ${className}`}
        role="img"
        aria-label={alt}
        style={{ display: 'block', width: '100%', height: '100%', minHeight: 120 }}
      />
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      className={className}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      {...rest}
    />
  );
}
