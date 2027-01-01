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

  it("bounds a checked image to the column and a fixed height, whatever its size", () => {
    useCheckedImage.mockReturnValueOnce({
      status: "ready",
      src: "blob:checked",
      ref: () => {},
    } as never);
    renderViewer("![x](https://other.example/x.png)");
    const img = document.querySelector("img");
    expect(img).toHaveClass("max-w-full", "object-contain");
    expect(img?.className).toMatch(
      /(^|\s)max-h-\[\d+(px|rem|em|ch|vh|svh|dvh|lvh)\](\s|$)/,
    );
  });

  it("puts no part of an off-gateway image URL in an attribute", () => {
    const { container } = renderViewer(
      `![alt](https://other.example/${"q".repeat(1500)}.png)`,
    );
    expect(
      screen.getByRole("button", { name: /other\.example/ }),
    ).toBeVisible();
    const attributes = [...container.querySelectorAll("*")].flatMap((el) => [
      ...el.attributes,
    ]);
    expect(attributes.some((a) => a.value.includes("qqqqqqqq"))).toBe(false);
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
    expect(container.querySelector("a, [href]")).toBeNull();
    expect(screen.queryByRole("button", { name: "x" })).toBeNull();
  });

  it("keeps the text of a link with an empty target", () => {
    const { container } = render(<MarkdownText text="see [note]() here" />);
    expect(container).toHaveTextContent("see note here");
    expect(container.querySelector("a, [href], button")).toBeNull();
  });
});

describe("markdown text from stored values of any type", () => {
  it.each([[1], [true], [{}], [[]], [null], [0], ["   "]])(
    "renders nothing for %j",
    (value) => {
      let container: HTMLElement | undefined;
      expect(
        () =>
          ({ container } = render(
            <MarkdownText text={value as unknown as string} />,
          )),
      ).not.toThrow();
      expect(container).toBeEmptyDOMElement();
    },
  );
});
