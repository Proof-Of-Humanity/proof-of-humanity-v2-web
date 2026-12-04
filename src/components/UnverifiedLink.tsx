"use client";

import type { ReactNode } from "react";
import { twMerge } from "tailwind-merge";
import { getSafeNavigationUrl, openExternalUrl } from "utils/externalLink";

interface UnverifiedLinkProps {
  /** A stored reference that `toGatewayUrl` did not accept. */
  value?: string | null;
  children: ReactNode;
  className?: string;
}

/** A stored link not on the IPFS gateway: https opens through a confirm dialog, anything else is text. */
const UnverifiedLink: React.FC<UnverifiedLinkProps> = ({
  value,
  children,
  className,
}) => {
  const raw = value?.trim();
  if (!raw) return null;

  const safeUrl = getSafeNavigationUrl(raw);
  if (!safeUrl) {
    return (
      <span
        className={twMerge(
          className,
          "text-secondaryText select-text break-all",
        )}
      >
        {children} <span>{`(Link could not be verified: ${raw})`}</span>
      </span>
    );
  }

  return (
    <button
      type="button"
      title={safeUrl}
      className={twMerge(
        "cursor-pointer rounded-sm text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-peach",
        className,
      )}
      onClick={() => openExternalUrl(safeUrl)}
    >
      {children}
    </button>
  );
};

export default UnverifiedLink;
