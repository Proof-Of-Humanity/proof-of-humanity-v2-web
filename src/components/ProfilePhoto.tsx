"use client";

import { useCheckedImage } from "hooks/useCheckedImage";
import { useState } from "react";
import { toGatewayUrl } from "utils/imageGuard";
import { photoRef, safeIpfsUrl } from "utils/ipfs";
import LoadableImage from "./LoadableImage";
import MediaFallback from "./MediaFallback";
import { PhotoNotPreviewedCard } from "./PhotoNotPreviewed";
import Previewed from "./Previewed";

interface ProfilePhotoProps {
  /** The stored photo reference; an empty value renders nothing. */
  value?: unknown;
  alt: string;
  className: string;
  /** Classes for the not-previewed card; defaults to `className`. */
  cardClassName?: string;
  /** Opens a full-size preview on click. */
  previewable?: boolean;
}

/** A registration photo in a detail view: the checked image, or a card linking to it when the check fails. */
export default function ProfilePhoto({
  value,
  alt,
  className,
  cardClassName = className,
  previewable = false,
}: ProfilePhotoProps) {
  const raw = photoRef(value);
  const gatewayUrl = toGatewayUrl(safeIpfsUrl(raw));
  const image = useCheckedImage(gatewayUrl);
  const [brokenSrc, setBrokenSrc] = useState<string | null>(null);

  if (!raw) return null;
  const card = <PhotoNotPreviewedCard value={raw} className={cardClassName} />;
  if (!gatewayUrl) return card;
  if (image.status === "loading")
    return <MediaFallback ref={image.ref} className={className} />;
  if (image.status === "failed" || image.src === brokenSrc) return card;

  const src = image.src;
  const photo = (
    <LoadableImage
      alt={alt}
      className={className}
      errorFallback={card}
      onError={() => setBrokenSrc(src)}
      src={src}
    />
  );
  if (!previewable) return photo;
  return (
    <Previewed
      kind="image"
      uri={gatewayUrl}
      trigger={photo}
      fallback={
        <PhotoNotPreviewedCard
          value={raw}
          className="h-64 w-64 rounded-2xl text-sm"
        />
      }
    />
  );
}
