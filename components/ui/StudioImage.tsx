'use client';

import Image, { type ImageProps } from 'next/image';
import { useState } from 'react';

// Keep next/image's sizing, preload and lazy loading. The placeholder is the
// image background so cached images can paint even before hydration.
export default function StudioImage({ src, alt, onLoad, onError, ...props }: ImageProps) {
  const [settled, setSettled] = useState<ImageProps['src']>();
  return (
    <Image
      {...props}
      src={src}
      alt={alt}
      data-pending={settled !== src || undefined}
      onLoad={event => {
        setSettled(src);
        onLoad?.(event);
      }}
      onError={event => {
        setSettled(src);
        onError?.(event);
      }}
    />
  );
}
