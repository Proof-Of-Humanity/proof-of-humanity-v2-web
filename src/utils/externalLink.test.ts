import { describe, expect, it } from "vitest";
import { getSafeNavigationUrl } from "./externalLink";

describe("getSafeNavigationUrl", () => {
  it("accepts an https URL up to 2048 characters", () => {
    const value = `https://other.example/${"a".repeat(2048 - "https://other.example/".length)}`;
    expect(value).toHaveLength(2048);
    expect(getSafeNavigationUrl(value)).toBe(value);
    expect(getSafeNavigationUrl("  https://other.example/a \n")).toBe(
      "https://other.example/a",
    );
  });

  it("refuses a stored value over 2048 characters, counted before trimming", () => {
    expect(
      getSafeNavigationUrl(`https://other.example/${"a".repeat(3000)}`),
    ).toBeUndefined();
    expect(
      getSafeNavigationUrl(`${" ".repeat(3000)}https://other.example/a`),
    ).toBeUndefined();
  });

  it("refuses a URL with a username or password", () => {
    expect(
      getSafeNavigationUrl("https://cdn.kleros.link@evil.example/x"),
    ).toBeUndefined();
    expect(
      getSafeNavigationUrl("https://user:secret@example.com/x"),
    ).toBeUndefined();
    expect(
      getSafeNavigationUrl("https://:secret@example.com/x"),
    ).toBeUndefined();
  });

  it.each([[1], [true], [{}], [[]], [null], [undefined]])(
    "returns undefined for %j",
    (value) => {
      expect(getSafeNavigationUrl(value as unknown as string)).toBeUndefined();
    },
  );
});
