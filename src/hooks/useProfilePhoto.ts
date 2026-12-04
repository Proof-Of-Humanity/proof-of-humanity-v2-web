import useIPFS from "hooks/useIPFS";
import type { EvidenceFile, RegistrationFile } from "types/docs";
import { toGatewayUrl } from "utils/imageGuard";
import { safeIpfsUrl } from "utils/ipfs";

const useProfilePhoto = (evidenceUri?: string) => {
  const [evidence] = useIPFS<EvidenceFile>(evidenceUri);
  const [registration] = useIPFS<RegistrationFile>(evidence?.fileURI);
  return toGatewayUrl(safeIpfsUrl(registration?.photo));
};

export default useProfilePhoto;
