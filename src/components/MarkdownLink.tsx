"use client";

import type { AnchorHTMLAttributes } from "react";
import { toGatewayUrl } from "utils/imageGuard";
import UnverifiedLink from "./UnverifiedLink";

type MarkdownLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  node?: unknown;
};

/** Gateway links open directly; any other href goes through `UnverifiedLink`; an empty href keeps its text. */
const MarkdownLink = ({ href, children, className }: MarkdownLinkProps) => {
  if (typeof href !== "string" || !href.trim())
    return <span className={className}>{children}</span>;
  const gatewayUrl = toGatewayUrl(href);
  if (gatewayUrl)
    return (
      <a
        className={className}
        href={gatewayUrl}
        rel="noopener noreferrer"
        target="_blank"
      >
        {children}
      </a>
    );
  return (
    <UnverifiedLink className={className} value={href}>
      {children}
    </UnverifiedLink>
  );
};

export default MarkdownLink;
