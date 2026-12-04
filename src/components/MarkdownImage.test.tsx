import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import MarkdownViewer from "./FileViewer/Viewers/MarkdownViewer";
import MarkdownText from "./MarkdownText";

const useCheckedImage = vi.hoisted(() =>
  vi.fn((_url: string | null) => ({
    status: "failed" as const,
    ref: () => {},
  })),
);
vi.mock("hooks/useCheckedImage", () => ({ useCheckedImage }));

const CID = "QmT78zSuBmuS4z925WZfrqQ1qHaJ56DQaTfyMUF7F8ff5o";
const GATEWAY_URL = `https://cdn.kleros.link/ipfs/${CID}`;

const renderViewer = (markdown: string) => {
  const Viewer = MarkdownViewer as unknown as React.FC<{
    mainState: { currentDocument: { fileData: string } };
  }>;
  return render(
    <Viewer mainState={{ currentDocument: { fileData: markdown } }} />,
  );
};

describe("markdown images", () => {
  afterEach(() => useCheckedImage.mockClear());

  it("checks an ipfs: image on the gateway and links it when the check fails", () => {
    renderViewer(`![photo](ipfs://${CID})`);
    expect(useCheckedImage).toHaveBeenCalledWith(GATEWAY_URL);
    expect(screen.getByText(/Image could not be shown/)).toBeVisible();
    expect(screen.getByRole("link", { name: "photo" })).toHaveAttribute(
      "href",
      GATEWAY_URL,
    );
    expect(document.querySelector("img")).toBeNull();
  });

  it("shows an image only from the checked src", () => {
    useCheckedImage.mockReturnValueOnce({
      status: "ready",
      src: "blob:checked",
      ref: () => {},
    } as never);
    renderViewer("![x](https://other.example/x.png)");
    expect(useCheckedImage).toHaveBeenCalledWith("https://other.example/x.png");
    expect(document.querySelector("img")).toHaveAttribute(
      "src",
      "blob:checked",
    );
  });

  it.each([
    "http://other.example/x.png",
    "javascript:alert(1)",
    "data:image/svg+xml;base64,PHN2Zz4=",
  ])("never renders %s as an image", (src) => {
    renderViewer(`![alt](${src})`);
    expect(document.querySelector("img")).toBeNull();
  });

  it("keeps images out of evidence descriptions", () => {
    render(<MarkdownText text={`![photo](ipfs://${CID})`} />);
    expect(document.querySelector("img")).toBeNull();
    expect(useCheckedImage).not.toHaveBeenCalled();
  });
});

describe("markdown links", () => {
  it("puts an external link behind a button with no href", () => {
    const { container } = render(
      <MarkdownText text="[site](https://other.example/page)" />,
    );
    expect(container.querySelector("a, [href]")).toBeNull();
    expect(screen.getByRole("button", { name: "site" })).toBeVisible();
  });

  it("keeps a gateway link", () => {
    render(<MarkdownText text={`[file](ipfs://${CID})`} />);
    expect(screen.getByRole("link", { name: "file" })).toHaveAttribute(
      "href",
      GATEWAY_URL,
    );
  });

  it("shows a javascript: link as text", () => {
    const { container } = render(
      <MarkdownText text="[x](javascript:alert(1))" />,
    );
    expect(container.querySelector("a, [href], button")).toBeNull();
  });

  it("keeps the text of a link with an empty target", () => {
    const { container } = render(<MarkdownText text="see [note]() here" />);
    expect(container).toHaveTextContent("see note here");
    expect(container.querySelector("a, [href], button")).toBeNull();
  });
});
