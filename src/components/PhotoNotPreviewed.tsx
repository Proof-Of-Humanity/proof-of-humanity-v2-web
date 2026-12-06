"use client";

import { twMerge } from "tailwind-merge";
import { getSafeNavigationUrl, openExternalUrl } from "utils/externalLink";
import { toGatewayUrl } from "utils/imageGuard";
import { safeIpfsUrl } from "utils/ipfs";
import MediaFallback from "./MediaFallback";

// A stored value can be megabytes long (a crafted data: URI).
const MAX_SHOWN_CHARS = 120;

const OPEN_PROFILE_HINT = "Photo not previewed, open the profile to view it";

const linkClassName =
  "text-orange cursor-pointer rounded-sm underline underline-offset-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-peach";

const ImageIcon = () => (
  <svg
    aria-hidden
    className="h-5 w-5 shrink-0"
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth={2}
    viewBox="0 0 24 24"
  >
    <rect x="3" y="3" width="18" height="18" rx="2" />
    <circle cx="9" cy="9" r="2" />
    <path d="m21 15-5-5L5 21" />
  </svg>
);

const ImageOffIcon = () => (
  <svg
    aria-hidden
    className="h-4 w-4 shrink-0"
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth={2}
    viewBox="0 0 24 24"
  >
    <path d="M2 2l20 20" />
    <path d="M10.4 3H19a2 2 0 0 1 2 2v8.6" />
    <path d="M21 21H5a2 2 0 0 1-2-2V5" />
    <path d="m14 14-3-3-6 6" />
  </svg>
);

/** Gateway refs open in a plain new tab, other https hosts after a confirm, anything else stays text. */
const OpenPhoto = ({ value }: { value: string }) => {
  const gatewayUrl = toGatewayUrl(safeIpfsUrl(value));
  if (gatewayUrl)
    return (
      <a
        className={linkClassName}
        href={gatewayUrl}
        rel="noopener noreferrer"
        target="_blank"
      >
        Open in a new tab
      </a>
    );
  const externalUrl = getSafeNavigationUrl(value);
  if (externalUrl)
    return (
      <button
        className={linkClassName}
        title={new URL(externalUrl).host}
        type="button"
        onClick={() => openExternalUrl(externalUrl)}
      >
        Open in a new tab
      </button>
    );
  return (
    <span className="max-h-12 select-all overflow-auto break-all">
      {value.length > MAX_SHOWN_CHARS
        ? `${value.slice(0, MAX_SHOWN_CHARS)}…`
        : value}
    </span>
  );
};

/** Takes the place of a registration photo the check refused, with a way to open it. */
export function PhotoNotPreviewedCard({
  value,
  className,
}: {
  value: string;
  className?: string;
}) {
  return (
    <div
      className={twMerge(
        "border-stroke bg-grey text-secondaryText flex flex-col items-center justify-center gap-1 overflow-hidden border p-2 text-center text-xs",
        className,
      )}
    >
      <ImageIcon />
      <div className="flex min-w-0 flex-col items-center gap-0.5">
        <span>Photo not previewed here</span>
        <OpenPhoto value={value} />
      </div>
    </div>
  );
}

/** For slots inside a link or too small for the card; `compact` is for slots under about 32px. */
export function PhotoNotPreviewedLabel({
  className,
  compact = false,
}: {
  className?: string;
  compact?: boolean;
}) {
  if (compact)
    return (
      <span
        aria-label={OPEN_PROFILE_HINT}
        className={twMerge(
          "bg-grey text-secondaryText inline-flex shrink-0 items-center justify-center",
          className,
        )}
        role="img"
        title={OPEN_PROFILE_HINT}
      >
        <ImageOffIcon />
      </span>
    );
  return (
    <MediaFallback error label="Photo not previewed" className={className} />
  );
}
