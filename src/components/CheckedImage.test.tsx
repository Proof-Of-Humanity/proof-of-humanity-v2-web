import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import CheckedImage from "./CheckedImage";

const useCheckedImage = vi.hoisted(() => vi.fn());
vi.mock("hooks/useCheckedImage", () => ({ useCheckedImage }));

const URL =
  "https://cdn.kleros.link/ipfs/QmT78zSuBmuS4z925WZfrqQ1qHaJ56DQaTfyMUF7F8ff5o";

describe("CheckedImage", () => {
  it("renders no image while the check runs and observes the placeholder", () => {
    const ref = vi.fn();
    useCheckedImage.mockReturnValue({ status: "loading", ref });
    const { container } = render(<CheckedImage url={URL} alt="photo" />);
    expect(container.querySelector("img")).toBeNull();
    expect(ref).toHaveBeenCalledWith(container.firstChild);
  });

  it("shows the fallback when the check fails", () => {
    useCheckedImage.mockReturnValue({ status: "failed", ref: () => {} });
    render(
      <CheckedImage
        url={URL}
        alt="photo"
        errorFallback={<span>identicon</span>}
      />,
    );
    expect(screen.getByText("identicon")).toBeVisible();
    expect(document.querySelector("img")).toBeNull();
  });

  it("uses the checked src", () => {
    useCheckedImage.mockReturnValue({
      status: "ready",
      src: "blob:checked",
      ref: () => {},
    });
    render(<CheckedImage url={URL} alt="photo" />);
    expect(document.querySelector("img")).toHaveAttribute(
      "src",
      "blob:checked",
    );
  });
});
