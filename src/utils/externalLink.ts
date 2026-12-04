/** Returns the normalised URL when `value` is an absolute https URL, else undefined. */
export const getSafeNavigationUrl = (value: string): string | undefined => {
  try {
    const url = new URL(value.trim());
    return url.protocol === "https:" ? url.href : undefined;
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
