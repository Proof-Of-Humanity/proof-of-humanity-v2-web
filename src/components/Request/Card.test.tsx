import { render, screen } from "@testing-library/react";
import { RequestStatus } from "utils/status";
import { describe, expect, it, vi } from "vitest";
import Card from "./Card";

const useCheckedImage = vi.hoisted(() => vi.fn());
vi.mock("hooks/useCheckedImage", () => ({ useCheckedImage }));
vi.mock("hooks/useIPFS", () => ({
  default: (uri?: string) =>
    uri === "evidence"
      ? [{ fileURI: "registration" }, undefined]
      : uri === "registration"
        ? [{ name: "Alice", photo: photoValue.current }, undefined]
        : [undefined, undefined],
}));
// SVGR icons and chain config are not transformed by the test runner.
vi.mock("config/chains", () => ({ idToChain: () => ({ name: "Gnosis" }) }));
vi.mock("components/ChainLogo", () => ({ default: () => null }));
vi.mock("./StatusBadge", () => ({ default: () => null }));
vi.mock("icons/info.svg", () => ({ default: () => null }));

const photoValue = vi.hoisted(() => ({ current: "" as unknown }));
const CID = "QmT78zSuBmuS4z925WZfrqQ1qHaJ56DQaTfyMUF7F8ff5o";

const renderCard = () =>
  render(
    <Card
      chainId={100 as never}
      claimer={{ id: "0x1", name: "Alice" } as never}
      evidence={[{ uri: "evidence" }] as never}
      humanity={{ id: "0x2", winnerClaim: [] } as never}
      index={0}
      registrationEvidenceRevokedReq=""
      requestStatus={RequestStatus.VOUCHING}
      requester="0x0000000000000000000000000000000000000001"
      revocation={false}
    />,
  );

describe("request card photo", () => {
  it("labels a refused photo without nesting a link in the card", () => {
    photoValue.current = `/ipfs/${CID}`;
    useCheckedImage.mockReturnValue({ status: "failed", ref: () => {} });
    const { container } = renderCard();
    expect(screen.getByText("Photo not previewed")).toBeVisible();
    expect(container.querySelectorAll("a")).toHaveLength(1);
  });

  it.each([123, {}])(
    "keeps the plain slot for the non-string photo %j",
    (value) => {
      photoValue.current = value;
      useCheckedImage.mockReturnValue({ status: "failed", ref: () => {} });
      renderCard();
      expect(screen.getByText("Alice")).toBeVisible();
      expect(screen.queryByText("Photo not previewed")).toBeNull();
      expect(
        screen.queryByText("Profile media could not be loaded"),
      ).toBeNull();
    },
  );

  it("labels a photo stored off the gateway", () => {
    photoValue.current = "https://other.example/photo.svg";
    useCheckedImage.mockReturnValue({ status: "failed", ref: () => {} });
    renderCard();
    expect(screen.getByText("Photo not previewed")).toBeVisible();
  });
});
