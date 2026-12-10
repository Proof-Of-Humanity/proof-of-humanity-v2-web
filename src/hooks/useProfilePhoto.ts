import useIPFS from "hooks/useIPFS";
import type { EvidenceFile, RegistrationFile } from "types/docs";
import { photoRef } from "utils/ipfs";

/** The stored photo reference of a registration, unvalidated. */
const useProfilePhoto = (evidenceUri?: string) => {
  const [evidence] = useIPFS<EvidenceFile>(evidenceUri);
  const [registration] = useIPFS<RegistrationFile>(evidence?.fileURI);
  return photoRef(registration?.photo);
};

export default useProfilePhoto;
