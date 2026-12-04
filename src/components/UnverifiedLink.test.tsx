import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import UnverifiedLink from "./UnverifiedLink";

const renderLink = (value?: string) =>
  render(<UnverifiedLink value={value}>Registry policy</UnverifiedLink>);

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
  });

  it.each(["javascript:alert(1)", "/ipfs/not-a-cid", "http://other.example/x"])(
    "shows %s as plain text with no href",
    (value) => {
      const { container } = renderLink(value);
      expect(container.querySelector("a, [href], button")).toBeNull();
      expect(container).toHaveTextContent(
        `Registry policy (Link could not be verified: ${value})`,
      );
    },
  );

  it.each([undefined, "", "   "])("renders nothing for %j", (value) => {
    const { container } = renderLink(value);
    expect(container).toBeEmptyDOMElement();
  });
});
