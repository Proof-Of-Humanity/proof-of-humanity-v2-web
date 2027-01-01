import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  PhotoNotPreviewedCard,
  PhotoNotPreviewedLabel,
} from "./PhotoNotPreviewed";
import ProfilePhoto from "./ProfilePhoto";

const useCheckedImage = vi.hoisted(() => vi.fn());
vi.mock("hooks/useCheckedImage", () => ({ useCheckedImage }));

const CID = "QmT78zSuBmuS4z925WZfrqQ1qHaJ56DQaTfyMUF7F8ff5o";
const GATEWAY_URL = `https://cdn.kleros.link/ipfs/${CID}`;

describe("PhotoNotPreviewedCard", () => {
  afterEach(() => vi.restoreAllMocks());

  it("links a gateway photo in a new tab", () => {
    render(<PhotoNotPreviewedCard value={`ipfs://${CID}`} />);
    expect(screen.getByText("Photo not previewed here")).toBeVisible();
    const link = screen.getByRole("link", { name: "Open in a new tab" });
    expect(link).toHaveAttribute("href", GATEWAY_URL);
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("links a gateway path that carries a query, as the preview accepts it", () => {
    render(
      <PhotoNotPreviewedCard
        value={`/ipfs/${CID}/photo.svg?filename=photo.svg`}
      />,
    );
    const link = screen.getByRole("link", { name: "Open in a new tab" });
    expect(link.getAttribute("href")).toMatch(new RegExp(`^${GATEWAY_URL}/`));
  });

  it("opens a photo on another host only after the confirm names it", async () => {
    const confirm = vi.spyOn(window, "confirm").mockReturnValue(true);
    const open = vi.spyOn(window, "open").mockImplementation(() => null);
    const { container } = render(
      <PhotoNotPreviewedCard value="https://other.example/photo.svg" />,
    );
    expect(container.querySelector("a, [href], [title]")).toBeNull();

    await userEvent.click(
      screen.getByRole("button", { name: "Open in a new tab" }),
    );
    expect(confirm).toHaveBeenCalledWith(
      expect.stringContaining("other.example"),
    );
    expect(open).toHaveBeenCalledWith(
      "https://other.example/photo.svg",
      "_blank",
      "noopener,noreferrer",
    );
  });

  it.each([
    "http://other.example/photo.png",
    "javascript:alert(1)",
    "photo.png",
  ])("shows %s as text with no href", (value) => {
    const { container } = render(<PhotoNotPreviewedCard value={value} />);
    expect(container.querySelector("a, [href]")).toBeNull();
    expect(
      screen.queryByRole("button", { name: "Open in a new tab" }),
    ).toBeNull();
    expect(
      screen.getByText(`(Link could not be verified: ${value})`),
    ).toBeVisible();
    expect(screen.getByRole("button", { name: "Copy link" })).toBeVisible();
  });
});

describe("PhotoNotPreviewedCard with a long value", () => {
  it("shows at most 120 characters and never the full value", () => {
    const value = `data:image/svg+xml;base64,${"A".repeat(1_000_000)}`;
    const { container } = render(<PhotoNotPreviewedCard value={value} />);
    const shown =
      screen.getByText(/^\(Link could not be verified: /).textContent ?? "";
    expect(shown).toBe(`(Link could not be verified: ${value.slice(0, 120)}…)`);
    expect(
      screen.getByRole("button", { name: "Show full link" }),
    ).toBeVisible();
    expect(container.innerHTML.length).toBeLessThan(5_000);
  });
});

describe("PhotoNotPreviewedLabel", () => {
  it("names the missing preview in grid cards, with no link", () => {
    const { container } = render(<PhotoNotPreviewedLabel />);
    expect(screen.getByText("Photo not previewed")).toBeVisible();
    expect(container.querySelector("a, button")).toBeNull();
  });

  it("uses a labelled icon in small slots", () => {
    render(<PhotoNotPreviewedLabel compact />);
    const icon = screen.getByRole("img", {
      name: "Photo not previewed, open the profile to view it",
    });
    expect(icon).toHaveAttribute(
      "title",
      "Photo not previewed, open the profile to view it",
    );
  });
});

describe("ProfilePhoto", () => {
  it("shows the card when the check fails", () => {
    useCheckedImage.mockReturnValue({ status: "failed", ref: () => {} });
    render(
      <ProfilePhoto alt="photo" className="h-32 w-32" value={`/ipfs/${CID}`} />,
    );
    expect(
      screen.getByRole("link", { name: "Open in a new tab" }),
    ).toHaveAttribute("href", GATEWAY_URL);
  });

  it("keeps the loading placeholder while the check runs", () => {
    useCheckedImage.mockReturnValue({ status: "loading", ref: () => {} });
    render(
      <ProfilePhoto alt="photo" className="h-32 w-32" value={`/ipfs/${CID}`} />,
    );
    expect(screen.queryByText("Photo not previewed here")).toBeNull();
    expect(document.querySelector("img")).toBeNull();
  });

  it.each([123, {}, null, ["/ipfs/x"]])(
    "renders nothing for the non-string value %j",
    (value) => {
      useCheckedImage.mockReturnValue({ status: "failed", ref: () => {} });
      const { container } = render(
        <ProfilePhoto alt="photo" className="h-32 w-32" value={value} />,
      );
      expect(container).toBeEmptyDOMElement();
    },
  );

  it("renders nothing for an empty value", () => {
    useCheckedImage.mockReturnValue({ status: "failed", ref: () => {} });
    const { container } = render(
      <ProfilePhoto alt="photo" className="h-32 w-32" value="  " />,
    );
    expect(container).toBeEmptyDOMElement();
  });
});
