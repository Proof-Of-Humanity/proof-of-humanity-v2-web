"use client";

import { useState, type ReactNode } from "react";
import { twMerge } from "tailwind-merge";
import { getSafeNavigationUrl, openExternalUrl } from "utils/externalLink";

const PREVIEW_CHARS = 120;
const EXPANDED_CHARS = 10_000;

const clip = (text: string, max: number) =>
  text.length > max ? `${text.slice(0, max)}…` : text;

const controlClassName =
  "text-orange cursor-pointer rounded-sm underline underline-offset-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-peach";

interface UnverifiedLinkProps {
  /** A stored reference that `toGatewayUrl` did not accept. */
  value?: unknown;
  children?: ReactNode;
  className?: string;
}

/** A stored link not on the IPFS gateway: https opens through a confirm dialog, anything else is clipped text. */
const UnverifiedLink: React.FC<UnverifiedLinkProps> = ({
  value,
  children,
  className,
}) => {
  const [expandedValue, setExpandedValue] = useState<unknown>(null);
  if (typeof value !== "string" || !/\S/.test(value)) return null;

  const safeUrl = getSafeNavigationUrl(value);
  if (!safeUrl) {
    const isExpanded = expandedValue === value;
    return (
      <span
        className={twMerge(
          className,
          "text-secondaryText select-text break-all",
        )}
      >
        {children}{" "}
        <span>{`(Link could not be verified: ${clip(value, isExpanded ? EXPANDED_CHARS : PREVIEW_CHARS)})`}</span>{" "}
        {!isExpanded && value.length > PREVIEW_CHARS ? (
          <>
            <button
              type="button"
              className={controlClassName}
              onClick={() => setExpandedValue(value)}
            >
              Show full link
            </button>{" "}
          </>
        ) : null}
        <button
          type="button"
          className={controlClassName}
          onClick={() => navigator.clipboard?.writeText(value).catch(() => {})}
        >
          Copy link
        </button>
      </span>
    );
  }

  return (
    <button
      type="button"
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
