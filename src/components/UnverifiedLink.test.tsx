import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import MarkdownLink from "./MarkdownLink";
import StoredLink from "./StoredLink";
import UnverifiedLink from "./UnverifiedLink";

vi.mock("components/ExternalLinkIcon", () => ({ default: () => null }));

const renderLink = (value?: unknown) =>
  render(<UnverifiedLink value={value}>Registry policy</UnverifiedLink>);

const attributesHolding = (container: HTMLElement, needle: string) =>
  Array.from(container.querySelectorAll("*")).filter((element) =>
    Array.from(element.attributes).some((attribute) =>
      attribute.value.includes(needle),
    ),
  );

const valueText = () =>
  screen.getByText(/^\(Link could not be verified: /).textContent ?? "";

describe("UnverifiedLink", () => {
  afterEach(() => vi.restoreAllMocks());

  it("opens an https link only after the confirm dialog names the host", async () => {
    const confirm = vi.spyOn(window, "confirm").mockReturnValue(false);
    const open = vi.spyOn(window, "open").mockImplementation(() => null);
    const { container } = renderLink("https://other.example/policy.pdf");
    expect(container.querySelector("a, [href]")).toBeNull();

    await userEvent.click(
      screen.getByRole("button", { name: "Registry policy" }),
    );
    expect(confirm).toHaveBeenCalledWith(
      expect.stringContaining("other.example"),
    );
    expect(open).not.toHaveBeenCalled();

    confirm.mockReturnValue(true);
    await userEvent.click(
      screen.getByRole("button", { name: "Registry policy" }),
    );
    expect(open).toHaveBeenCalledWith(
      "https://other.example/policy.pdf",
      "_blank",
      "noopener,noreferrer",
    );
    expect(screen.queryByRole("link")).toBeNull();
  });

  it.each(["javascript:alert(1)", "/ipfs/not-a-cid", "http://other.example/x"])(
    "shows %s as plain text with no href",
    (value) => {
      const { container } = renderLink(value);
      expect(container.querySelector("a, [href]")).toBeNull();
      expect(
        screen.queryByRole("button", { name: "Registry policy" }),
      ).toBeNull();
      expect(container).toHaveTextContent("Registry policy");
      expect(valueText()).toBe(`(Link could not be verified: ${value})`);
    },
  );

  it.each([[undefined], [""], ["   "]])("renders nothing for %j", (value) => {
    const { container } = renderLink(value);
    expect(container).toBeEmptyDOMElement();
  });
});

describe("stored link components with values of any type", () => {
  it.each([[1], [true], [{}], [[]], [null], [0], [Symbol.iterator]])(
    "render nothing and do not throw for %s",
    (value) => {
      for (const element of [
        <UnverifiedLink key="u" value={value}>
          Registry policy
        </UnverifiedLink>,
        <StoredLink key="s" value={value as unknown as string}>
          Registry policy
        </StoredLink>,
      ]) {
        let container: HTMLElement | undefined;
        expect(() => ({ container } = render(element))).not.toThrow();
        expect(container).toBeEmptyDOMElement();
      }
    },
  );

  it.each([[1], [true], [{}], [[]], [0]])(
    "keeps only the text of a markdown link whose href is %j",
    (value) => {
      let container: HTMLElement | undefined;
      expect(
        () =>
          ({ container } = render(
            <MarkdownLink href={value as unknown as string}>
              Policy
            </MarkdownLink>,
          )),
      ).not.toThrow();
      expect(container?.querySelector("a, [href], button")).toBeNull();
      expect(container).toHaveTextContent("Policy");
    },
  );
});

describe("UnverifiedLink with a very long value", () => {
  const long = "x".repeat(1_000_000);
  const writeText = vi.fn().mockResolvedValue(undefined);

  beforeEach(() => {
    writeText.mockClear();
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });
  });

  it("shows the first 120 characters and an ellipsis", () => {
    renderLink(long);
    expect(valueText()).toBe(
      `(Link could not be verified: ${"x".repeat(120)}…)`,
    );
  });

  it("shows a short value whole, with no expand button", () => {
    renderLink("a".repeat(120));
    expect(valueText()).toBe(
      `(Link could not be verified: ${"a".repeat(120)})`,
    );
    expect(screen.queryByRole("button", { name: "Show full link" })).toBeNull();
  });

  it("expands in place up to 10,000 characters", async () => {
    renderLink(long);
    await userEvent.click(
      screen.getByRole("button", { name: "Show full link" }),
    );
    expect(valueText()).toBe(
      `(Link could not be verified: ${"x".repeat(10_000)}…)`,
    );
    expect(screen.queryByRole("button", { name: "Show full link" })).toBeNull();
  });

  it("expands a value under 10,000 characters whole", async () => {
    renderLink("y".repeat(500));
    await userEvent.click(
      screen.getByRole("button", { name: "Show full link" }),
    );
    expect(valueText()).toBe(
      `(Link could not be verified: ${"y".repeat(500)})`,
    );
  });

  it("copies the exact full value, untrimmed", async () => {
    const padded = ` ${long} `;
    renderLink(padded);
    await userEvent.click(screen.getByRole("button", { name: "Copy link" }));
    expect(writeText).toHaveBeenCalledTimes(1);
    expect(writeText).toHaveBeenCalledWith(padded);
  });

  it("never puts the value in an attribute, collapsed or expanded", async () => {
    const { container } = renderLink(long);
    expect(attributesHolding(container, "xxxxxxxx")).toEqual([]);
    await userEvent.click(
      screen.getByRole("button", { name: "Show full link" }),
    );
    expect(attributesHolding(container, "xxxxxxxx")).toEqual([]);
  });

  it("never puts a short value in an attribute", () => {
    const { container } = renderLink("short-unverified-value");
    expect(attributesHolding(container, "short-unverified-value")).toEqual([]);
  });

  it("never puts a whitespace-padded value in an attribute", async () => {
    const { container } = renderLink(`  \n${"z".repeat(500)}\t `);
    expect(attributesHolding(container, "zzzzzzzz")).toEqual([]);
    await userEvent.click(
      screen.getByRole("button", { name: "Show full link" }),
    );
    expect(attributesHolding(container, "zzzzzzzz")).toEqual([]);
  });

  it("never puts an https value over the cap in an attribute", async () => {
    const { container } = renderLink(
      `https://other.example/${"q".repeat(5000)}`,
    );
    expect(attributesHolding(container, "qqqqqqqq")).toEqual([]);
    await userEvent.click(
      screen.getByRole("button", { name: "Show full link" }),
    );
    expect(attributesHolding(container, "qqqqqqqq")).toEqual([]);
  });
});

