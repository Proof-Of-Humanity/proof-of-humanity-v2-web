"use client";

import { useQuery } from "@tanstack/react-query";
import Identicon from "components/Identicon";
import CheckedImage from "components/CheckedImage";
import { PhotoNotPreviewedLabel } from "components/PhotoNotPreviewed";
import { getRegistrationPhoto } from "data/evidence";
import { toGatewayUrl } from "utils/imageGuard";
import { photoRef, safeIpfsUrl } from "utils/ipfs";

interface ReferralAvatarProps {
  address: `0x${string}`;
  /** Registration evidence URI; the photo is resolved here, per avatar, so a
   *  slow IPFS gateway only delays this image and never the surrounding list. */
  evidenceUri?: string | null;
  alt: string;
  diameter: number;
  className: string;
}

const ReferralAvatar: React.FC<ReferralAvatarProps> = ({
  address,
  evidenceUri,
  alt,
  diameter,
  className,
}) => {
  const { data: photo } = useQuery({
    queryKey: ["registrationPhoto", evidenceUri],
    queryFn: () => getRegistrationPhoto(evidenceUri!),
    enabled: !!evidenceUri,
  });
  const photoUrl = toGatewayUrl(safeIpfsUrl(photo));
  const notPreviewed = (
    <PhotoNotPreviewedLabel
      className={`${className} p-1 text-[10px] leading-tight`}
      compact={diameter <= 32}
    />
  );

  if (!photoUrl)
    return photoRef(photo) ? (
      notPreviewed
    ) : (
      <Identicon address={address} diameter={diameter} />
    );
  return (
    <CheckedImage
      alt={alt}
      url={photoUrl}
      className={className}
      errorFallback={notPreviewed}
    />
  );
};

export default ReferralAvatar;
