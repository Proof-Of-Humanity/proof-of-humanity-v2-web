"use client";

import ExternalLink from "components/ExternalLink";
import ExternalLinkIcon from "components/ExternalLinkIcon";
import UnverifiedLink from "components/UnverifiedLink";
import { toGatewayUrl } from "utils/imageGuard";

interface AttachmentProps {
  uri: string;
}

const Attachment: React.FC<AttachmentProps> = ({ uri }) => {
  if (!uri) return null;

  const url = toGatewayUrl(uri);
  if (!url)
    return (
      <UnverifiedLink
        className="text-orange inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold hover:opacity-80"
        value={uri}
      >
        Attachment
      </UnverifiedLink>
    );

  return (
    <ExternalLink
      className="text-orange group/external-link inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold hover:opacity-80"
      href={`/attachment?url=${encodeURIComponent(url)}`}
      aria-label="View attachment (opens in a new tab)"
    >
      View Attachment
      <ExternalLinkIcon />
    </ExternalLink>
  );
};

export default Attachment;
