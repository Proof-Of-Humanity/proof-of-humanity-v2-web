"use client";

/* eslint-disable @next/next/no-img-element */
import { useCheckedImage } from "hooks/useCheckedImage";
import { useEffect, useState } from "react";
import { getSafeNavigationUrl, openExternalUrl } from "utils/externalLink";
import { toGatewayUrl } from "utils/imageGuard";

const placeholderClass =
  "border-stroke text-secondaryText inline-flex flex-wrap items-center gap-2 break-all rounded border border-dashed px-3 py-2";

interface MarkdownImageProps {
  src?: string;
  alt?: string;
  title?: string;
  node?: unknown;
}

/** Shows markdown images after a size check. A failed image becomes a placeholder with a link. */
const MarkdownImage = ({ src, alt, title }: MarkdownImageProps) => {
  const gatewayUrl = toGatewayUrl(src);
  const externalUrl =
    !gatewayUrl && src ? getSafeNavigationUrl(src) : undefined;
  const image = useCheckedImage(gatewayUrl ?? externalUrl ?? null);
  const [broken, setBroken] = useState(false);
  useEffect(() => setBroken(false), [src]);

  if (image.status === "ready" && !broken)
    return (
      <img
        ref={image.ref}
        src={image.src}
        alt={alt ?? ""}
        title={title}
        className="max-w-full"
        onError={() => setBroken(true)}
      />
    );

  if (gatewayUrl) {
    if (image.status === "loading")
      return (
        <span ref={image.ref} role="status" className={placeholderClass}>
          {alt}
        </span>
      );
    return (
      <span ref={image.ref} className={placeholderClass}>
        Image could not be shown{" "}
        <a
          className="text-orange"
          href={gatewayUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          {alt || gatewayUrl}
        </a>
      </span>
    );
  }

  if (externalUrl) {
    return (
      <span ref={image.ref} className={placeholderClass}>
        {alt}
        <button
          type="button"
          title={externalUrl}
          className="text-orange cursor-pointer rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-peach"
          onClick={() => openExternalUrl(externalUrl)}
        >
          Image from {new URL(externalUrl).host}
        </button>
      </span>
    );
  }

  return alt ? <span className={placeholderClass}>{alt}</span> : null;
};

export default MarkdownImage;
