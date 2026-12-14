"use client";

import { useCheckedImage } from "hooks/useCheckedImage";
import type { ReactNode } from "react";
import LoadableImage from "./LoadableImage";
import MediaFallback from "./MediaFallback";

interface CheckedImageProps {
  /** An https URL; anything else shows the fallback. */
  url: string | null;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  errorFallback?: ReactNode;
}

/** Shows `url` only after `loadCheckedImage` accepts it; a failed check or decode shows the fallback. */
export default function CheckedImage({
  url,
  alt,
  className,
  fallbackLabel = "Image unavailable",
  errorFallback,
}: CheckedImageProps) {
  const image = useCheckedImage(url);

  if (image.status === "ready")
    return (
      <LoadableImage
        alt={alt}
        className={className}
        errorFallback={errorFallback}
        fallbackLabel={fallbackLabel}
        src={image.src}
      />
    );
  if (image.status === "failed")
    return (
      errorFallback ?? (
        <MediaFallback error label={fallbackLabel} className={className} />
      )
    );
  return <MediaFallback ref={image.ref} className={className} />;
}
