import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import Attachment from "./Attachment";
import StoredLink from "./StoredLink";

// The icon is an SVGR import, which the test runner does not transform.
vi.mock("components/ExternalLinkIcon", () => ({ default: () => null }));

const CID = "QmT78zSuBmuS4z925WZfrqQ1qHaJ56DQaTfyMUF7F8ff5o";

describe("StoredLink", () => {
  it("links a valid IPFS reference through the gateway", () => {
    render(<StoredLink value={`ipfs://${CID}`}>Policy</StoredLink>);
    expect(screen.getByRole("link", { name: "Policy" })).toHaveAttribute(
      "href",
      `https://cdn.kleros.link/ipfs/${CID}`,
    );
  });

  it("does not link an IPFS path without a valid CID", () => {
    const { container } = render(
      <StoredLink value="/ipfs/not-a-cid">Policy</StoredLink>,
    );
    expect(container.querySelector("a, [href]")).toBeNull();
    expect(screen.queryByRole("button", { name: "Policy" })).toBeNull();
  });
});

describe("Attachment", () => {
  it("opens the attachment page with the gateway URL", () => {
    render(<Attachment uri={`/ipfs/${CID}/file.pdf`} />);
    expect(screen.getByRole("link")).toHaveAttribute(
      "href",
      `/attachment?url=${encodeURIComponent(`https://cdn.kleros.link/ipfs/${CID}/file.pdf`)}`,
    );
  });

  it("puts an off-gateway https file behind a button", () => {
    const { container } = render(
      <Attachment uri="https://other.example/file.pdf" />,
    );
    expect(container.querySelector("a, [href]")).toBeNull();
    expect(screen.getByRole("button", { name: "Attachment" })).toBeVisible();
  });
});
