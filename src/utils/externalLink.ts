const MAX_NAVIGATION_URL_CHARS = 2048;

/** Returns the normalised URL when `value` is an absolute https URL of at most 2048 characters with no credentials. */
export const getSafeNavigationUrl = (value: unknown): string | undefined => {
  if (typeof value !== "string" || value.length > MAX_NAVIGATION_URL_CHARS)
    return undefined;
  try {
    const url = new URL(value.trim());
    return url.protocol === "https:" && !url.username && !url.password
      ? url.href
      : undefined;
  } catch {
    return undefined;
  }
};

/** Opens an https URL in a new tab after the user confirms leaving for its host. */
export const openExternalUrl = (url: string) => {
  const { host } = new URL(url);
  if (
    window.confirm(
      `This opens a link on ${host}, outside Proof of Humanity. Continue?`,
    )
  )
    window.open(url, "_blank", "noopener,noreferrer");
};
