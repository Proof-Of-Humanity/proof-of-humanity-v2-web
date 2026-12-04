"use client";

import CheckedImage from "components/CheckedImage";
import ErrorBoundary from "components/ErrorBoundary";
import { useSuspenseIPFS } from "hooks/useIPFS";
import { Suspense } from "react";
import { EvidenceFile, RegistrationFile } from "types/docs";
import { shortenAddress } from "utils/address";
import { toGatewayUrl } from "utils/imageGuard";
import { safeIpfsUrl } from "utils/ipfs";
import { getDisplayName } from "utils/name";
import { Address } from "viem";

export interface ProfileTimelineHeaderProps {
  claimer: {
    name?: string | null;
  };
  evidence: { uri: string }[];
  requester: Address;
}

function HeaderContent({
  claimer,
  evidence,
  requester,
}: ProfileTimelineHeaderProps) {
  const [evidenceURI] = useSuspenseIPFS<EvidenceFile>(evidence.at(-1)?.uri);
  const [data] = useSuspenseIPFS<RegistrationFile>(evidenceURI?.fileURI);

  const name = getDisplayName(data, claimer.name);
  const photoUrl = toGatewayUrl(safeIpfsUrl(data?.photo));
  const placeholder = (
    <div className="-ml-1 h-12 w-12 shrink-0 rounded-full bg-slate-200" />
  );

  return (
    <div className="mb-6 flex items-center gap-3">
      {photoUrl ? (
        <CheckedImage
          alt="Profile photo"
          className="-ml-1 h-12 w-12 shrink-0 rounded-full object-cover"
          url={photoUrl}
          errorFallback={placeholder}
        />
      ) : (
        placeholder
      )}
      <div className="min-w-0">
        <div className="text-primaryText flex items-center gap-2 text-sm font-medium">
          <span className="truncate">{name || "Unknown"}</span>
          <span className="text-secondaryText text-xs">
            {shortenAddress(requester)}
          </span>
        </div>
      </div>
    </div>
  );
}

const HeaderFallback = ({
  claimer,
  requester,
}: Pick<ProfileTimelineHeaderProps, "claimer" | "requester">) => (
  <div className="mb-6 flex items-center gap-3">
    <div className="h-10 w-10 shrink-0 rounded-full bg-slate-200" />
    <div className="min-w-0">
      <div className="text-primaryText flex items-center gap-2 text-sm font-medium">
        <span className="truncate">{claimer.name || "Unknown"}</span>
        <span className="text-secondaryText text-xs">
          {shortenAddress(requester)}
        </span>
      </div>
    </div>
  </div>
);

export default function ProfileTimelineHeader(
  props: ProfileTimelineHeaderProps,
) {
  return (
    <ErrorBoundary
      fallback={
        <HeaderFallback claimer={props.claimer} requester={props.requester} />
      }
      resetSwitch={props.evidence.at(0)?.uri}
    >
      <Suspense
        fallback={
          <HeaderFallback claimer={props.claimer} requester={props.requester} />
        }
      >
        <HeaderContent {...props} />
      </Suspense>
    </ErrorBoundary>
  );
}
