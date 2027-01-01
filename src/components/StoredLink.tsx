import ExternalLink from "components/ExternalLink";
import UnverifiedLink from "components/UnverifiedLink";
import type { ReactNode } from "react";
import { toGatewayUrl } from "utils/imageGuard";

interface StoredLinkProps {
  value?: string | null;
  className?: string;
  children: ReactNode;
}

/** Links a stored IPFS reference on the gateway; any other value renders through `UnverifiedLink`. */
const StoredLink: React.FC<StoredLinkProps> = ({
  value,
  className,
  children,
}) => {
  const url = toGatewayUrl(value);
  if (url)
    return (
      <ExternalLink className={className} href={url}>
        {children}
      </ExternalLink>
    );
  return (
    <UnverifiedLink className={className} value={value}>
      {children}
    </UnverifiedLink>
  );
};

export default StoredLink;