describe("UnverifiedLink with an https value", () => {
  afterEach(() => vi.restoreAllMocks());

  it("leaves no title or href on the button of an https link of 2048 characters", async () => {
    const value = `https://other.example/${"a".repeat(2048 - "https://other.example/".length)}`;
    expect(value).toHaveLength(2048);
    vi.spyOn(window, "confirm").mockReturnValue(true);
    const open = vi.spyOn(window, "open").mockImplementation(() => null);
    const { container } = renderLink(value);
    expect(attributesHolding(container, "aaaaaaaa")).toEqual([]);
    expect(container.querySelector("[title], [href]")).toBeNull();
    await userEvent.click(
      screen.getByRole("button", { name: "Registry policy" }),
    );
    expect(open).toHaveBeenCalledWith(value, "_blank", "noopener,noreferrer");
  });

  it("keeps one-click opening when the value is padded with whitespace", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(true);
    const open = vi.spyOn(window, "open").mockImplementation(() => null);
    renderLink("  https://other.example/policy.pdf \n");
    await userEvent.click(
      screen.getByRole("button", { name: "Registry policy" }),
    );
    expect(open).toHaveBeenCalledWith(
      "https://other.example/policy.pdf",
      "_blank",
      "noopener,noreferrer",
    );
  });

  it("shows a value over 2048 characters as clipped text with the preview and copy controls", () => {
    const value = `https://other.example/${"a".repeat(2100)}`;
    renderLink(value);
    expect(
      screen.queryByRole("button", { name: "Registry policy" }),
    ).toBeNull();
    expect(valueText()).toBe(
      `(Link could not be verified: ${value.slice(0, 120)}…)`,
    );
    expect(
      screen.getByRole("button", { name: "Show full link" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Copy link" }),
    ).toBeInTheDocument();
  });

  it("applies the 2048 cap to the stored value, not to its trimmed form", () => {
    renderLink(`${" ".repeat(3000)}https://other.example/policy.pdf`);
    expect(
      screen.queryByRole("button", { name: "Registry policy" }),
    ).toBeNull();
    expect(
      screen.getByRole("button", { name: "Copy link" }),
    ).toBeInTheDocument();
  });
});

describe("UnverifiedLink state", () => {
  it("collapses again when the value changes after an expansion", async () => {
    const first = "x".repeat(1000);
    const second = "y".repeat(1000);
    const { rerender } = renderLink(first);
    await userEvent.click(
      screen.getByRole("button", { name: "Show full link" }),
    );
    expect(valueText()).toBe(`(Link could not be verified: ${first})`);
    rerender(<UnverifiedLink value={second}>Registry policy</UnverifiedLink>);
    expect(valueText()).toBe(
      `(Link could not be verified: ${second.slice(0, 120)}…)`,
    );
    expect(
      screen.getByRole("button", { name: "Show full link" }),
    ).toBeInTheDocument();
  });
});

describe("UnverifiedLink with a URL that has credentials", () => {
  it.each([
    "https://cdn.kleros.link@evil.example/ipfs/policy.pdf",
    "https://user:secret@other.example/policy.pdf",
    "https://:secret@other.example/policy.pdf",
  ])("shows %s as text, with no button and no href", (value) => {
    const { container } = renderLink(value);
    expect(
      screen.queryByRole("button", { name: "Registry policy" }),
    ).toBeNull();
    expect(container.querySelector("a, [href]")).toBeNull();
    expect(valueText()).toBe(`(Link could not be verified: ${value})`);
  });
});
